import os
import time
import cv2
import gc
import torch
from services.player_detector import PlayerDetector

def process_video_detection(input_path, output_dir, model_name="yolov8n.pt", conf_threshold=0.35):
    """
    Process input video frame-by-frame, perform player detection, and write annotated video.
    Returns a dictionary of statistics or raises exceptions on failures.
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError("Input video file not found.")

    os.makedirs(output_dir, exist_ok=True)
    
    # Generate output file path
    base_name = os.path.basename(input_path)
    output_filename = f"processed_{base_name}"
    # Force extension to mp4 for high-fidelity compatibility
    if not output_filename.endswith(".mp4"):
        output_filename = output_filename.rsplit(".", 1)[0] + ".mp4"
        
    output_path = os.path.join(output_dir, output_filename)

    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise ValueError("Could not open or read the video file. It might be corrupted.")

    # Get video properties
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    # Initialize VideoWriter
    # Use avc1 or mp4v codec for web compatibility
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

    # Initialize YOLOv8 Detector
    detector = PlayerDetector(model_name=model_name, conf_threshold=conf_threshold)

    start_time = time.time()
    processed_frame_count = 0
    total_players_detected_sum = 0
    
    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                break
                
            processed_frame_count += 1
            
            # Run player detection
            detections = detector.detect_players(frame)
            total_players_detected_sum += len(detections)
            
            # Draw detections
            annotated_frame = detector.draw_detections(frame, detections, processed_frame_count)
            
            # Write annotated frame
            out.write(annotated_frame)

            # Performance memory cleanup every 50 frames to prevent build-up
            if processed_frame_count % 50 == 0:
                gc.collect()
                if torch.cuda.is_available():
                    torch.cuda.empty_cache()
            
    finally:
        cap.release()
        out.release()

    end_time = time.time()
    processing_time = round(end_time - start_time, 2)
    
    # Calculate statistics
    avg_players_per_frame = (
        round(total_players_detected_sum / processed_frame_count, 1) 
        if processed_frame_count > 0 else 0
    )

    relative_output_path = os.path.join("backend", "outputs", output_filename).replace("\\", "/")

    return {
        "success": True,
        "processed_video": relative_output_path,
        "total_frames": processed_frame_count,
        "players_detected": total_players_detected_sum,
        "avg_players_per_frame": avg_players_per_frame,
        "processing_time": f"{processing_time}s",
        "fps": round(fps, 1),
        "model_used": model_name
    }
