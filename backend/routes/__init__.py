# Routes package
from .auth import auth_bp
from .videos import videos_bp
from .categories import categories_bp
from .analytics import analytics_bp

__all__ = ['auth_bp', 'videos_bp', 'categories_bp', 'analytics_bp']
