from flask_sqlalchemy import SQLAlchemy
import subprocess
"""

db = SQLAlchemy()

def init_db(app):
    """Initialize database with the app"""
    with app.app_context():
        db.create_all()
        print("Database tables created successfully!")

       