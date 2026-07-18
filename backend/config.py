import os

class Config:
    """Base configuration class."""
    SECRET_KEY = os.environ.get("SECRET_KEY", "visionplay_secret_key_123!@#")
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
    OUTPUT_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "outputs")
    MAX_CONTENT_LENGTH = 500 * 1024 * 1024  # 500 MB limit
    ALLOWED_EXTENSIONS = {"mp4", "avi", "mov", "mkv"}

class DevelopmentConfig(Config):
    """Development configuration."""
    DEBUG = True

class ProductionConfig(Config):
    """Production configuration."""
    DEBUG = False

config_by_name = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
}
