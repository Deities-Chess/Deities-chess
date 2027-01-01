"""Makes an old sheet of paper of it. Use: python3 finish.py <scale> <outdir> <site folder>
Writes the tiles (assets/img/map/*.webp), the lettering (assets/img/map/names.svg) and js/campaign-map-data.js"""
import sys, os, json, math, numpy as np, cv2, skia
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from scipy.ndimage import gaussian_filter as blur
from world import *
from land import fbm, noise, ss
S = float(sys.argv[1]); out, site = sys.argv[2:4]; here = os.path.dirname(os.path.abspath(__file__))
im = cv2.cvtColor(cv2.imread(out + "/map.png"), cv2.COLOR_BGR2RGB); PH, PW = im.shape[:2]
C = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
P = json.load(open(out + "/places.json")); rnd = np.random.default_rng(4)

# ---- drawn in the margins of the sheet: winds, compass, title
im = np.dstack([im, np.full((PH, PW), 255, np.uint8)]).copy(); cv = skia.Canvas(im); cv.scale(S, S)
def pen(c, w=0, a=1.0, j=0.8, seg=8):
    p = skia.Paint(AntiAlias=True, Color=skia.Color(*[int(v) for v in C(c)], int(a * 255)))
    if w: p.setStyle(skia.Paint.kStroke_Style); p.setStrokeWidth(w); p.setStrokeCap(skia.Paint.kRound_Cap)
    if j: p.setPathEffect(skia.DiscretePathEffect.Make(seg, j, int(rnd.integers(1e6))))
    return p
def path(q, close=False):
    b = skia.PathBuilder(); b.moveTo(*map(float, q[0])); [b.lineTo(*map(float, p)) for p in q[1:]]; close and b.close(); return b.detach()
INK = "#21160f"; face = lambda f: skia.Typeface.MakeFromFile(f"{here}/{f}.ttf")
d = cv2.resize(np.load(out + "/land.npz")["d"], (PW, PH)); sea = np.clip(-d / 30, 0, 1); before = im.copy()
CX, CY = 290, 2750
for i in range(32): a = i / 32 * 6.28318; cv.drawPath(path([(CX, CY), (CX + math.cos(a) * 6000, CY + math.sin(a) * 6000)]), pen("#d8c69a", 1.3 if i % 4 else 2, 0.3, 0.3, 30))
for i in range(16): a = i / 16 * 6.28318; cv.drawPath(path([(4560, 250), (4560 + math.cos(a) * 6000, 250 + math.sin(a) * 6000)]), pen("#d8c69a", 1.2, 0.2, 0.3, 30))
im[...] = (before * (1 - sea[..., None]) + im * sea[..., None]).astype(np.uint8); del before
cv.drawCircle(CX, CY, 104, pen("#cdb888", 0, 0.92)); 
for r, w in ((104, 2.4), (97, 1), (74, 1.2), (30, 1)): cv.drawCircle(CX, CY, r, pen(INK, w, 0.9))
for i in range(64): a = i / 64 * 6.28318; r = 90 if i % 4 else 84; cv.drawPath(path([(CX + math.cos(a) * r, CY + math.sin(a) * r), (CX + math.cos(a) * 97, CY + math.sin(a) * 97)]), pen(INK, 1, 0.8, 0))
for k, (R_, c1, c2) in enumerate([(70, "#7b6a4c", "#cdb888"), (92, "#8e2b2c", "#e2cf9f")]):
    for i in range(4):
        a = i * math.pi / 2 - math.pi / 2 + (0 if k else math.pi / 4); q = lambda r, b: (CX + math.cos(b) * r, CY + math.sin(b) * r)
        for s, c in ((-1, c1), (1, c2)): t = path([(CX, CY), q(19, a + s * math.pi / 4), q(R_, a)], True); cv.drawPath(t, pen(c, 0, 1, 0)); cv.drawPath(t, pen(INK, 1.1, 0.9, 0.4))
