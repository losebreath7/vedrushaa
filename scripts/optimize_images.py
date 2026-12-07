from pathlib import Path
from PIL import Image, features
import re, json

root = Path("dist")
# Atomic groups: dynamic filename generators must never point to a missing file.
groups = [
    sorted(root.glob("team-[0-9]*.png")),
    sorted(root.glob("team-phone-*.png")),
    sorted(root.glob("journal-v2-*.png")),
]
grouped = {p for group in groups for p in group}
groups += [[p] for p in sorted(root.glob("*.png")) if p not in grouped and not re.fullmatch(r"journal-\d+\.png", p.name)]
sources = [p for p in root.rglob("*") if p.suffix in {".html",".css",".js"} and "vendor" not in p.parts]
report = []
assert features.check("webp")
for group in groups:
    if not group: continue
    candidates = []
    try:
        for p in group:
            dest = p.with_suffix(".webp")
            if dest.exists(): raise RuntimeError(f"Existing output: {dest}")
            with Image.open(p) as original:
                if getattr(original, "n_frames", 1) != 1: raise ValueError("animated PNG")
                rgba = original.convert("RGBA")
                rgba.save(dest, format="WEBP", lossless=True, quality=100, method=6, exact=True, icc_profile=original.info.get("icc_profile"))
                candidates.append((p,dest))
                with Image.open(dest) as check:
                    assert check.size == rgba.size
                    assert check.convert("RGBA").tobytes() == rgba.tobytes(), f"Pixel mismatch: {p}"
            if dest.stat().st_size >= p.stat().st_size: raise ValueError("no savings")
    except (ValueError, AssertionError, OSError) as exc:
        for _,dest in candidates: dest.unlink(missing_ok=True)
        print("Skipped", [p.name for p in group], str(exc))
        continue
    # Retain PNG originals; replace only verified references.
    replacements = {p.name:dest.name for p,dest in candidates}
    for path in sources:
        before = path.read_text(encoding="utf-8")
        after = before
        for old,new in replacements.items(): after = after.replace(old,new)
        if group[0].name.startswith("team-phone-"):
            after = after.replace("'team-phone-'+slug+'.png'", "'team-phone-'+slug+'.webp'")
        if group[0].name.startswith("journal-v2-"):
            after = after.replace("padStart(2, '0') + '.png'", "padStart(2, '0') + '.webp'") if path.name == "journal.js" else after
        if after != before: path.write_text(after, encoding="utf-8")
    for p,dest in candidates:
        report.append({"file":p.name,"original":p.stat().st_size,"optimized":dest.stat().st_size})
print(json.dumps(report,indent=2))
Path("image-optimization-report.json").write_text(json.dumps(report,indent=2)+"\n")
print("Total candidate bytes:",sum(r["original"] for r in report),"->",sum(r["optimized"] for r in report))
