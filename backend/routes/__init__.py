# Flask blueprints package initialization
from flask import Blueprint

# Main API Blueprint
api_bp = Blueprint("api", __name__)

# Import routes to register them with the blueprint
from . import main, video, detection, tracking, team_classification, heatmap, ai_insights
