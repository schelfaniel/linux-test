from flask import Blueprint, request, jsonify, send_file
from flask_login import login_required, current_user
import sys
import os as os_module
sys.path.insert(0, os_module.path.dirname(os_module.path.dirname(os_module.path.abspath(__file__))))

from db import db
from models import Video, VideoView, Category
from werkzeug.utils import secure_filename
import os
from datetime import datetime

videos_bp = Blueprint('videos', __name__, url_prefix='/api/videos')

ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm'}

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@videos_bp.route('', methods=['GET'])
def get_videos():
    """Get all videos with pagination"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    category_id = request.args.get('category_id', None, type=int)
    
    query = Video.query
    
    if category_id:
        query = query.filter(Video.categories.any(id=category_id))
    
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'videos': [video.to_dict() for video in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page,
    }), 200

@videos_bp.route('/<int:video_id>', methods=['GET'])
def get_video(video_id):
    """Get single video by ID"""
    video = Video.query.get_or_404(video_id)
    
    # Record view if user is logged in
    if current_user.is_authenticated:
        view = VideoView(video_id=video_id, user_id=current_user.id)
        db.session.add(view)
        db.session.commit()
    
    return jsonify(video.to_dict()), 200

@videos_bp.route('', methods=['POST'])
@login_required
def upload_video():
    """Upload a new video"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    title = request.form.get('title')
    description = request.form.get('description', '')
    category_ids = request.form.getlist('category_ids', type=int)
    
    if not file.filename or not title:
        return jsonify({'error': 'Missing file or title'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not allowed'}), 400
    
    filename = secure_filename(file.filename)
    timestamp = datetime.utcnow().timestamp()
    filename = f"{timestamp}_{filename}"
    file_path = os.path.join('instance/videos', filename)
    
    try:
        file.save(os.path.join(os.path.dirname(__file__), '..', file_path))
        
        # Get file size
        file_size = os.path.getsize(os.path.join(os.path.dirname(__file__), '..', file_path))
        
        # Create video record
        video = Video(
            title=title,
            description=description,
            file_path=file_path,
            file_size=file_size,
            uploader_id=current_user.id,
        )
        
        # Add categories
        for category_id in category_ids:
            category = Category.query.get(category_id)
            if category:
                video.categories.append(category)
        
        db.session.add(video)
        db.session.commit()
        
        return jsonify({
            'message': 'Video uploaded successfully',
            'video': video.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@videos_bp.route('/<int:video_id>', methods=['PUT'])
@login_required
def update_video(video_id):
    """Update video metadata"""
    video = Video.query.get_or_404(video_id)
    
    # Check if user is admin or uploader
    if not current_user.is_admin and video.uploader_id != current_user.id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    
    if 'title' in data:
        video.title = data['title']
    if 'description' in data:
        video.description = data['description']
    if 'category_ids' in data:
        video.categories.clear()
        for category_id in data['category_ids']:
            category = Category.query.get(category_id)
            if category:
                video.categories.append(category)
    
    db.session.commit()
    
    return jsonify({
        'message': 'Video updated successfully',
        'video': video.to_dict()
    }), 200

@videos_bp.route('/<int:video_id>', methods=['DELETE'])
@login_required
def delete_video(video_id):
    """Delete a video"""
    video = Video.query.get_or_404(video_id)
    
    # Check if user is admin or uploader
    if not current_user.is_admin and video.uploader_id != current_user.id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    try:
        file_path = os.path.join(os.path.dirname(__file__), '..', video.file_path)
        if os.path.exists(file_path):
            os.remove(file_path)
        
        db.session.delete(video)
        db.session.commit()
        
        return jsonify({'message': 'Video deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@videos_bp.route('/<int:video_id>/stream', methods=['GET'])
def stream_video(video_id):
    """Stream video file"""
    video = Video.query.get_or_404(video_id)
    file_path = os.path.join(os.path.dirname(__file__), '..', video.file_path)
    
    if not os.path.exists(file_path):
        return jsonify({'error': 'Video file not found'}), 404
    
    try:
        return send_file(
            file_path,
            mimetype='video/mp4',
            as_attachment=False,
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500
