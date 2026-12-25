"""Builds the 1200x630 link-preview card (public/og-card.jpg) from the current hero photo.
Run: python scripts/make_og_card.py  (needs Pillow; Windows fonts Segoe UI)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1200, 630
GOLD = (201, 169, 110)
FONTS = 'C:/Windows/Fonts/'
hero = Image.open('public/uploads/2a49073a4fa6a96b23ee.webp').convert('RGB')
scale = W / hero.width
hero = hero.resize((W, round(hero.height * scale)), Image.LANCZOS)
top = max(0, (hero.height - H) // 2 - 10)
SHIFT = 190  # moves the portrait right so the text has its own space
card = Image.new('RGB', (W, H), hero.getpixel((4, 4)))
card.paste(hero.crop((0, top, W, top + H)), (SHIFT, 0))

# Darken the left so the text reads cleanly, fading out toward the portrait.
shade = Image.new('L', (W, H), 0)
px = shade.load()
for x in range(W):
    a = int(max(0, min(1, (760 - x) / 380)) * 215)
    for y in range(H):
        px[x, y] = a
card = Image.composite(Image.new('RGB', (W, H), (6, 0, 0)), card, shade)

d = ImageDraw.Draw(card)
f = lambda name, size: ImageFont.truetype(FONTS + name, size)
x = 72
d.rectangle((x, 150, x + 56, 154), fill=GOLD)
d.text((x, 178), 'Abid Saif', font=f('segoeuib.ttf', 92), fill=(247, 242, 236))
d.text((x, 292), 'Senior Product & Brand Designer', font=f('seguisb.ttf', 36), fill=GOLD)
d.text((x, 360), '8+ years of experience  ·  led teams of 10-15', font=f('segoeui.ttf', 28), fill=(214, 206, 196))
d.text((x, 404), 'Case studies with research, process and results', font=f('segoeui.ttf', 28), fill=(214, 206, 196))
d.text((x, 540), 'Doha, Qatar  ·  Open to senior product design roles', font=f('seguisb.ttf', 24), fill=(247, 242, 236))
card.save('public/og-card.jpg', quality=88, optimize=True)
print('ok', card.size)
