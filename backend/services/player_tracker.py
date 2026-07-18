import os
import time
import json
import cv2
import numpy as np
import torch
import gc
from ultralytics import YOLO

class PlayerTracker:
    def __init__(self, model_name="yolov8n.pt", conf_threshold=0.35):
        """
        Initialize the YOLOv8 model with ByteTrack capabilities and performance optimizations.
        """
        self.conf_threshold = conf_threshold
        self.model_name = model_name
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        
        # Load the model (downloads automatically if not present in current directory)
        try:
            self.model = YOLO(model_name)
        except Exception as e:
            raise RuntimeError(f"Failed to load YOLOv8 model '{model_name}': {str(e)}")
            
        self.person_class_id = 0

    def track_video(self, input_path, output_dir):
        """
        Tracks players in a video frame-by-frame and exports both annotated video and JSON statistics.
        """
        if not os.path.exists(input_path):
            raise FileNotFoundError(f"Input video file '{input_path}' does not exist.")

        os.makedirs(output_dir, exist_ok=True)
        
        # Generate output names
        base_name = os.path.basename(input_path)
        output_filename = f"tracked_{base_name}"
        if not output_filename.endswith(".mp4"):
            output_filename = output_filename.rsplit(".", 1)[0] + ".mp4"
            
        output_path = os.path.join(output_dir, output_filename)
        json_path = os.path.join(output_dir, "player_tracking.json")

        cap = cv2.VideoCapture(input_path)
        if not cap.isOpened():
            raise ValueError("Could not open or read the video file. It might be empty, corrupted, or have an unsupported format.")

        # Get video properties
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 29.97
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

        if width == 0 or height == 0 or total_frames == 0:
            cap.release()
            raise ValueError("Empty or corrupted video file uploaded. No video frames detected.")

        # Initialize VideoWriter
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
        out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

        tracking_data = []
        unique_ids = set()
        total_players_detected_sum = 0
        
        start_time = time.time()
        frame_idx = 0

        try:
            # We will read frame-by-frame and track
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                
                frame_idx += 1
                
                # Perform tracking using YOLOv8 with ByteTrack
                # We specify classes=[0] to isolate player tracking and force device/imgsz
                with torch.no_grad():
                    results = self.model.track(
                        source=frame,
                        persist=True,
                        tracker="bytetrack.yaml",
                        conf=self.conf_threshold,
                        classes=[self.person_class_id],
                        imgsz=640,
                        device=self.device,
                        verbose=False
                    )

                detections_in_frame = 0
                annotated_frame = frame.copy()

                if results and len(results) > 0 and results[0].boxes is not None:
                    boxes = results[0].boxes
                    
                    # Check if tracking IDs are available
                    has_id = boxes.id is not None
                    
                    for i, box in enumerate(boxes):
                        conf = float(box.conf[0].item())
                        cls = int(box.cls[0].item())
                        
                        # Just double check person class filtering
                        if cls != self.person_class_id or conf < self.conf_threshold:
                            continue

                        # Extract coordinates
                        x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
                        center_x = int((x1 + x2) / 2)
                        center_y = int((y1 + y2) / 2)

                        # Extract or fallback tracking ID
                        if has_id:
                            player_id = int(box.id[i].item() if len(box.id) > i else box.id[0].item())
                        else:
                            # Fallback if no tracking IDs generated (e.g. single frame/no trajectory)
                            player_id = i + 1

                        unique_ids.add(player_id)
                        detections_in_frame += 1

                        # Store structured tracking metrics
                        tracking_entry = {
                            "player_id": player_id,
                            "frame": frame_idx,
                            "center_x": center_x,
                            "center_y": center_y,
                            "confidence": round(conf, 2)
                        }
                        tracking_data.append(tracking_entry)

                        # Draw visual overlays
                        # Draw green bounding box (Emerald style: (129, 185, 16) in BGR)
                        cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), (16, 185, 129), 2)

                        # Draw ID & Confidence details on top of bounding box
                        label_id = f"ID {player_id}"
                        label_conf = f"{int(conf * 100)}%"

                        # Choose text properties
                        font = cv2.FONT_HERSHEY_SIMPLEX
                        font_scale = 0.45
                        thickness = 1
                        
                        # Get label dimensions
                        size_id = cv2.getTextSize(label_id, font, font_scale, thickness)[0]
                        size_conf = cv2.getTextSize(label_conf, font, font_scale, thickness)[0]
                        max_w = max(size_id[0], size_conf[0])
                        
                        # Draw high-contrast background label box
                        cv2.rectangle(
                            annotated_frame,
                            (x1, y1 - 32),
                            (x1 + max_w + 8, y1),
                            (16, 185, 129),
                            -1
                        )

                        # Print white/black labels
                        cv2.putText(annotated_frame, label_id, (x1 + 4, y1 - 18), font, font_scale, (0, 0, 0), thickness, cv2.LINE_AA)
                        cv2.putText(annotated_frame, label_conf, (x1 + 4, y1 - 4), font, font_scale, (0, 0, 0), thickness, cv2.LINE_AA)

                total_players_detected_sum += detections_in_frame

                # Draw current frame number overlay
                cv2.putText(
                    annotated_frame,
                    f"Frame: {frame_idx}",
                    (20, 40),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.75,
                    (16, 185, 129),
                    2,
                    cv2.LINE_AA
                )

                out.write(annotated_frame)

                # Performance memory cleanup every 50 frames to prevent build-up
                if frame_idx % 50 == 0:
                    gc.collect()
                    if torch.cuda.is_available():
                        torch.cuda.empty_cache()

        except Exception as e:
            cap.release()
            out.release()
            raise RuntimeError(f"Error during video frame tracking: {str(e)}")

        finally:
            cap.release()
            out.release()

        end_time = time.time()
        processing_time = round(end_time - start_time, 2)

        # Write structured tracking trajectories JSON
        with open(json_path, "w") as jf:
            json.dump(tracking_data, jf, indent=2)

        avg_players_per_frame = (
            round(total_players_detected_sum / frame_idx, 1)
            if frame_idx > 0 else 0
        )

        relative_video_path = os.path.join("backend", "outputs", output_filename).replace("\\", "/")
        relative_json_path = os.path.join("backend", "outputs", "player_tracking.json").replace("\\", "/")

        return {
            "success": True,
            "tracked_video": f"/{relative_video_path}",
            "tracking_file": f"/{relative_json_path}",
            "players_tracked": len(unique_ids),
            "frames_processed": frame_idx,
            "processing_time": f"{processing_time}s",
            "average_players_per_frame": avg_players_per_frame
        }
