"""Genera il QR code da stampare sul biglietto.

Uso:  python tools/make_qr.py [URL]
Default: https://me-te-nadal.vercel.app
Richiede: pip install qrcode pillow
"""
import sys, os
import qrcode
from qrcode.constants import ERROR_CORRECT_H
from PIL import Image, ImageDraw

URL = sys.argv[1] if len(sys.argv) > 1 else 'https://me-te-nadal.vercel.app'
OUT = os.path.join(os.path.dirname(__file__), '..', 'qr')
os.makedirs(OUT, exist_ok=True)
DARK, LIGHT, PINK = '#831843', '#ffffff', '#e879a8'

qr = qrcode.QRCode(error_correction=ERROR_CORRECT_H, box_size=40, border=4)
qr.add_data(URL)
qr.make(fit=True)
img = qr.make_image(fill_color=DARK, back_color=LIGHT).convert('RGB')

# cuore al centro (la correzione d'errore H lo tollera senza problemi)
W = img.size[0]
s = int(W * 0.17)
heart = Image.new('RGBA', (s, s), (0, 0, 0, 0))
d = ImageDraw.Draw(heart)
pad = int(s * 0.06)
d.ellipse([pad, pad, s - pad, s - pad], fill=LIGHT)
r = s * 0.17
cx, cy = s / 2, s / 2
d.ellipse([cx - 2 * r, cy - 1.6 * r, cx, cy + 0.4 * r], fill=PINK)
d.ellipse([cx, cy - 1.6 * r, cx + 2 * r, cy + 0.4 * r], fill=PINK)
d.polygon([(cx - 1.93 * r, cy - 0.25 * r), (cx + 1.93 * r, cy - 0.25 * r), (cx, cy + 2.0 * r)], fill=PINK)
img.paste(heart, ((W - s) // 2, (W - s) // 2), heart)

png = os.path.join(OUT, 'qr-code.png')
img.save(png, dpi=(600, 600))

# versione vettoriale (senza cuore) per stampa a qualsiasi dimensione
import qrcode.image.svg
qr.make_image(image_factory=qrcode.image.svg.SvgPathFillImage).save(os.path.join(OUT, 'qr-code.svg'))
print('QR per', URL, '->', os.path.abspath(png))