cv.drawCircle(CX, CY, 9, pen("#c69a35", 0)); cv.drawCircle(CX, CY, 9, pen(INK, 1.3))
f = skia.Font(face("FellSC"), 34); w = f.measureText("N"); cv.drawString("N", CX - w / 2, CY - 110, f, pen("#e8d8ae", 7, 0.8, 0)); cv.drawString("N", CX - w / 2, CY - 110, f, pen("#8e2b2c", 0, 1, 0))
# the title on a scroll
TX, TY, TW, TH = 420, 212, 270, 56
for k in (-1, 1): q = [(TX + k * (TW - 40), TY - 30), (TX + k * (TW + 52), TY - 20), (TX + k * (TW + 30), TY + 22), (TX + k * (TW + 56), TY + 66), (TX + k * (TW - 40), TY + 74)]; cv.drawPath(path(q, True), pen("#a98f5f", 0)); cv.drawPath(path(q, True), pen(INK, 2, 0.9))
top = [(TX - TW + i * TW / 15, TY - TH + math.sin(i / 30 * math.pi) * -14) for i in range(31)]; bot = [(x, y + TH * 2) for x, y in top]
cv.drawPath(path(top + bot[::-1], True), pen("#d9c594", 0)); cv.drawPath(path(top + bot[::-1], True), pen(INK, 2.4, 0.95))
cv.drawPath(path([(x * 0.965 + TX * 0.035, y + 9) for x, y in top]), pen(INK, 1, 0.7)); cv.drawPath(path([(x * 0.965 + TX * 0.035, y - 9) for x, y in bot]), pen(INK, 1, 0.7))
for t, s, y, c, fo in (("The Two Kingdoms", 52, 8, "#4a1a1c", "FellSC"), ("and the lands of gods and shadows", 25, 38, INK, "FellI")): f = skia.Font(face(fo), s); cv.drawString(t, TX - f.measureText(t) / 2, TY + y - 10, f, pen(c, 0, 0.95, 0))

