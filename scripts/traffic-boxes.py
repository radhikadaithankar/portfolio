"""Run VisionTrack on its demo clip and save what it finds in each frame.

Run it inside a checkout of github.com/radhikadaithankar/visiontrack, with that
project installed:

    python traffic-boxes.py <clip.mp4> <portfolio>/src/data/traffic-boxes.json

The clip is "Cars on the street" by Mixkit (id 1599, Mixkit Stock Video Free
License). The home page shows a 27:16 strip of it, so the boxes are saved in
thousandths of that strip. Cut the same strip for the page with:

    ffmpeg -i 1599-1080.mp4 -an -vf crop=1080:640:0:250 -c:v libx264 \
      -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart traffic.mp4
"""

import json
import sys

import cv2
from visiontrack.inference.engine import InferenceEngine
from visiontrack.models.yolo_detector import YOLODetector
from visiontrack.utils.config import load_config
from visiontrack.utils.device import set_seed

TOP, HEIGHT = 250 / 1920, 640 / 1920

config = load_config("configs/default.yaml")
set_seed(config.seed)
detector = InferenceEngine(config).detector
clip = cv2.VideoCapture(sys.argv[1])
fps = clip.get(cv2.CAP_PROP_FPS)
labels: list[str] = []
frames = []
while True:
    ok, frame = clip.read()
    if not ok:
        break
    high, wide = frame.shape[:2]
    found = YOLODetector.parse_track_result(
        detector.track_frame(frame, persist=bool(frames))
    )
    boxes = []
    for item in found:
        if item.track_id is None:
            continue
        if item.class_name not in labels:
            labels.append(item.class_name)
        x1, y1, x2, y2 = item.xyxy
        left, right = (round(x / wide * 1000) for x in (x1, x2))
        top, bottom = (
            round(min(1, max(0, (y / high - TOP) / HEIGHT)) * 1000) for y in (y1, y2)
        )
        if bottom > top:
            boxes.append(
                [item.track_id, labels.index(item.class_name), left, top, right, bottom]
            )
    frames.append(boxes)

with open(sys.argv[2], "w") as out:
    json.dump({"fps": fps, "labels": labels, "frames": frames}, out, separators=(",", ":"))
print(len(frames), "frames", sum(map(len, frames)), "boxes", labels)
print(len({box[0] for boxes in frames for box in boxes}), "tracks")
