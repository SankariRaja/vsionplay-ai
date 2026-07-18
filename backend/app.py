import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from config import config_by_name
from routes import api_bp

def create_app(config_name=None):
    if not config_name:
        config_name = os.environ.get("FLASK_ENV", "development")
        
    app = Flask(__name__)
    
    # Load configuration
    app.config.from_object(config_by_name[config_name])
    
    # Enable CORS
    CORS(app, resources={r"/*": {"origins": "*"}})
    
    # Create upload/output folders if they don't exist
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
    os.makedirs(app.config["OUTPUT_FOLDER"], exist_ok=True)
    
    # Register blueprints (Prefixed with /api)
    app.register_blueprint(api_bp, url_prefix="/api")
    
    # Simple root routing requested by user (GET / returning message)
    @app.route("/", methods=["GET"])
    def root():
        return jsonify({
            "message": "VisionPlay AI Backend Running"
        })
        
    @app.route("/upload", methods=["POST"])
    def root_upload():
        """Direct /upload route delegating to upload service."""
        from services.upload_service import save_uploaded_video
        if "file" not in request.files:
            return jsonify({"success": False, "message": "No file part in the request"}), 400
        file = request.files["file"]
        success, result, status_code = save_uploaded_video(
            file, 
            app.config["UPLOAD_FOLDER"], 
            app.config["ALLOWED_EXTENSIONS"]
        )
        return jsonify(result), status_code

    @app.route("/detect", methods=["POST"])
    def root_detect():
        """Direct /detect route delegating to detection service."""
        from services.video_processor import process_video_detection
        data = request.get_json() or {}
        filename = data.get("filename")

        if not filename and "file" in request.files:
            from services.upload_service import save_uploaded_video
            file = request.files["file"]
            success, result, status_code = save_uploaded_video(
                file, 
                app.config["UPLOAD_FOLDER"], 
                app.config["ALLOWED_EXTENSIONS"]
            )
            if not success:
                return jsonify(result), status_code
            filename = result["filename"]

        if not filename:
            return jsonify({
                "success": False,
                "message": "Missing 'filename' parameter in request body, and no 'file' attached."
            }), 400

        input_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        if not os.path.exists(input_path):
            return jsonify({
                "success": False,
                "message": f"Specified video '{filename}' was not found in the uploads registry."
            }), 404

        output_dir = app.config["OUTPUT_FOLDER"]
        model_name = data.get("model", "yolov8n.pt")
        conf_threshold = float(data.get("confidence", 0.35))

        try:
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

    @app.route("/track", methods=["POST"])
    def root_track():
        """Direct /track route delegating to tracking service."""
        from services.player_tracker import PlayerTracker
        data = request.get_json() or {}
        filename = data.get("filename")

        if not filename and "file" in request.files:
            from services.upload_service import save_uploaded_video
            file = request.files["file"]
            success, result, status_code = save_uploaded_video(
                file, 
                app.config["UPLOAD_FOLDER"], 
                app.config["ALLOWED_EXTENSIONS"]
            )
            if not success:
                return jsonify(result), status_code
            filename = result["filename"]

        if not filename:
            return jsonify({
                "success": False,
                "message": "Missing 'filename' parameter in request body, and no 'file' attached."
            }), 400

        input_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        if not os.path.exists(input_path):
            return jsonify({
                "success": False,
                "message": f"Specified video '{filename}' was not found in the uploads registry."
            }), 404

        output_dir = app.config["OUTPUT_FOLDER"]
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
                "message": f"An internal error occurred during video tracking: {str(e)}"
            }), 500

    @app.route("/classify-teams", methods=["POST"])
    def root_classify_teams():
        """Direct /classify-teams route delegating to team classification service."""
        from services.team_classifier import TeamClassifier
        data = request.get_json() or {}
        filename = data.get("filename")

        if not filename and "file" in request.files:
            from services.upload_service import save_uploaded_video
            file = request.files["file"]
            success, result, status_code = save_uploaded_video(
                file, 
                app.config["UPLOAD_FOLDER"], 
                app.config["ALLOWED_EXTENSIONS"]
            )
            if not success:
                return jsonify(result), status_code
            filename = result["filename"]

        if not filename:
            return jsonify({
                "success": False,
                "message": "Missing 'filename' parameter in request body, and no 'file' attached."
            }), 400

        input_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        if not os.path.exists(input_path):
            return jsonify({
                "success": False,
                "message": f"Specified video '{filename}' was not found in the uploads registry."
            }), 404

        output_dir = app.config["OUTPUT_FOLDER"]
        model_name = data.get("model", "yolov8n.pt")
        conf_threshold = float(data.get("confidence", 0.35))

        try:
            classifier = TeamClassifier(model_name=model_name, conf_threshold=conf_threshold)
            stats = classifier.classify_teams(input_path=input_path, output_dir=output_dir)
            return jsonify(stats), 200
        except FileNotFoundError as e:
            return jsonify({"success": False, "message": str(e)}), 404
        except ValueError as e:
            return jsonify({"success": False, "message": str(e)}), 400
        except Exception as e:
            return jsonify({
                "success": False, 
                "message": f"An internal error occurred during team classification: {str(e)}"
            }), 500

    @app.route("/generate-heatmap", methods=["POST"])
    def root_generate_heatmap():
        """Direct /generate-heatmap route delegating to heatmap generator service."""
        from services.heatmap_generator import HeatmapGenerator
        data = request.get_json() or {}
        filename = data.get("filename")

        if not filename and "file" in request.files:
            from services.upload_service import save_uploaded_video
            file = request.files["file"]
            success, result, status_code = save_uploaded_video(
                file, 
                app.config["UPLOAD_FOLDER"], 
                app.config["ALLOWED_EXTENSIONS"]
            )
            if not success:
                return jsonify(result), status_code
            filename = result["filename"]

        if not filename:
            return jsonify({
                "success": False,
                "message": "Missing 'filename' parameter in request body, and no 'file' attached."
            }), 400

        input_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        if not os.path.exists(input_path):
            return jsonify({
                "success": False,
                "message": f"Specified video '{filename}' was not found in the uploads registry."
            }), 404

        output_dir = app.config["OUTPUT_FOLDER"]
        model_name = data.get("model", "yolov8n.pt")
        conf_threshold = float(data.get("confidence", 0.35))

        try:
            generator = HeatmapGenerator(model_name=model_name, conf_threshold=conf_threshold)
            stats = generator.generate_all_analytics(input_path=input_path, output_dir=output_dir)
            return jsonify(stats), 200
        except FileNotFoundError as e:
            return jsonify({"success": False, "message": str(e)}), 404
        except ValueError as e:
            return jsonify({"success": False, "message": str(e)}), 400
        except Exception as e:
            return jsonify({
                "success": False, 
                "message": f"An internal error occurred during heatmap generation: {str(e)}"
            }), 500

    @app.route("/analyze-match", methods=["POST"])
    def root_analyze_match():
        """Direct /analyze-match route delegating to AI insights engine."""
        from services.ai_insights_engine import AIInsightsEngine
        data = request.get_json() or {}
        filename = data.get("filename")

        if not filename and "file" in request.files:
            from services.upload_service import save_uploaded_video
            file = request.files["file"]
            success, result, status_code = save_uploaded_video(
                file, 
                app.config["UPLOAD_FOLDER"], 
                app.config["ALLOWED_EXTENSIONS"]
            )
            if not success:
                return jsonify(result), status_code
            filename = result["filename"]

        if not filename:
            return jsonify({
                "success": False,
                "message": "Missing 'filename' parameter in request body, and no 'file' attached."
            }), 400

        input_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        if not os.path.exists(input_path):
            return jsonify({
                "success": False,
                "message": f"Specified video '{filename}' was not found in the uploads registry."
            }), 404

        output_dir = app.config["OUTPUT_FOLDER"]
        try:
            engine = AIInsightsEngine()
            summary_payload = engine.analyze_match_data(input_path=input_path, output_dir=output_dir)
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
                "message": f"An internal error occurred during AI insights analysis: {str(e)}"
            }), 500
        
    @app.errorhandler(404)
    def not_found_error(error):
        return jsonify({"error": "Resource not found"}), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({"error": "Internal server error"}), 500
        
    return app

app = create_app()

if __name__ == "__main__":
    # Standard Flask run configuration
    host = os.environ.get("FLASK_HOST", "0.0.0.0")
    port = int(os.environ.get("FLASK_PORT", 5000))
    app.run(host=host, port=port, debug=app.config["DEBUG"])
