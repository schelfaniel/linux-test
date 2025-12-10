import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db import db
from datetime import datetime

class VideoView(db.Model):
    """VideoView model for tracking video watch history"""
    __tablename__ = 'video_views'
    
    id = db.Column(db.Integer, primary_key=True)
    video_id = db.Column(db.Integer, db.ForeignKey('videos.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    watched_at = db.Column(db.DateTime, default=datetime.utcnow)
    watch_duration = db.Column(db.Float, nullable=True)  # in seconds
    
    # Index for faster queries
    __table_args__ = (
        db.Index('idx_video_id', 'video_id'),
        db.Index('idx_user_id', 'user_id'),
        db.Index('idx_watched_at', 'watched_at'),
    )
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'id': self.id,
            'video_id': self.video_id,
            'user_id': self.user_id,
            'watched_at': self.watched_at.isoformat(),
            'watch_duration': self.watch_duration,
        }
