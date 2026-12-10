# Cuts the brand mark (lotus, arc, lady, "Kridaan") out of the supplied logo onto a transparent background.
# Usage: python scripts/extract-logo-mark.py assets/brand/kridaan-logo-original.png out.png preview.png
# Then convert out.png to public/images/brand/kridaan-logo-mark.webp. Polygon/cut values are tuned for that exact image.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, out, preview = sys.argv[1:4]
# rows below CUT are dropped: 452 keeps the swash under "Kridaan", 421 ends just below the letters
CUT = int(sys.argv[4]) if len(sys.argv) > 4 else 421
im = Image.open(src).convert('RGB')
a = np.array(im).astype(float)
W, H = im.size
# 1) gold/skin key: velvet background has almost no green channel
G = a[:, :, 1]
B = a[:, :, 2]
gold = np.clip((G - 30) / 45, 0, 1) * np.clip((G - B + 5) / 30, 0, 1)  # gold/skin have G > B; pink velvet sheen does not
# 2) the lady (hair & saree share the velvet colours) – keep her whole silhouette
lady_poly = [(430,60),(445,35),(470,20),(500,14),(530,16),(560,33),(582,60),(594,90),(590,120),(576,136),
             (568,150),(590,160),(615,175),(632,205),(645,250),(654,300),(660,352),
             (404,352),(401,300),(410,250),(420,205),(428,178),(458,162),(470,145),(455,128),(440,105),(432,82)]
m = Image.new('L', (W, H), 0)
ImageDraw.Draw(m).polygon(lady_poly, fill=255)
m = m.filter(ImageFilter.GaussianBlur(2.5))
lady = np.array(m).astype(float) / 255
alpha = np.maximum(gold, lady)
# 3) keep only the main mark: lotus, arc, "Kridaan", lady (drop tagline lines & fabric corner)
alpha[CUT:, :] = 0
rgba = np.dstack([a, alpha * 255]).astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')
bbox = Image.fromarray((alpha > 0.08).astype(np.uint8) * 255).getbbox()
img = img.crop(bbox)
print('bbox', bbox, img.size)
img.save(out)
bg = Image.new('RGBA', img.size, (94, 10, 25, 255)); bg.alpha_composite(img)
bg2 = Image.new('RGBA', img.size, (255, 255, 255, 255)); bg2.alpha_composite(img)
pv = Image.new('RGB', (img.width * 2 + 10, img.height), (0, 0, 0))
pv.paste(bg.convert('RGB'), (0, 0)); pv.paste(bg2.convert('RGB'), (img.width + 10, 0))
pv.save(preview)
