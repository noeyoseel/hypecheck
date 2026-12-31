"""화면 문구를 바꾼 뒤 실행하면 작은 폰트 파일을 다시 만든다.
실행하지 않아도 빠진 글자는 전체 폰트로 표시된다.

pip install fonttools brotli && python scripts/subset-fonts.py
"""
from pathlib import Path
from fontTools import subset

src = Path(__file__).resolve().parent.parent / "src"
chars = {chr(c) for c in range(0x20, 0x7F)}
for f in src.rglob("*.tsx"):
    chars |= {c for c in f.read_text(encoding="utf-8") if c.isprintable()}

for name in ("Pretendard-Medium", "Pretendard-Black"):
    options = subset.Options(flavor="woff2", layout_features=["*"])
    font = subset.load_font(str(src / f"fonts/{name}.woff2"), options)
    s = subset.Subsetter(options)
    s.populate(text="".join(chars))
    s.subset(font)
    subset.save_font(font, str(src / f"fonts/{name}.subset.woff2"), options)
