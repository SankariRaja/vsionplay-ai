import os
import time
from werkzeug.utils import secure_filename
from utils.file_validation import allowed_file, get_file_extension

def save_uploaded_video(file, upload_folder, allowed_extensions, max_size_bytes=500 * 1024 * 1024):
    """
    Validates and saves an uploaded video file.
    Returns (success_bool, result_dict, status_code)
    """
    if not file or file.filename == "":
        return False, {"success": False, "message": "No file selected for uploading"}, 400

    # Validate file extension
    if not allowed_file(file.filename, allowed_extensions):
        return False, {
            "success": False, 
            "message": f"Invalid file type. Allowed formats: {', '.join(allowed_extensions).upper()}"
        }, 400

    # In Flask, checking the actual size of the stream or from headers can be done
    # secure_filename helps sanitize the original filename
    orig_filename = secure_filename(file.filename)
    timestamp = int(time.time())
    base_name, ext = os.path.splittext_or_similar = (orig_filename.rsplit(".", 1) if "." in orig_filename else (orig_filename, ""))
    
    # Let's format unique name: timestamp_base_name.ext
    unique_filename = f"{timestamp}_{base_name}.{ext}"
    filepath = os.path.join(upload_folder, unique_filename)
    
    try:
        # Check size if possible from Content-Length header first
        content_length = file.content_length
        if content_length and content_length > max_size_bytes:
            return False, {"success": False, "message": "File exceeds the maximum size limit of 500 MB"}, 413
            
        # Ensure upload folder exists
        os.makedirs(upload_folder, exist_ok=True)
        
        # Save file
        file.save(filepath)
        
        # Double check size of saved file
        saved_size = os.path.getsize(filepath)
        if saved_size > max_size_bytes:
            os.remove(filepath)  # Clean up oversized file
            return False, {"success": False, "message": "File exceeds the maximum size limit of 500 MB"}, 413
            
        # For filepath, we should return relative path or normalized path
        # The user requested: "filepath": "backend/uploads/unique_name"
        relative_path = os.path.join("backend", "uploads", unique_filename).replace("\\", "/")
        
        return True, {
            "success": True,
            "filename": unique_filename,
            "filepath": relative_path,
            "message": "Video uploaded successfully"
        }, 200
        
    except Exception as e:
        if os.path.exists(filepath):
            os.remove(filepath)
        return False, {"success": False, "message": f"An error occurred during file upload: {str(e)}"}, 500
