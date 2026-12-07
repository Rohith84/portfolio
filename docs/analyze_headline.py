import sys
from pathlib import Path
sys.path.insert(0, r'C:\Users\rohit\contact-free-surface-study\media')
import cv2
import numpy as np

video = Path(r'C:\Users\rohit\AppData\Local\Packages\Microsoft.ScreenSketch_8wekyb3d8bbwe\TempState\Recordings\20261204-0625-36.7299850.mp4')
cap = cv2.VideoCapture(str(video))
fps = cap.get(cv2.CAP_PROP_FPS)
frames = []
count = 0
while True:
    ok, frame = cap.read()
    if not ok:
        break
    if count % 15 == 0:
        thumb = cv2.resize(frame, (320, 170))
        cv2.putText(thumb, f'{count / fps:.2f}s', (5, 18), 0, .55, (20, 220, 220), 1)
        frames.append(thumb)
    count += 1
cap.release()
while len(frames) % 4:
    frames.append(frames[-1])
sheet = np.vstack([np.hstack(frames[i:i+4]) for i in range(0, len(frames), 4)])
out = Path(r'C:\Users\rohit\portfolio\docs\contact-headline-reference-sheet.jpg')
cv2.imwrite(str(out), sheet)
print({'frames': count, 'fps': fps, 'duration': count / fps, 'size': [sheet.shape[1], sheet.shape[0]], 'sheet': str(out)})
