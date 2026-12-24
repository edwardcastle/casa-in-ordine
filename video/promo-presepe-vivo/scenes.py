"""Prepares the real nativity as scenery: bright, warm and thrown out of focus like
a wide lens, because the clips are only 480 px wide and cannot fill a sharp frame.
The Holy Family is kept sharp and shown small enough to stay so.
Usage: python scenes.py FOLDER (stills 1.png..7.png at 1080x1920, stable.png)"""
import sys, os, cv2, numpy as np
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets/scene')
def grade(im, gamma):
    h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    w = np.clip(1 - np.abs(h[..., 0] - 90) / 13, 0, 1) * np.clip((h[..., 1] - 50) / 50, 0, 1)
    h[..., 1] *= 1 - .35 * w
    o = cv2.cvtColor(np.clip(h, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32) / 255
    return np.clip(o ** gamma * np.array([.92, 1., 1.06]), 0, 1).astype(np.float32)
for k in range(1, 8):
    im = grade(cv2.imread(f'{SRC}/{k}.png'), .72); r = 9 if k == 1 else 17
    d = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2).astype(np.float32); d /= d.sum()
    b = np.clip(cv2.filter2D(im ** 2.2, -1, d, borderType=cv2.BORDER_REFLECT), 0, 1) ** (1 / 2.2)  # blur in linear light: glints stay bright
    cv2.imwrite(f'{OUT}/{k}.jpg', b * 255, [cv2.IMWRITE_JPEG_QUALITY, 92])
cv2.imwrite(f'{OUT}/stable.jpg', grade(cv2.imread(f'{SRC}/stable.png'), .8) * 255, [cv2.IMWRITE_JPEG_QUALITY, 93])
