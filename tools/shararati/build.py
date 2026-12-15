#!/usr/bin/env python3
"""Shararati Item test: rembg human seg + code motion-graphics background."""
import math, os, random, subprocess, sys, time
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from rembg import new_session, remove

W, H, FPS = 720, 1280, 30
SRC = "shararati/input.mp4"
OUTDIR = "out"
OUT = os.path.join(OUTDIR, "Shararati_Item_Background_Remove_Test.mp4")
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
random.seed(7)

def ease_out_back(x):
    x = min(max(x, 0.0), 1.0)
    c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

def lerp(a, b, x):
    return tuple(int(a[i] + (b[i] - a[i]) * x) for i in range(3))

# palette stops (top, bottom) cycling
PALETTES = [((255, 94, 158), (255, 183, 71)),
            ((64, 196, 255), (124, 77, 255)),
            ((0, 220, 180), (255, 235, 120)),
            ((255, 120, 90), (255, 70, 140))]

def gradient(t):
    seg = (t / 1.6) % len(PALETTES)
    i = int(seg); f = seg - i
    f = f * f * (3 - 2 * f)
    top = lerp(PALETTES[i][0], PALETTES[(i + 1) % len(PALETTES)][0], f)
    bot = lerp(PALETTES[i][1], PALETTES[(i + 1) % len(PALETTES)][1], f)
    arr = np.zeros((H, W, 3), np.uint8)
    for c in range(3):
        arr[:, :, c] = np.linspace(top[c], bot[c], H, dtype=np.float32)[:, None]
    return Image.fromarray(arr, "RGB").convert("RGBA")

CONFETTI = []
for _ in range(90):
    CONFETTI.append(dict(x=random.uniform(0, W), y=random.uniform(0, H),
                         s=random.uniform(8, 22), v=random.uniform(60, 190),
                         sway=random.uniform(10, 45), ph=random.uniform(0, 6.28),
                         col=random.choice([(255,255,255),(255,235,59),(0,229,255),
                                            (255,64,129),(105,240,174),(255,145,0)]),
                         shape=random.choice(["rect", "circ", "tri"])))
STARS = [dict(x=random.uniform(20, W-20), y=random.uniform(20, H-20),
              s=random.uniform(7, 18), ph=random.uniform(0, 6.28)) for _ in range(36)]

def star_pts(cx, cy, r, rot=0.0):
    pts = []
    for k in range(10):
        ang = rot + k * math.pi / 5 - math.pi / 2
        rad = r if k % 2 == 0 else r * 0.45
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    return pts

def heart(draw, cx, cy, s, col):
    draw.ellipse([cx-s, cy-s*0.7, cx, cy+s*0.3], fill=col)
    draw.ellipse([cx, cy-s*0.7, cx+s, cy+s*0.3], fill=col)
    draw.polygon([(cx-s*0.92, cy), (cx+s*0.92, cy), (cx, cy+s*1.15)], fill=col)

