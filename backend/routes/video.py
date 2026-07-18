import os
from flask import jsonify, request, current_app
from . import api_bp
from services.upload_service import save_uploaded_video

@api_bp.route("/videos", methods=["GET"])
def get_videos():
    """Get list of analysed videos (placeholder)."""
    return jsonify({
        "videos": [
            {
                "id": "vid_001",
                "filename": "match_highlights_tactical.mp4",
                "duration": "120s",
                "status": "completed",
                "created_at": "2026-07-16T12:00:00Z"
            },
            {
                "id": "vid_002",
                "filename": "penalty_shootout_analysis.mp4",
                "duration": "45s",
                "status": "processing",
                "created_at": "2026-07-17T09:30:00Z"
            }
        ]
    })

@api_bp.route("/upload", methods=["POST"])
def upload_video():
    """Upload a tactical video for analysis."""
    if "file" not in request.files:
        return jsonify({"success": False, "message": "No file part in the request"}), 400
        
    file = request.files["file"]
    
    upload_folder = current_app.config["UPLOAD_FOLDER"]
    allowed_extensions = current_app.config["ALLOWED_EXTENSIONS"]
    
    success, result, status_code = save_uploaded_video(file, upload_folder, allowed_extensions)
    return jsonify(result), status_code

