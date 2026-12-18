from pathlib import Path

path = Path("public/illustrations/role-selection-art.svg")
src = path.read_text(encoding="utf-8")
src = src.replace('<rect width="1720" height="960" fill="white"/>', "")
src = src.replace('<rect y="927" width="1720" height="33" fill="#83AC9C"/>', "")
src = src.replace(
    'width="1720" height="960" viewBox="0 0 1720 960"',
    'viewBox="420 0 1280 930"',
)
path.write_text(src, encoding="utf-8")
print("updated", path)
