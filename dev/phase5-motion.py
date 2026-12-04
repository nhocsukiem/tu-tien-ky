"""Render the four animated Đạo Cơ WebPs from the supplied Phase 5 artwork."""

import argparse
import math
from pathlib import Path

from PIL import Image, ImageOps


SIZE = (540, 324)
FRAME_COUNT = 8
FRAME_MS = 250
JOURNEY = "Hành trình tu luyện giữa núi non huyền ảo-2.png"
MEDITATION = "Thiền Định Bên Liên Hoa Ngọc Bích-3.png"
SCENES = {
    "purity": (MEDITATION, (350, 80, 1020, 610), (117, 193, 155)),
    "compression": (JOURNEY, (560, 480, 540, 405), (224, 192, 119)),
    "meridians": (JOURNEY, (0, 480, 530, 400), (117, 193, 155)),
    "stability": (JOURNEY, (850, 35, 780, 410), (117, 193, 155)),
}
OUTPUT = Path(__file__).resolve().parents[1] / "img" / "dao-co"


def render_frames(art, glow_color):
    width, height = SIZE
    halo = ImageOps.invert(Image.radial_gradient("L"))
    halo = halo.point(lambda level: round(level * 0.24)).resize((252, 252))
    glow = Image.new("RGB", halo.size, glow_color)
    frames = []
    for index in range(FRAME_COUNT):
        phase = index / FRAME_COUNT
        wave = math.sin(phase * math.tau)
        zoom = 1.015 + 0.012 * wave
        crop = ImageOps.fit(
            art, (round(width * zoom), round(height * zoom)),
            Image.Resampling.LANCZOS, centering=(0.5, 0.0),
        )
        left = (crop.width - width) // 2
        top = (crop.height - height) // 2
        frame = crop.crop((left, top, left + width, top + height))
        x = round(width * (0.28 + 0.45 * phase) - halo.width / 2)
        y = round(height * (0.5 + 0.08 * wave) - halo.height / 2)
        frame.paste(glow, (x, y), halo)
        frames.append(frame)
    return frames


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_dir", type=Path, help="Directory with the two original PNGs")
    args = parser.parse_args()
    for name, (source, (x, y, width, height), glow) in SCENES.items():
        with Image.open(args.source_dir / source) as original:
            art = original.crop((x, y, x + width, y + height)).convert("RGB")
        frames = render_frames(art, glow)
        target = OUTPUT / f"{name}-motion.webp"
        frames[0].save(
            target, save_all=True, append_images=frames[1:], duration=FRAME_MS,
            loop=0, quality=88, method=6,
        )
        print(f"{target.name}: {SIZE[0]}x{SIZE[1]}, {target.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