def background(t):
    img = gradient(t)
    d = ImageDraw.Draw(img, "RGBA")
    # rotating sunburst rays behind child
    cx, cy = W/2, H*0.56
    for k in range(12):
        a0 = t * 0.25 + k * math.pi / 6
        d.polygon([(cx, cy),
                   (cx + 1100*math.cos(a0), cy + 1100*math.sin(a0)),
                   (cx + 1100*math.cos(a0+0.13), cy + 1100*math.sin(a0+0.13))],
                  fill=(255, 255, 255, 34))
    # moving dot grid
    off = int((t * 55) % 72)
    for gy in range(-1, H//72 + 2):
        for gx in range(-1, W//72 + 2):
            x = gx*72 + (36 if gy % 2 else 0)
            y = gy*72 + off
            d.ellipse([x-7, y-7, x+7, y+7], fill=(255, 255, 255, 70))
    # twinkling stars
    for s in STARS:
        r = s["s"] * (0.55 + 0.45 * math.sin(t*4 + s["ph"]))
        if r > 2:
            d.polygon(star_pts(s["x"], s["y"], r, t*0.6+s["ph"]),
                      fill=(255, 255, 180, 190))
    # falling confetti
    for c in CONFETTI:
        y = (c["y"] + t * c["v"]) % (H + 40) - 20
        x = c["x"] + c["sway"] * math.sin(t*2.2 + c["ph"])
        s = c["s"]
        if c["shape"] == "circ":
            d.ellipse([x-s/2, y-s/2, x+s/2, y+s/2], fill=c["col"]+(220,))
        elif c["shape"] == "tri":
            d.polygon([(x, y-s/2), (x-s/2, y+s/2), (x+s/2, y+s/2)], fill=c["col"]+(220,))
        else:
            rot = t*3 + c["ph"]
            pts = [(x + (s/2)*math.cos(rot+a), y + (s/4)*math.sin(rot+a))
                   for a in (0, 1.57, 3.14, 4.71)]
            d.polygon(pts, fill=c["col"]+(220,))
    # ground ellipse
    d.ellipse([W*0.10, H*0.915, W*0.90, H*1.01], fill=(0, 0, 0, 38))
    d.ellipse([W*0.14, H*0.905, W*0.86, H*1.0], fill=(255, 255, 255, 60))
    return img

def text_layer(t):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # headline pop-in with bounce + wobble
    p = ease_out_back((t - 0.25) / 0.55) if t > 0.25 else 0.0
    if p > 0:
        scale = 0.55 + 0.45 * p
        wob = math.sin(t * 5) * 2.2
        box = Image.new("RGBA", (W, 300), (0, 0, 0, 0))
        bd = ImageDraw.Draw(box)
        f1 = ImageFont.truetype(FONT, 86)
        f2 = ImageFont.truetype(FONT, 130)
        bd.text((W/2, 78), "SHARARATI", font=f1, anchor="mm",
                fill=(255, 235, 59, 255), stroke_width=12, stroke_fill=(90, 20, 120, 255))
        bd.text((W/2, 202), "ITEM!", font=f2, anchor="mm",
                fill=(255, 255, 255, 255), stroke_width=16, stroke_fill=(200, 30, 90, 255))
        nw, nh = int(W*scale), int(300*scale)
        box = box.resize((nw, nh), Image.LANCZOS).rotate(wob, resample=Image.BICUBIC, expand=True)
        layer.alpha_composite(box, ((W - box.width)//2, 18))
    # bottom banner pop at 3.4s
    p2 = ease_out_back((t - 3.4) / 0.5) if t > 3.4 else 0.0
    if p2 > 0:
        bw, bh = int(560 * (0.6 + 0.4*p2)), int(84 * (0.6 + 0.4*p2))
        x0, y0 = (W-bw)//2, H-128
        d = ImageDraw.Draw(layer)
        d.rounded_rectangle([x0, y0, x0+bw, y0+bh], radius=bh//2,
                            fill=(90, 20, 120, 235), outline=(255, 235, 59, 255), width=6)
        f3 = ImageFont.truetype(FONT, max(20, int(44*(0.6+0.4*p2))))
        d.text((W/2, y0+bh/2), "FULL MOTION MODE", font=f3, anchor="mm", fill=(255,255,255,255))
    return layer

def fx_layer(t):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer, "RGBA")
    # star burst near pointing hand ~2.2-3.3s
    if 2.2 <= t <= 3.3:
        q = (t - 2.2) / 1.1
        cx, cy = W*0.33, H*0.40
        for k in range(10):
            ang = k * math.pi / 5 + q * 0.8
            dist = 40 + q * 210
            x, y = cx + dist*math.cos(ang), cy + dist*math.sin(ang)
            r = 30 * (1 - q) + 8
            d.polygon(star_pts(x, y, r, ang), fill=(255, 235, 59, int(255*(1-q))))
        d.polygon(star_pts(cx, cy, 46*(1-q*0.5), t*2), fill=(255, 255, 255, 230))
    # hearts + sparkles rising at end
    if t >= 4.7:
        q = min((t - 4.7) / 1.3, 1.0)
        for k in range(9):
            x = W*(0.14 + 0.09*k) + 26*math.sin(t*3+k)
            y = H*0.86 - q*(H*0.42) - (k % 3)*46
            s = 17 + 6*math.sin(t*5+k*1.3)
            heart(d, x, y, s, (255, 64, 129, 235))
        for k in range(12):
            x = (k*61 + 40) % W
            y = H*0.75 - q*H*0.5 + (k % 4)*60
            d.polygon(star_pts(x, y, 13, t*3+k), fill=(255, 255, 180, 220))
    return layer

def main():
    os.makedirs(OUTDIR, exist_ok=True)
    t0 = time.time()
    session = new_session("u2net_human_seg")
    print("model ready", round(time.time()-t0, 1), "s", flush=True)
    cap = cv2.VideoCapture(SRC)
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    print("frames", n, flush=True)
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
         "-i", "-", "-i", SRC,
         "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium",
         "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
         "-shortest", "-movflags", "+faststart", OUT],
        stdin=subprocess.PIPE)
    prev_alpha = None
    coverages = []
    idx = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        t = idx / FPS
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        cut = remove(Image.fromarray(rgb), session=session)  # RGBA
        alpha = np.array(cut)[:, :, 3]
        # keep only largest connected component (main child, drop kid behind)
        mask = (alpha > 110).astype(np.uint8)
        num, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
        if num > 1:
            biggest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
            alpha = np.where(labels == biggest, alpha, 0).astype(np.uint8)
        # clean + feather
        alpha = cv2.morphologyEx(alpha, cv2.MORPH_CLOSE,
                                 np.ones((5, 5), np.uint8))
        alpha = cv2.erode(alpha, np.ones((3,3), np.uint8), iterations=1)
        alpha = cv2.GaussianBlur(alpha, (0, 0), 1.2)
        if prev_alpha is not None:  # temporal smoothing vs flicker
            alpha = (0.65*alpha + 0.35*prev_alpha).astype(np.uint8)
        prev_alpha = alpha
        coverages.append(float((alpha > 128).mean()))
        child = np.dstack([rgb, alpha])
        child_img = Image.fromarray(child, "RGBA")
        # pop scale-in around bottom center + tiny bob after
        p = ease_out_back(t / 0.45) if t < 0.45 else 1.0
        scale = 0.60 + 0.16 * p
        bob = int(4 * math.sin(t * 3.2)) if t > 0.5 else 0
        nw, nh = int(W*scale), int(H*scale)
        scaled = child_img.resize((nw, nh), Image.LANCZOS)
        # drop shadow
        shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sil = Image.fromarray((np.array(scaled)[:, :, 3] * 0.45).astype(np.uint8))
        black = Image.new("RGBA", (nw, nh), (40, 0, 60, 255))
        black.putalpha(sil)
        shadow.alpha_composite(black.filter(ImageFilter.GaussianBlur(14)),
                               ((W-nw)//2 + 16, H-nh + bob + 10))
        comp = background(t)
        comp.alpha_composite(shadow)
        comp.alpha_composite(scaled, ((W-nw)//2, H-nh+bob))
        comp.alpha_composite(fx_layer(t))
        comp.alpha_composite(text_layer(t))
        rgb_out = comp.convert("RGB")
        ff.stdin.write(np.array(rgb_out).tobytes())
        for ts, name in ((1.0, "qc_1s.jpg"), (3.0, "qc_3s.jpg"), (5.5, "qc_5s.jpg")):
            if idx == int(ts*FPS):
                rgb_out.save(os.path.join(OUTDIR, name), quality=90)
        idx += 1
        if idx % 30 == 0:
            print(idx, "/", n, round(time.time()-t0, 1), "s", flush=True)
    cap.release()
    ff.stdin.close()
    rc = ff.wait()
    print("ffmpeg rc", rc, "frames done", idx,
          "mask coverage avg", round(float(np.mean(coverages)), 3),
          "min", round(float(np.min(coverages)), 3),
          "max", round(float(np.max(coverages)), 3),
          "total s", round(time.time()-t0, 1), flush=True)
    if rc != 0 or idx == 0:
        sys.exit(1)

if __name__ == "__main__":
    main()
