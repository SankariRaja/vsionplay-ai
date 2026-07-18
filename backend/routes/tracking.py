import os
from flask import jsonify, request, current_app
from . import api_bp
from services.player_tracker import PlayerTracker

@api_bp.route("/track", methods=["POST"])
def track_players():
    """
    Triggers player tracking pipeline on specified video file.
    """
    data = request.get_json() or {}
    filename = data.get("filename")

    # Fallback to direct file upload handling if present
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

    # Locate input file path
    input_path = os.path.join(current_app.config["UPLOAD_FOLDER"], filename)
    if not os.path.exists(input_path):
        return jsonify({
            "success": False,
            "message": f"Specified video file '{filename}' was not found in the uploads directory."
        }), 404

    output_dir = current_app.config["OUTPUT_FOLDER"]
    model_name = data.get("model", "yolov8n.pt")
    conf_threshold = float(data.get("confidence", 0.35))

    try:
        tracker = PlayerTracker(model_name=model_name, conf_threshold=conf_threshold)
        stats = tracker.track_video(input_path=input_path, output_dir=output_dir)
        return jsonify(stats), 200

    except FileNotFoundError as e:
        return jsonify({"success": False, "message": str(e)}), 404
    except ValueError as e:
        return jsonify({"success": False, "message": str(e)}), 400
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"An error occurred during multi-object tracking inference: {str(e)}"
        }), 500
