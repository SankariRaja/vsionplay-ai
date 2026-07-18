import os

def allowed_file(filename, allowed_extensions):
    """Check if the filename has an allowed extension."""
    if "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in allowed_extensions

def get_file_extension(filename):
    """Get the extension of a file."""
    if "." not in filename:
        return ""
    return filename.rsplit(".", 1)[1].lower()
