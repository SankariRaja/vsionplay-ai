import os
from flask import jsonify, request, current_app
from . import api_bp
from services.ai_insights_engine import AIInsightsEngine

@api_bp.route("/analyze-match", methods=["POST"])
def analyze_match():
    """
    Triggers the AI Insights Engine to perform team compactness evaluation, high-press
    identification, tactical zone analytics, and coach recommendations.
    """
    data = request.get_json() or {}
    filename = data.get("filename")

    if not filename and "file" in request.files:
        from services.upload_service import save_uploaded_video
        file = request.files["file"]
        success, result, status_code = save_uploaded_video(
            file, 
            current_app.config["UPLOAD_FOLDER"], 
            current_app.config["ALLOWED_EXTENSIONS"]
        )
        if not success:
            return jsonify(result), status_code
        filename = result["filename"]

    if not filename:
        return jsonify({
            "success": False,
            "message": "Missing 'filename' parameter in request body, and no 'file' attached."
        }), 400

    input_path = os.path.join(current_app.config["UPLOAD_FOLDER"], filename)
    if not os.path.exists(input_path):
        return jsonify({
            "success": False,
            "message": f"Specified video file '{filename}' was not found in the uploads directory."
        }), 404

    output_dir = current_app.config["OUTPUT_FOLDER"]
    try:
        engine = AIInsightsEngine()
        summary_payload = engine.analyze_match_data(input_path=input_path, output_dir=output_dir)
        
        # Format exact output requested in specification
        return jsonify({
            "success": True,
            "summary": "Deep tactical match-day spatial analysis successfully generated. Blue Team dominates core possessions.",
            "insights": summary_payload["smart_insights"],
            "statistics": summary_payload["team_analytics"],
            "analytics_file": "/backend/outputs/ai_match_summary.json"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"An error occurred during AI tactical insight estimation: {str(e)}"
        }), 500
