"""
Render assets/icon.png and assets/splash-icon.png from the koala in
src/components/Koala.tsx.

The icon used to be drawn by hand and drifted out of step with the app: it kept
the old flat fur, double eye highlights and pink blush after the art moved to
the "soft dimensional" style. This script ports the component's own geometry so
the two cannot diverge again. If Koala.tsx changes, change the numbers here and
re-run:

    python scripts/make-icons.py

Pillow only, no SVG rasteriser needed. Shapes are drawn at 4x and downsampled,
which is where the antialiasing comes from.
"""

import math
import os
from PIL import Image, ImageDraw

OUT = 1024
SS = 2  # supersample factor on top of OUT
CANVAS = OUT * SS

FUR = ('#C9CED5', '#99A0AB')
MUZZLE = ('#E6E9ED', '#C1C7CF')
NOSE = ('#525A6A', '#2C3240')
TUMMY = ('#ECEFF2', '#D2D7DD')
BACKDROP = ('#F9E0B8', '#E39C4F')

FUR_FLAT = '#BFC4CC'
FUR_DARK = '#969DA8'
INNER_EAR = '#E9DED8'
CHEEK = '#D9A79C'
PAD = '#DCB9A0'
LEAF = '#7E9B6E'
LEAF_DARK = '#5F8050'
DARK = '#333945'
STEM = '#8A6A52'


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Scene:
    """Draws in Koala.tsx source coordinates, onto a square crop of them."""

    def __init__(self, x0, y0, side):
        self.x0, self.y0 = x0, y0
        self.k = CANVAS / float(side)
        self.img = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.img)

    def p(self, x, y):
        return ((x - self.x0) * self.k, (y - self.y0) * self.k)

    # -- fills ---------------------------------------------------------------

    def _grad(self, box, c0, c1, x1, y1, x2, y2):
        """Linear gradient over a pixel box, endpoints in bounding-box units."""
        w = max(1, int(box[2] - box[0]))
        h = max(1, int(box[3] - box[1]))
        n = 96
        small = Image.new('RGB', (n, n))
        px = small.load()
        a, b = rgb(c0), rgb(c1)
        dx, dy = x2 - x1, y2 - y1
        den = dx * dx + dy * dy or 1.0
        for j in range(n):
            fy = j / (n - 1.0)
            for i in range(n):
                fx = i / (n - 1.0)
                t = ((fx - x1) * dx + (fy - y1) * dy) / den
                t = 0.0 if t < 0 else 1.0 if t > 1 else t
                px[i, j] = (
                    int(a[0] + (b[0] - a[0]) * t),
                    int(a[1] + (b[1] - a[1]) * t),
                    int(a[2] + (b[2] - a[2]) * t),
                )
        return small.resize((w, h), Image.BILINEAR)

    def fill_grad(self, mask, colors, x1=0.2, y1=0.0, x2=0.8, y2=1.0):
        box = mask.getbbox()
        if not box:
            return
        grad = self._grad(box, colors[0], colors[1], x1, y1, x2, y2)
        layer = Image.new('RGBA', self.img.size, (0, 0, 0, 0))
        layer.paste(grad, (box[0], box[1]), mask.crop(box))
        self.img.alpha_composite(layer)

    def new_mask(self):
        m = Image.new('L', self.img.size, 0)
        return m, ImageDraw.Draw(m)

    # -- primitives ----------------------------------------------------------

    def ellipse_box(self, cx, cy, rx, ry):
        a = self.p(cx - rx, cy - ry)
        b = self.p(cx + rx, cy + ry)
        return [a[0], a[1], b[0], b[1]]

    def ellipse(self, cx, cy, rx, ry, fill, alpha=255):
        c = rgb(fill) + (alpha,)
        if alpha == 255:
            self.d.ellipse(self.ellipse_box(cx, cy, rx, ry), fill=c)
        else:
            layer = Image.new('RGBA', self.img.size, (0, 0, 0, 0))
            ImageDraw.Draw(layer).ellipse(self.ellipse_box(cx, cy, rx, ry), fill=c)
            self.img.alpha_composite(layer)

    def rot_ellipse(self, cx, cy, rx, ry, deg, fill):
        """SVG rotate(deg cx cy): positive is clockwise in screen coordinates."""
        a = math.radians(deg)
        ca, sa = math.cos(a), math.sin(a)
        pts = []
        for i in range(96):
            t = 2 * math.pi * i / 96.0
            dx, dy = rx * math.cos(t), ry * math.sin(t)
            pts.append(self.p(cx + dx * ca - dy * sa, cy + dx * sa + dy * ca))
        self.d.polygon(pts, fill=rgb(fill))

    def cubic(self, pts, steps=48):
        (x0, y0), (x1, y1), (x2, y2), (x3, y3) = pts
        out = []
        for i in range(steps + 1):
            t = i / float(steps)
            s = 1 - t
            out.append((
                s * s * s * x0 + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t * t * t * x3,
                s * s * s * y0 + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t * t * t * y3,
            ))
        return out

    def quad(self, p0, p1, p2, steps=48):
        out = []
        for i in range(steps + 1):
            t = i / float(steps)
            s = 1 - t
            out.append((
                s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0],
                s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1],
            ))
        return out

    def stroke(self, pts, width, fill):
        w = max(1, int(width * self.k))
        px = [self.p(x, y) for x, y in pts]
        self.d.line(px, fill=rgb(fill), width=w, joint='curve')
        r = w / 2.0
        for end in (px[0], px[-1]):
            self.d.ellipse([end[0] - r, end[1] - r, end[0] + r, end[1] + r], fill=rgb(fill))

    def save(self, path, backdrop=None):
        img = self.img
        if backdrop:
            base = Image.new('RGBA', img.size, (255, 255, 255, 255))
            base.paste(self._grad([0, 0, CANVAS, CANVAS], backdrop[0], backdrop[1], 0.0, 0.0, 1.0, 1.0), (0, 0))
            base.alpha_composite(img)
            img = base.convert('RGB')
        img = img.resize((OUT, OUT), Image.LANCZOS)
        img.save(path)
        print('wrote %s (%dx%d)' % (path, OUT, OUT))


