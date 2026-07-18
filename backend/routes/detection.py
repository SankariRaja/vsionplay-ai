import os
from flask import jsonify, request, current_app
from . import api_bp
from services.video_processor import process_video_detection

@api_bp.route("/detect", methods=["POST"])
def detect_players():
    """
    Triggers player detection on a specified uploaded video filename or raw payload.
    """
    data = request.get_json() or {}
    filename = data.get("filename")
    
    # Alternatively accept a multipart form file if provided directly
    if not filename and "file" in request.files:
        # Save file first using upload logic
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

    # Locate input file
    input_path = os.path.join(current_app.config["UPLOAD_FOLDER"], filename)
    if not os.path.exists(input_path):
        return jsonify({
            "success": False,
            "message": f"Specified video '{filename}' was not found in the uploads registry."
        }), 404

    # Configs
    output_dir = current_app.config["OUTPUT_FOLDER"]
    model_name = data.get("model", "yolov8n.pt")
    conf_threshold = float(data.get("confidence", 0.35))

    try:
        # Run detection pipeline
        stats = process_video_detection(
            input_path=input_path,
            output_dir=output_dir,
            model_name=model_name,
            conf_threshold=conf_threshold
        )
        return jsonify(stats), 200

    except FileNotFoundError as e:
        return jsonify({"success": False, "message": str(e)}), 404
    except ValueError as e:
        return jsonify({"success": False, "message": str(e)}), 400
    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"An internal error occurred during video processing: {str(e)}"
        }), 500
