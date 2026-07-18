import os
from flask import jsonify, request, current_app
from . import api_bp
from services.heatmap_generator import HeatmapGenerator

@api_bp.route("/generate-heatmap", methods=["POST"])
def generate_heatmap():
    """
    Triggers heat intensity calculations, zone analysis, and trajectory trail generation.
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
    model_name = data.get("model", "yolov8n.pt")
    conf_threshold = float(data.get("confidence", 0.35))

    try:
        engine = HeatmapGenerator(model_name=model_name, conf_threshold=conf_threshold)
        results = engine.generate_all_analytics(input_path=input_path, output_dir=output_dir)
        return jsonify(results), 200

    except FileNotFoundError as e:
        return jsonify({"success": False, "message": str(e)}), 404
    except ValueError as e:
        return jsonify({"success": False, "message": str(e)}), 400
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"An error occurred during tactical heatmap rendering: {str(e)}"
        }), 500
