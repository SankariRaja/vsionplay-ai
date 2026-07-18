import os
import cv2
import torch
from ultralytics import YOLO

class PlayerDetector:
    def __init__(self, model_name="yolov8n.pt", conf_threshold=0.35):
        """
        Initialize the YOLOv8 detector with CUDA/CPU auto-detection and optimization.
        """
        self.conf_threshold = conf_threshold
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        
        # Load the model
        self.model = YOLO(model_name)
        
        # Class index for 'person' in COCO dataset is 0
        self.person_class_id = 0

    def detect_players(self, frame):
        """
        Detect players (person class) in a single frame.
        Uses optimized GPU/CPU inference, specific class filtering, and lower memory footprint.
        """
        detections = []
        
        # Ensure we run inference without tracking gradients
        with torch.no_grad():
            results = self.model(
                frame, 
                classes=[self.person_class_id], 
                conf=self.conf_threshold, 
                imgsz=640,
                device=self.device,
                verbose=False
            )
        
        if not results:
            return detections
            
        # Extract bboxes for class 0 (person)
        for result in results:
            boxes = result.boxes
            if boxes is None:
                continue
            for box in boxes:
                cls_id = int(box.cls[0].item())
                conf = float(box.conf[0].item())
                
                if cls_id == self.person_class_id and conf >= self.conf_threshold:
                    x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
                    detections.append({
                        "box": [x1, y1, x2, y2],
                        "conf": conf
                    })
                    
        return detections

    def draw_detections(self, frame, detections, frame_number):
        """
        Draw bounding boxes and labels for detected players.
        """
        annotated_frame = frame.copy()
        
        for i, det in enumerate(detections):
            x1, y1, x2, y2 = det["box"]
            conf = det["conf"]
            
            # Draw bounding box (Green)
            cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), (16, 185, 129), 2)
            
            # Draw player label and confidence
            label = f"Player {int(conf * 100)}%"
            
            # Text size & background for high visibility
            font = cv2.FONT_HERSHEY_SIMPLEX
            font_scale = 0.5
            thickness = 1
            text_size = cv2.getTextSize(label, font, font_scale, thickness)[0]
            
            # Draw text container label box
            cv2.rectangle(
                annotated_frame, 
                (x1, y1 - 20), 
                (x1 + text_size[0] + 6, y1), 
                (16, 185, 129), 
                -1
            )
            
            # Write text in black
            cv2.putText(
                annotated_frame, 
                label, 
                (x1 + 3, y1 - 6), 
                font, 
                font_scale, 
                (0, 0, 0), 
                thickness, 
                cv2.LINE_AA
            )
            
        # Draw current frame number overlay
        cv2.putText(
            annotated_frame,
            f"Frame: {frame_number}",
            (15, 30),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (16, 185, 129),
            2,
            cv2.LINE_AA
        )
        
        return annotated_frame
