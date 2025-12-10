import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db import db

class VideoCategory(db.Model):
    """Association table for Many-to-Many relationship between Video and Category"""
    __tablename__ = 'video_categories'
    
    id = db.Column(db.Integer, primary_key=True)
    video_id = db.Column(db.Integer, db.ForeignKey('videos.id'), nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=False)
    
    __table_args__ = (db.UniqueConstraint('video_id', 'category_id', name='unique_video_category'),)