# -- the koala ---------------------------------------------------------------

def draw_ears(s):
    for cx in (72, 228):
        side = -1 if cx < 150 else 1
        m, md = s.new_mask()
        md.ellipse(s.ellipse_box(cx, 95, 44, 44), fill=255)
        s.fill_grad(m, FUR)
        for deg in (-150, -120, -90, -60, -30, 0, 30, 60):
            rad = math.radians((180 - deg) if side < 0 else deg)
            s.ellipse(cx + 42 * math.cos(rad), 95 + 42 * math.sin(rad), 10, 10, FUR_FLAT)
        s.ellipse(cx + side * 4, 98, 26, 26, INNER_EAR)
        for deg in (-30, 10, 50):
            rad = math.radians((180 - deg) if side < 0 else deg)
            s.ellipse(cx + side * 4 + 24 * math.cos(rad), 98 + 24 * math.sin(rad), 7.5, 7.5, INNER_EAR)


def draw_face(s, p=0.6):
    m, md = s.new_mask()
    md.ellipse(s.ellipse_box(150, 150, 86, 78), fill=255)
    s.fill_grad(m, FUR)

    m, md = s.new_mask()
    md.ellipse(s.ellipse_box(150, 176, 58, 44), fill=255)
    s.fill_grad(m, MUZZLE)

    for x in (120, 180):
        s.ellipse(x, 140, 10, 10, DARK)
        s.ellipse(x + 3.5, 136, 3.4, 3.4, '#FFFFFF', alpha=230)

    if p >= 0.5:
        for x in (102, 198):
            s.ellipse(x, 172, 13, 8, CHEEK, alpha=102)

    m, md = s.new_mask()
    path = (
        s.cubic([(150, 148), (178, 148), (182, 170), (172, 186)])
        + s.cubic([(172, 186), (164, 198), (136, 198), (128, 186)])
        + s.cubic([(128, 186), (118, 170), (122, 148), (150, 148)])
    )
    md.polygon([s.p(x, y) for x, y in path], fill=255)
    s.fill_grad(m, NOSE)
    s.ellipse(138, 162, 8, 5, '#FFFFFF', alpha=56)

    mw = 28 + 12 * p
    md_ = 4 + 14 * p
    s.stroke(s.quad((150 - mw / 2, 206), (150, 206 + md_), (150 + mw / 2, 206)), 4, DARK)


def draw_body(s):
    s.ellipse(150, 322, 92, 10, '#5A4A3F', alpha=33)

    m, md = s.new_mask()
    md.ellipse(s.ellipse_box(150, 262, 80, 62), fill=255)
    s.fill_grad(m, FUR)

    m, md = s.new_mask()
    md.ellipse(s.ellipse_box(150, 272, 52, 44), fill=255)
    s.fill_grad(m, TUMMY)

    for x in (108, 192):
        s.ellipse(x, 310, 28, 20, FUR_FLAT)
        s.ellipse(x, 314, 17, 12, PAD)
        for dx in (-10, 0, 10):
            s.ellipse(x + dx, 298, 4, 4, PAD)

    s.stroke(s.quad((96, 300), (150, 262), (214, 214)), 5, STEM)
    leaves = [(124, 268, -60), (140, 286, 20), (160, 244, -70), (178, 260, 15), (198, 222, -75), (214, 236, 10)]
    for i, (lx, ly, lr) in enumerate(leaves):
        s.rot_ellipse(lx, ly, 16, 7, lr, LEAF_DARK if i % 2 else LEAF)

    s.rot_ellipse(106, 258, 13, 24, -50, FUR_DARK)
    s.rot_ellipse(196, 232, 13, 24, 55, FUR_DARK)
    s.ellipse(124, 275, 13, 13, FUR_DARK)
    s.ellipse(180, 240, 13, 13, FUR_DARK)


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    assets = os.path.join(root, 'assets')

    # App icon: the head only, on a warm backdrop. iOS masks the corners itself,
    # so this is a full square with no alpha and no rounding of its own.
    icon = Scene(-15, -30, 330)
    draw_ears(icon)
    draw_face(icon)
    icon.save(os.path.join(assets, 'icon.png'), backdrop=BACKDROP)

    # Splash: the whole koala, transparent, shown at 200pt by app.json.
    splash = Scene(-5, 30, 310)
    draw_body(splash)
    draw_ears(splash)
    draw_face(splash)
    splash.save(os.path.join(assets, 'splash-icon.png'))


if __name__ == '__main__':
    main()