# ---- the sheet: washed-out colour, stains, worn folds, burnt and torn edges
a = im[..., :3].astype(np.float32); del im
g = a.mean(2, keepdims=True); a = a * 0.86 + g * 0.14 * np.array([1.06, 1.0, 0.86], np.float32); del g
X, Y = np.meshgrid(np.arange(PW, dtype=np.float32) / S, np.arange(PH, dtype=np.float32) / S)
small = lambda c, s, n=5: cv2.resize(fbm(PW // 4, PH // 4, c * S / 4, s, n), (PW, PH), interpolation=cv2.INTER_CUBIC)
big, mid, fine = small(420, 301), small(90, 302), fbm(PW, PH, 7 * S, 303, 3)
PAP = np.array([216, 194, 146], np.float32)
def over(c, k): a[...] = a * (1 - k[..., None]) + np.asarray(c, np.float32) * k[..., None]
over(PAP, 0.07 + 0.13 * ss(0.5, 0.72, big))                                     # faded by the sun
a *= (0.93 + 0.14 * mid)[..., None]; a *= (0.955 + 0.09 * fine)[..., None]
edge = np.minimum(np.minimum(X, W - X), np.minimum(Y, H - Y)) + (mid - 0.5) * 60
over(PAP * 0.9, ss(190, 40, edge) * 0.72)                                       # bare paper at the edges
wear = np.zeros((PH, PW), np.float32); fold = np.zeros((PH, PW), np.float32)
for p, V in [(W * k / 4, X) for k in (1, 2, 3)] + [(H * k / 3, Y) for k in (1, 2)]:
    t = V - p + (big - 0.5) * 14; wear = np.maximum(wear, np.exp(-(t / 9) ** 2)); fold += np.exp(-((t - 2.5) / 3.2) ** 2) * 0.16 - np.exp(-((t + 2.5) / 3.6) ** 2) * 0.24 - np.clip(t / 60, -1, 1) * np.exp(-(t / 46) ** 2) * 0.10
a *= (1 + fold)[..., None]; over(PAP * 1.05, ss(0.64, 0.74, fine * 0.55 + mid * 0.2 + wear * 0.27) * 0.55); del fold, wear
for x, y, r in [(1210, 2520, 150), (3050, 820, 118), (4350, 1950, 190), (1900, 560, 90)]:   # rings left by cups, and blots
    t = np.hypot(X - x, (Y - y) * 1.03) + (mid - 0.5) * 26; k = np.exp(-((t - r) / 5) ** 2) * 0.2 * ss(0.35, 0.6, big + (mid - 0.5)) + ss(r, r - 30, t) * 0.05; over(C("#4a2c14"), k)
k = ss(0.66, 0.82, big * 0.6 + mid * 0.45); over(C("#5a3b1e"), k * 0.22)
sp = (rnd.random((PH // 2, PW // 2)) > 0.99993).astype(np.uint8); sp = cv2.dilate(sp, np.ones((3, 3), np.uint8)); sp = cv2.resize(sp.astype(np.float32), (PW, PH)); over(C(INK), blur(sp, 0.8) * 0.7)
# the drawn frame
def frame(d_, w, o): t = np.minimum(np.minimum(X, W - X), np.minimum(Y, H - Y)) + (mid - 0.5) * 5; over(C(INK), np.exp(-((t - d_) / w) ** 2) * o * (0.55 + 0.7 * fine))
frame(66, 2.0, 0.85); frame(76, 1.1, 0.7); frame(94, 1.1, 0.7)
t = np.minimum(np.minimum(X, W - X), np.minimum(Y, H - Y)); along = np.where(np.minimum(X, W - X) < np.minimum(Y, H - Y), Y, X); over(C("#4a2622"), ((t > 77) & (t < 93) & ((along % 100) < 50)).astype(np.float32) * 0.5)
e2 = edge * 0.5 + np.minimum(np.minimum(X, W - X), np.minimum(Y, H - Y)) * 0.5 + (fine - 0.5) * 16 + (big - 0.5) * 24
over(C("#3a2110"), ss(46, 16, e2) * 0.75); over(C("#1d120c"), ss(17, 14, e2)); over(C("#171014"), ss(14, 12, e2))
a = np.clip(a * 1.04, 0, 255).astype(np.uint8); cv2.imwrite(out + "/sheet.png", a[..., ::-1])

# ---- lettering, as outlines, so that it is sharp at every size and needs no font
FT = {k: TTFont(f"{here}/{k}.ttf") for k in ("Fell", "FellI", "FellSC")}; used, body = {}, []
def glyphs(font, text, size, gap):
    F = FT[font]; m, gs, hm = F.getBestCmap(), F.getGlyphSet(), F["hmtx"]; k = size / F["head"].unitsPerEm; x = 0; o = []
    for ch in text:
        g = m[ord(ch)]; 
        if ch != " ":
            if (font, g) not in used: p = SVGPathPen(gs, ntos=lambda v: str(int(round(v)))); gs[g].draw(p); used[(font, g)] = (f"g{len(used)}", p.getCommands())
            o.append((x + hm[g][0] * k / 2, hm[g][0], used[(font, g)][0]))
        x += hm[g][0] * k + gap
    return o, x - gap, k
def letter(text, x, y, size, font="Fell", gap=0, bend=0, ink=INK, halo=0.8, hw=6, rot=0):
    """text centred on x, y; bend > 0 arches it upwards"""
    o, w, k = glyphs(font, text, size, gap); u = []
    for cx, adv, g in o:
        t = (cx - w / 2); a_ = math.radians(rot); yy = bend * (t / (w / 2)) ** 2; an = math.degrees(math.atan(2 * bend * t / (w / 2) ** 2)) + rot + rnd.normal(0, 0.5)
        px, py = x + t * math.cos(a_) - yy * math.sin(a_), y + yy * math.cos(a_) + t * math.sin(a_) + rnd.normal(0, size * 0.008)
        u.append(f'<use href="#{g}" transform="translate({px:.1f} {py:.1f}) rotate({an:.1f}) scale({k:.4f} {-k:.4f}) translate({-adv / 2:.0f} 0)"/>')
    s = "".join(u); body.append(f'<g fill="none" stroke="#e6d5a8" stroke-opacity="{halo}" stroke-width="{hw / k:.0f}" stroke-linejoin="round">{s}</g><g fill="{ink}">{s}</g>')
for n, x, y, side, r in P["towns"]:
    if side == "b": letter(n, x, y + r * 0.85 + 34, 31)
    elif side == "t": letter(n, x, y - r * 0.85 - 22, 31)
    else: letter(n, x + r * 1.35 + 20 + len(n) * 7, y + 6, 31)
RED_ = "#5a1c1e"
letter("Hadevlnyia", 655, 2085, 84, "FellSC", 8, -34, RED_, 0.85, 9, 9)
letter("Placadonis", 2770, 1800, 84, "FellSC", 22, 62, "#16393a", 0.85, 9)
letter("The Fields", 1775, 2062, 74, "FellSC", 10, 12, "#3d2410", 0.8, 9)
letter("The Forest of Love", 2140, 566, 80, "FellSC", 9, 62, "#6b2338", 0.9, 9)
letter("Mount Olympus", 3770, 1345, 88, "FellSC", 12, -26, "#2b2a3c", 0.85, 9)
letter("The Underworld", 4060, 2700, 86, "FellSC", 10, -40, "#2a0d0c", 0.72, 9)
letter("The King's Harbour", 285, 2066, 31)
for t, x, y, s, rot in [("The Silent Sea", 172, 1385, 46, -84), ("The Sunken Deep", 2680, 2912, 40, 0), ("The Cold Reach", 2470, 150, 44, 2), ("The Dawn Sea", 4665, 1800, 36, 86)]: letter(t, x, y, s, "FellI", 5, 0, "#1c2f33", 0.35, 5, rot)
for t, x, y, s, rot, b in [("River Mirrin", 2560, 1660, 29, -6, 4), ("the Brindle", 800, 1040, 28, 4, 0), ("The Northern Heath", 1010, 500, 36, -14, 0), ("Widow Hills", 1420, 1830, 31, 0, -8), ("Lovers' Ridge", 2770, 1370, 28, 0, 6), ("The Ashen Waste", 3500, 2240, 33, -62, 0), ("The Long Bridge", 2180, 2542, 27, 0, 0), ("The Escort's Gate", 2128, 2316, 30, 0, 0), ("Gulf of Ash", 2240, 2660, 30, 0, 0), ("Heron Bay", 1600, 590, 30, 0, 0), ("The Game of Giants", 1440, 1690, 27, 0, 0), ("The Forge", 1370, 2222, 27, 0, 0), ("The Fair", 1290, 1132, 27, 0, 0), ("The Broken Causeway", 3775, 1960, 27, 0, 0) ][:-1]: letter(t, x, y, s, "FellI", 1, b, "#2b1c12", 0.75, 5, rot)
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><defs>' + "".join(f'<path id="{i}" d="{p}"/>' for i, p in used.values()) + "</defs>" + "".join(body) + "</svg>\n"

os.makedirs(site + "/assets/img/map", exist_ok=True); open(site + "/assets/img/map/names.svg", "w").write(svg); print("names.svg", len(svg) // 1024, "KB")
from PIL import Image
NX, NY = 4, 3; tw, th = PW // NX, PH // NY; tot = 0
for j in range(NY):
    for i in range(NX): p = f"{site}/assets/img/map/{j}{i}.webp"; Image.fromarray(a[j * th:(j + 1) * th, i * tw:(i + 1) * tw]).save(p, quality=72, method=4); tot += os.path.getsize(p)
Image.fromarray(a).resize((480, 300), Image.LANCZOS).save(site + "/assets/img/map/small.webp", quality=60); print("tiles", tot // 1024, "KB")
# the haze over lands that the story has not reached yet
fw, fh = 640, 420; u, v = np.meshgrid(np.linspace(-1, 1, fw), np.linspace(-1, 1, fh)); n = fbm(fw, fh, 90, 401, 5)
k = ss(1.0, 0.35, np.hypot(u, v) + (n - 0.5) * 0.9) * (0.72 + 0.5 * n); n2 = fbm(fw, fh, 60, 402, 5)[..., None]
Image.fromarray(np.dstack([np.clip(C("#c9b88f") + (n2 - 0.5) * 90, 0, 255), np.clip(k, 0, 1) * 255 * ss(1, 0.8, np.maximum(abs(u), abs(v)))]).astype(np.uint8)).save(site + "/assets/img/map/haze.webp", quality=70)
J = lambda o: json.dumps(o)
open(site + "/js/campaign-map-data.js", "w").write("""// Deities Chess · The campaign map: where things are. Written by tools/map-art/finish.py, so change it there
const CAMP_W = %d,
  CAMP_H = %d;
// the places of the nine stops, the roads between them, and where things move on the map
const CAMP_XY = %s;
const CAMP_ROADS = [
%s];
const CAMP_MILLS = %s;
const CAMP_SPOT = %s;
""" % (W, H, J(P["stops"]), "".join('  "M' + "L".join(f"{x:.0f} {y:.0f}" for x, y in r) + '",\n' for r in P["roads"]), J([[round(x), round(y), s] for x, y, s in P["mills"]]), J({k: [round(a), round(b)] for k, (a, b) in P["at"].items()})))
