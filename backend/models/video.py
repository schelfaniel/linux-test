import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db import db
from datetime import datetime

class Video(db.Model):
    """Video model for storing video metadata"""
    __tablename__ = 'videos'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    file_path = db.Column(db.String(300), nullable=False, unique=True)
    file_size = db.Column(db.Integer, nullable=False)  # in bytes
    duration = db.Column(db.Float, nullable=True)  # in seconds
    uploader_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    categories = db.relationship('Category', secondary='video_categories', 
                                 backref=db.backref('videos', lazy=True))
    views = db.relationship('VideoView', backref='video', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self, include_uploader=True):
        """Convert to dictionary"""
        data = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'file_size': self.file_size,
            'duration': self.duration,
            'created_at': self.created_at.isoformat(),
            'categories': [{'id': c.id, 'name': c.name} for c in self.categories],
            'view_count': len(self.views),
        }
        if include_uploader:
            data['uploader'] = self.uploader.to_dict()
        return data
