#!/usr/bin/env python3
"""Render the original exhibit models. The deployed site consumes WebP only."""

import argparse
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = {
    "web": "f521f7fb7ca3d64c.webp",
    "education": "8bde0333bbb24edb.webp",
    "engineering": "9248c8ebd1094223.webp",
    "ai": "capture-brace-agent-world.webp",
}


def render(key, args, scratch):
    with Image.open(ROOT / "assets" / "img" / SCREENSHOTS[key]) as capture:
        capture.save(scratch / f"{key}.png")

    height = round(args.width * 7.15 / 10.1)
    passes = []
    for pass_number, name in ((1, "set"), (2, "subject")):
        output = scratch / f"{key}-{name}.png"
        cmd = [
            args.renderer, "-D", "+FN8", "+UA", "+Q9",
            f"+I{ROOT / 'art' / 'worlds' / (key + '.pov')}",
            f"+O{output}", f"+W{args.width}", f"+H{height}",
            f"+WT{args.threads}", "+A0.17", "+AM2", "+R2",
            f"+L{ROOT / 'art' / 'worlds'}",
            f"Declare=RenderPass={pass_number}",
        ]
        if args.includes:
            cmd.append(f"+L{args.includes}")
        frame = subprocess.run(cmd, cwd=scratch, text=True, capture_output=True)
        if frame.returncode:
            raise RuntimeError(frame.stderr)
        with Image.open(output) as part:
            layer = part.convert("RGBA")
            passes.append(layer)
            layer.save(args.output / f"{key}-{name}.webp", quality=88, method=6)

    poster = Image.alpha_composite(*passes)
    poster.save(args.output / f"{key}.webp", quality=88, method=6)
    print(f"{key}: {args.width} × {height}, poster and two aligned depth layers", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--renderer", default="povray")
    parser.add_argument("--includes", type=Path)
    parser.add_argument("--width", default=1240, type=int)
    parser.add_argument("--threads", default=2, type=int)
    parser.add_argument("--scene", choices=SCREENSHOTS)
    parser.add_argument("--output", default=ROOT / "assets" / "worlds", type=Path)
    args = parser.parse_args()
    args.output = args.output.resolve()
    args.output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix="field-notes-render-") as temp:
        for key in (args.scene,) if args.scene else SCREENSHOTS:
            render(key, args, Path(temp))


if __name__ == "__main__":
    main()
