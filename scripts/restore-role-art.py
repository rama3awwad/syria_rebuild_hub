from pathlib import Path

path = Path("public/illustrations/role-selection-art.svg")
text = path.read_text(encoding="utf-8")
text = text.replace(
    'viewBox="420 0 1280 930"',
    'width="1720" height="960" viewBox="0 0 1720 960"',
)
if 'width="1720"' not in text and "viewBox=" in text:
    text = text.replace(
        "<svg ",
        '<svg width="1720" height="960" ',
        1,
    )
path.write_text(text, encoding="utf-8")
print(path.read_text(encoding="utf-8")[:140])
