"""The land of the campaign map: heights, weather, colours. Use: python3 land.py <scale> <out.npz>
scale = pixels per unit of the map. Everything is computed on a coarse grid and refined at the end."""
import sys, numpy as np, cv2, skia
from numba import njit, prange
from scipy.ndimage import gaussian_filter as blur
from world import *

G = 0.5                       # the coarse grid, in cells per unit
GW, GH = int(W * G), int(H * G)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def noise(w, h, cell, seed):
    r = np.random.default_rng(seed)
    a = r.random((int(h / cell) + 4, int(w / cell) + 4)).astype(np.float32)
    b = cv2.resize(a, None, fx=cell, fy=cell, interpolation=cv2.INTER_CUBIC)
    o = int(cell)
    return b[o:o + h, o:o + w]


def fbm(w, h, cell, seed, n=5, ridge=False):
    s = np.zeros((h, w), np.float32); k = 1; t = 0
    for i in range(n):
        v = noise(w, h, max(cell / 2 ** i, 1.01), seed + i * 17)
        if ridge: v = 1 - np.abs(v * 2 - 1)
        s += v * k; t += k; k *= 0.5
    return s / t


@njit(cache=True)
def erode(h, mask, n, seed):
    """rain: drops run downhill, dig where they are fast and leave earth where they are slow"""
    np.random.seed(seed); H_, W_ = h.shape
    for _ in range(n):
        x = np.random.random() * (W_ - 3) + 1; y = np.random.random() * (H_ - 3) + 1
        if mask[int(y), int(x)] < np.random.random(): continue
        dx = dy = 0.0; v = 1.0; wa = 1.0; sed = 0.0
        for _ in range(64):
            i = int(x); j = int(y); u = x - i; w = y - j
            a = h[j, i]; b = h[j, i + 1]; c = h[j + 1, i]; d = h[j + 1, i + 1]
            gx = (b - a) * (1 - w) + (d - c) * w; gy = (c - a) * (1 - u) + (d - b) * u
            z = a * (1 - u) * (1 - w) + b * u * (1 - w) + c * (1 - u) * w + d * u * w
            dx = dx * 0.15 - gx * 0.85; dy = dy * 0.15 - gy * 0.85
            l = (dx * dx + dy * dy) ** 0.5
            if l < 1e-6: break
            dx /= l; dy /= l; x += dx; y += dy
            if x < 1 or y < 1 or x > W_ - 3 or y > H_ - 3: break
            i2 = int(x); j2 = int(y); p = x - i2; q = y - j2
            z2 = h[j2, i2] * (1 - p) * (1 - q) + h[j2, i2 + 1] * p * (1 - q) + h[j2 + 1, i2] * (1 - p) * q + h[j2 + 1, i2 + 1] * p * q
            dz = z2 - z
            cap = max(-dz, 0.05) * v * wa * 3
            if sed > cap or dz > 0:
                e = min(dz, sed) if dz > 0 else (sed - cap) * 0.3
                sed -= e
                h[j, i] += e * (1 - u) * (1 - w); h[j, i + 1] += e * u * (1 - w); h[j + 1, i] += e * (1 - u) * w; h[j + 1, i + 1] += e * u * w
            else:
                e = min((cap - sed) * 0.3, -dz)
                sed += e
                for b2 in range(-1, 3):
                    for a2 in range(-1, 3):
                        r = 1.9 - ((a2 - u) ** 2 + (b2 - w) ** 2) ** 0.5
                        if r > 0 and 0 <= j + b2 < H_ and 0 <= i + a2 < W_: h[j + b2, i + a2] -= e * r * 0.137
            v = max(0.1, v * v - dz * 0.6) ** 0.5; wa *= 0.975
    return h


def lines(w, h, s, groups, blurpx=0):
    """white lines on black: [(points, width)]"""
    a = np.zeros((h, w), np.uint8)
    for p, wd in groups: cv2.polylines(a, [np.int32(curve(p) * s * 16)], False, 255, max(1, int(wd * s)), cv2.LINE_AA, 4)
    return a.astype(np.float32) / 255


