"""Compare equivalent CSS-pixel screenshots captured by stability-audit.mjs."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageChops

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("baseline", type=Path)
parser.add_argument("candidate", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
images = sorted(args.candidate.glob("*.png"))
if not images:
    parser.error("candidate directory contains no PNG screenshots")

results = []
for candidate in images:
    baseline = args.baseline / candidate.name
    row = {"name": candidate.name}
    results.append(row)
    if not baseline.exists():
        row["issue"] = "missing baseline"
        continue
    with Image.open(baseline) as old, Image.open(candidate) as new:
        if old.size != new.size:
            row["issue"] = "dimensions differ"
            continue
        difference = ImageChops.difference(old.convert("RGB"), new.convert("RGB"))
        red, green, blue = difference.split()
        largest = ImageChops.lighter(ImageChops.lighter(red, green), blue)
        histogram = largest.histogram()
        area = old.width * old.height
        changed = area - histogram[0]
        substantial = sum(histogram[17:])
        row.update(changed=changed, substantial=substantial, percent=100 * substantial / area,
                   bounds=largest.getbbox())
        if substantial:
            mask = largest.point(lambda value: 255 if value > 16 else 0)
            marked = Image.composite(Image.new("RGB", old.size, (245, 40, 70)), new.convert("RGB"), mask)
            marked.save(args.output / candidate.name)

summary = {
    "pairs": sum("changed" in row for row in results),
    "identical": sum(row.get("changed") == 0 for row in results),
    "above_threshold": sum(row.get("substantial", 0) > 0 for row in results),
    "issues": sum("issue" in row for row in results),
    "max_channel_threshold": 16,
    "results": results,
}
(args.output / "comparison.json").write_text(json.dumps(summary, indent=2) + "\n")
print(json.dumps({key: value for key, value in summary.items() if key != "results"}))
