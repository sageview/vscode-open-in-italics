"""Draw a red ring around the title button, plus an arrow along the empty tab strip, and save the listing image.

    python listing/annotate.py OUT      (OUT = capture.js's output folder)

Reads OUT/title-button.png and the button box capture.js measured (OUT/title-button.json),
writes images/title-button.png at the README width.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

WIDTH = 1280  # every README image
RED = (229, 57, 53, 255)
SS = 4  # supersample, for a smooth ring

out = Path(sys.argv[1])
shot = Image.open(out / "title-button.png").convert("RGBA")
b = json.loads((out / "title-button.json").read_text())
cx, cy = b["x"] + b["w"] / 2, b["y"] + b["h"] / 2
r, stroke = b["w"] * 0.9, max(3, b["w"] * 0.14)

ring = Image.new("RGBA", (shot.width * SS, shot.height * SS))
d = ImageDraw.Draw(ring)
d.ellipse([(cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS], outline=RED, width=round(stroke * SS))
# Arrow from the left, level with the button (the tab strip there is empty), tip just short of the ring.
tip = cx - r - stroke * 1.5
head = stroke * 3.2
d.line([(tip - head * 4.5) * SS, cy * SS, (tip - head * 0.8) * SS, cy * SS], fill=RED, width=round(stroke * SS))
d.polygon([(tip * SS, cy * SS), ((tip - head) * SS, (cy - head * 0.65) * SS), ((tip - head) * SS, (cy + head * 0.65) * SS)], fill=RED)
shot.alpha_composite(ring.resize(shot.size, Image.LANCZOS))
h = round(shot.height * WIDTH / shot.width)
shot.convert("RGB").resize((WIDTH, h), Image.LANCZOS).save(Path(__file__).parent.parent / "images" / "title-button.png", optimize=True)
