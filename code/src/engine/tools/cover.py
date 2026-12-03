# usage: python3 cover.py <in.png> <out.jpg> <y_top_frac> "LINE 1|LINE 2|..." ["highlight words, comma sep"]
# 1080x1920 cover: heavy white text, thick black outline (caption look), highlight words in yellow. Keeps clear of the FB/Reels UI.
import sys; from PIL import Image, ImageDraw, ImageFont
src, out, y0, text = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
hi = [w.strip().upper() for w in (sys.argv[5].split(',') if len(sys.argv) > 5 else []) if w.strip()]
im = Image.open(src).convert('RGB').resize((1080, 1920)); d = ImageDraw.Draw(im)
F = '/System/Library/Fonts/Supplemental/Arial Black.ttf'
lines = [l.strip().upper() for l in text.split('|')]
size = 112
while True:
    f = ImageFont.truetype(F, size)
    if max(d.textlength(l, font=f) for l in lines) <= 1080 * 0.86 or size < 60: break
    size -= 4
y = int(1920 * y0); lh = int(size * 1.12)
for l in lines:
    words = l.split(' '); total = d.textlength(l, font=f); x = (1080 - total) / 2
    for w in words:
        col = '#ffd23a' if w.strip('?!.,') in hi else '#ffffff'
        d.text((x, y), w, font=f, fill=col, stroke_width=max(10, size // 8), stroke_fill='#000000')
        x += d.textlength(w + ' ', font=f)
    y += lh
im.save(out, quality=92); print(out, 'font', size)
