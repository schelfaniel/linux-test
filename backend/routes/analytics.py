from flask import Blueprint, request, jsonify
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db import db
from models import Video, VideoView, User
from sqlalchemy import func
from datetime import datetime, timedelta

analytics_bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')

@analytics_bp.route('/videos', methods=['GET'])
def get_video_analytics():
    """Get analytics for all videos"""
    videos = Video.query.all()
    
    analytics_data = []
    for video in videos:
        view_count = VideoView.query.filter_by(video_id=video.id).count()
        total_watch_time = db.session.query(func.sum(VideoView.watch_duration)).filter_by(video_id=video.id).scalar() or 0
        avg_watch_time = db.session.query(func.avg(VideoView.watch_duration)).filter_by(video_id=video.id).scalar()
        
        analytics_data.append({
            'video_id': video.id,
            'title': video.title,
            'views': view_count,
            'total_watch_time': total_watch_time,
            'average_watch_time': avg_watch_time,
        })
    
    return jsonify(analytics_data), 200

@analytics_bp.route('/videos/<int:video_id>', methods=['GET'])
def get_video_detail_analytics(video_id):
    """Get detailed analytics for a specific video"""
    video = Video.query.get_or_404(video_id)
    
    views = VideoView.query.filter_by(video_id=video_id).all()
    view_count = len(views)
    total_watch_time = sum(v.watch_duration or 0 for v in views)
    avg_watch_time = total_watch_time / view_count if view_count > 0 else 0
    
    # Get views by date (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    views_by_date = db.session.query(
        func.date(VideoView.watched_at).label('date'),
        func.count(VideoView.id).label('count')
    ).filter(
        VideoView.video_id == video_id,
        VideoView.watched_at >= thirty_days_ago
    ).group_by(func.date(VideoView.watched_at)).all()
    
    return jsonify({
        'video_id': video_id,
        'title': video.title,
        'total_views': view_count,
        'total_watch_time': total_watch_time,
        'average_watch_time': avg_watch_time,
        'views_by_date': [{'date': str(item[0]), 'count': item[1]} for item in views_by_date],
    }), 200

@analytics_bp.route('/users/<int:user_id>', methods=['GET'])
def get_user_analytics(user_id):
    """Get watching history for a user"""
    user = User.query.get_or_404(user_id)
    
    views = VideoView.query.filter_by(user_id=user_id).all()
    total_watch_time = sum(v.watch_duration or 0 for v in views)
    
    return jsonify({
        'user_id': user_id,
        'username': user.username,
        'videos_watched': len(views),
        'total_watch_time': total_watch_time,
        'watches': [v.to_dict() for v in views],
    }), 200

@analytics_bp.route('/summary', methods=['GET'])
def get_summary_analytics():
    """Get summary analytics for the platform"""
    total_videos = Video.query.count()
    total_users = User.query.count()
    total_views = VideoView.query.count()
    total_watch_time = db.session.query(func.sum(VideoView.watch_duration)).scalar() or 0
    
    # Most viewed videos
    most_viewed = db.session.query(
        Video.id,
        Video.title,
        func.count(VideoView.id).label('view_count')
    ).join(VideoView).group_by(Video.id).order_by(func.count(VideoView.id).desc()).limit(5).all()
    
    return jsonify({
        'total_videos': total_videos,
        'total_users': total_users,
        'total_views': total_views,
        'total_watch_time': total_watch_time,
        'most_viewed_videos': [
            {'id': v[0], 'title': v[1], 'views': v[2]} for v in most_viewed
        ],
    }), 200
