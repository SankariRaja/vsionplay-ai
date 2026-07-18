from flask import jsonify
from . import api_bp

@api_bp.route("/", methods=["GET"])
def index():
    """Root route returning server status."""
    return jsonify({
        "status": "success",
        "message": "VisionPlay AI Backend Running",
        "version": "1.0.0",
        "module": "Module 1 - Baseline Setup"
    })

@api_bp.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint for monitoring."""
    return jsonify({
        "status": "healthy",
        "database": "not_configured",
        "services": {
            "computer_vision": "ready_for_models"
        }
    })