def heights():
    X, Y = np.meshgrid(np.arange(GW) / G, np.arange(GH) / G); X = X.astype(np.float32); Y = Y.astype(np.float32)
    w1 = (fbm(GW, GH, 75, 1) - 0.5) * 190; w2 = (fbm(GW, GH, 75, 2) - 0.5) * 190
    f1 = (fbm(GW, GH, 22, 3, 4) - 0.5) * 46; f2 = (fbm(GW, GH, 22, 4, 4) - 0.5) * 46
    m = np.zeros((GH, GW), np.uint8)
    cv2.fillPoly(m, [np.int32(curve(COAST + COAST[:1], 20) * G)], 255)
    for x, y, a, b in ISLES: cv2.ellipse(m, (int(x * G), int(y * G)), (int(a * G), int(b * G)), 0, 0, 360, 255, -1)
    m = cv2.remap(m, (X + w1 * 0.55 + f1) * G, (Y + w2 * 0.45 + f2) * G, cv2.INTER_LINEAR)
    land = m > 127
    d = (cv2.distanceTransform(land.astype(np.uint8), 2, 5) - cv2.distanceTransform((~land).astype(np.uint8), 2, 5)) / G
    roll = fbm(GW, GH, 130, 21, 6)
    cliff = ss(0.38, 0.62, fbm(GW, GH, 110, 31, 3))
    h = np.where(d > 0, 3 + (10 + 26 * cliff) * ss(0, 14, d) + 20 * ss(0, 260, d) + (roll - 0.5) * 75 * ss(20, 260, d), -6.0)
    x, y = X + w1 * 0.5, Y + w2 * 0.5
    el = lambda c, a, b, xx=x, yy=y: np.hypot((xx - c[0]) / a, (yy - c[1]) / b)
    # low ridges between the kingdoms, so the country rolls
    rid = fbm(GW, GH, 90, 41, 6, True)
    for c, a, b, k in [((1380, 820), 420, 230, 95), ((700, 850), 260, 170, 70), ((1560, 1760), 330, 190, 85), ((2760, 1330), 300, 150, 90), ((3560, 1830), 380, 230, 120), ((2640, 640), 420, 230, 110), ((3560, 2520), 300, 200, 70), ((1180, 2620), 260, 110, 45)]:
        h += k * ss(1.15, 0.1, el(c, a, b)) * (rid * 1.5 - 0.35) * (d > 0)
    # Mount Olympus
    r1 = fbm(GW, GH, 150, 51, 7, True); r2 = fbm(GW, GH, 60, 61, 6, True)
    e = el((3800, 860), 800, 590)
    env = ss(1.08, 0.12, e)
    hm = env ** 1.25 * (90 + 330 * r1 ** 1.8 + 110 * r2)
    for a, b, R, k in [(3800, 690, 330, 330), (3520, 700, 230, 190), (4090, 660, 240, 215), (3960, 880, 190, 120), (3340, 900, 210, 120), (4300, 980, 220, 150), (3610, 480, 220, 130), (4020, 440, 230, 130), (3250, 620, 190, 110), (4200, 1230, 170, 90), (3560, 1250, 160, 60)]:
        q = np.hypot((X + w1 * 0.25 - a) / R, (Y + w2 * 0.25 - b) / (R * 0.8))
        hm += k * np.clip(1 - q, 0, 1) ** 1.15 * (0.72 + 0.5 * r2)
    h += hm * (d > 0)
    # the terrace of the gods, and the hollow where a star once fell
    t = np.hypot((X - 3800) / 265, (Y - 1040) / 118); k = ss(1.3, 0.92, t + (roll - 0.5) * 0.3); h = h * (1 - k) + 335 * k
    for a, b, c, e_, k0 in [(3475, 985, 112, 46, 222), (4120, 1075, 118, 48, 236), (3800, 1200, 120, 34, 214)]:
        t = np.hypot((X - a) / c, (Y - b) / e_); k = ss(1.35, 0.9, t + (roll - 0.5) * 0.3); h = h * (1 - k) + k0 * k
    t = np.hypot((X - FALL[0]) / 120, (Y - FALL[1]) / 72)
    z0 = float(h[int(FALL[1] * G), int(FALL[0] * G)]); z0 = 190
    k = ss(1.7, 1.0, t); h = h * (1 - k) + (z0 + 34 * np.exp(-((t - 1) / 0.16) ** 2) - 46 * ss(1, 0.4, t)) * k
    # rain over the hills and mountains
    wet = np.clip((h - 45) / 120, 0.02, 1) * (d > 4); h = h.astype(np.float64)
    h = erode(h, wet.astype(np.float32), 900000, 5).astype(np.float32)
    # building ground for the two kingdoms: a mound for each castle
    for (cx, cy), a, b, top, base in [(HAD, 445, 295, 112, 34), (PLA, 388, 258, 84, 30)]:
        t = np.hypot((X + f1 * 0.4 - cx) / a, (Y + f2 * 0.4 - cy) / b)
        k = ss(1.5, 0.92, t); z = base + (top - base) * ss(0.46, 0.3, np.hypot((X + f1 * 0.3 - cx) / a, (Y + f2 * 0.3 - cy + 30) / b))
        h = h * (1 - k) + z * k
    k = ss(1.25, 0.8, np.hypot((X - PORT[0]) / 80, (Y - PORT[1]) / 190)) * (d > 0); h = h * (1 - k) + 8 * k
    t = el(FOR, 560, 400); k = ss(1.1, 0.7, t) * 0.8; h = h * (1 - k) + (38 + (roll - 0.5) * 30) * k
    # water digs its bed
    riv = np.zeros_like(h); rw = np.zeros_like(h)
    for P, a, b in [(RIVER, 30, 80), (STREAM, 18, 38), (BROOK, 12, 20)]:
        c = curve(P, 8); c = c + np.stack([np.interp(np.arange(len(c)), np.arange(0, len(c) + 9, 9), np.random.default_rng(7 + i).normal(0, 11, len(c) // 9 + 2)[:len(np.arange(0, len(c) + 9, 9))]) for i in (0, 1)], 1)
        for i in range(len(c) - 1):
            wd = (a + (b - a) * i / len(c)) * G
            cv2.line(rw, tuple(np.int32(c[i] * G * 16)), tuple(np.int32(c[i + 1] * G * 16)), 1.0, max(1, int(wd)), cv2.LINE_AA, 4)
    for lx, ly, a, b in LAKES:
        rw = np.maximum(rw, (np.hypot((X + f1 * 0.7 - lx) / a, (Y + f2 * 0.6 - ly) / b) < 1).astype(np.float32))
    hx, hy = (X - HEART[0]) / 128, -(Y - HEART[1]) / 76
    heart = ((hx ** 2 + hy ** 2 - 1) ** 3 - hx ** 2 * hy ** 3) < 0
    rw = np.maximum(rw, heart.astype(np.float32)); rw *= d > -3
    dr = cv2.distanceTransform((rw < 0.5).astype(np.uint8), 2, 5) / G
    low = blur(h, 26); bank = ss(0, 46, dr); bed = np.minimum(low, h) - 9
    bed = np.where(d < 120, np.minimum(bed, d * 0.12 + 1), bed)
    h = np.where(d > 0, bed + (h - bed) * bank ** 0.8, h)
    wat = (rw > 0.5) | (d <= 0)
    # roads lie level on the slope
    road = [(p, 26) for p in ROADS] + [(p, 16) for p in LANES]
    rm = np.clip(blur(lines(GW, GH, G, road), 5) * 2.2, 0, 1) * (~wat)
    h = h * (1 - rm) + blur(h, 11) * rm
    # the Underworld: the earth has split open, terrace below terrace, with one rock left standing in the fire
    ang = np.arctan2((Y - PIT[1]) / 300, (X - PIT[0]) / 400); wob = fbm(GW, GH, 60, 71, 5)
    q = np.hypot((X - PIT[0]) / 440, (Y - PIT[1]) / 325) + (wob - 0.5) * 0.34 + 0.035 * np.sin(ang * 9 + wob * 12)
    st = np.clip((1 - q) / 0.38, 0, 1) * 5.0; fl = np.floor(st); dep = (fl + ss(0.68, 1, st - fl)) / 5.0
    rim = np.exp(-((q - 1.04) / 0.07) ** 2) * 24
    h = h + rim * (d > 0) - dep * 225 * (q < 1)
    mesa = np.hypot((X - PIT[0]) / 150, (Y - PIT[1]) / 70) + (wob - 0.5) * 0.45
    k = ss(1.0, 0.8, mesa); h = h * (1 - k) + (-18 + (wob - 0.5) * 16) * k
    bridge = (np.abs(X - PIT[0] + (wob - 0.5) * 40) < 15) & (Y > PIT[1] - 330) & (Y < PIT[1] - 40); h = np.where(bridge, np.maximum(h, 4), h)
    lava = (q < 1) & (h < -168)
    h[~land & (rw < 0.5)] = np.maximum(-4, -4)
    return dict(h=h.astype(np.float32), d=d.astype(np.float32), dr=dr.astype(np.float32), wat=wat, q=q.astype(np.float32), lava=lava, dep=dep.astype(np.float32), warp=(w1, w2), cliff=cliff)


if __name__ == "__main__":
    o = heights(); o["w1"], o["w2"] = o.pop("warp")
    np.savez(sys.argv[1], **o)
    h = o["h"]; gy, gx = np.gradient(h * G); s = np.clip(0.62 + (gx + gy) * 0.55, 0, 1)
    s[o["wat"]] = 0.3; cv2.imwrite(sys.argv[1] + ".png", cv2.resize((s * 255).astype(np.uint8), (1600, 1000), interpolation=cv2.INTER_AREA))
