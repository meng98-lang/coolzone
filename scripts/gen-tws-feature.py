#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成「股脈」Google Play Feature Graphic（置顶大图）1024x500：
   深蓝对角渐变 + 左侧金色品牌字 + 右侧金色上升K线（与 logo 视觉一致）"""
import os, math
from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 500
out = "/workspace/projects/public/tws/feature-graphic.png"
os.makedirs(os.path.dirname(out), exist_ok=True)

# ---------- 深蓝对角色彩 ----------
C1 = (42, 88, 146)   # 亮蓝 #2a5892
C2 = (10, 28, 54)    # 深蓝 #0a1c36
def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

# 逐像素对角渐变（左上亮 -> 右下暗）
bg = Image.new("RGB", (W, H))
px = bg.load()
for y in range(H):
    for x in range(W):
        t = (x / (W - 1) * 0.55 + y / (H - 1) * 0.45)
        px[x, y] = lerp(C1, C2, min(t, 1.0))

mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(mask).rectangle([0, 0, W - 1, H - 1], fill=255)
canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
canvas.paste(bg, (0, 0), mask)
d = ImageDraw.Draw(canvas)

# ---------- 配色 ----------
GOLD      = (241, 196, 83)
GOLD_HI   = (247, 220, 139)
GOLD_DK   = (162, 124, 38)
WHITE     = (255, 255, 255)
TEXT_SUB  = (206, 220, 236)

# ---------- 右侧金色 K 线（舒展横排，逐级上升） ----------
candles = [
    (596, 336, 300, 350, 286),
    (686, 300, 264, 314, 250),
    (776, 262, 228, 276, 212),
    (866, 228, 192, 242, 176),
    (956, 192, 158, 206, 142),
]
WICK = 5
for x, o, c, lo, hi in candles:
    y0, y1 = min(o, c), max(o, c)
    d.line([(x, lo), (x, y0)], fill=GOLD, width=WICK)
    d.line([(x, y1), (x, hi)], fill=GOLD, width=WICK)
    d.rounded_rectangle([x - 17, y0, x + 17, y1], radius=4, fill=GOLD)
    d.rectangle([x - 17, y0, x + 17, y0 + 3], fill=GOLD_HI)

# 趋势线与箭头（朝右上）
ts = (570, 318)
te = (982, 152)
d.line([ts, te], fill=GOLD_HI, width=7)
ang = math.atan2(-(te[1] - ts[1]), te[0] - ts[0])
for da in (-0.40, 0.40):
    tip = (te[0] - 42 * math.cos(ang + da), te[1] + 42 * math.sin(ang + da))
    d.line([te, tip], fill=GOLD_HI, width=7)

# ---------- 左侧品牌字 ----------
FONT_ZEN   = "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"
FONT_MICRO = "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc"
f_main = ImageFont.truetype(FONT_ZEN, 208)
f_sub  = ImageFont.truetype(FONT_MICRO, 40)
f_slog = ImageFont.truetype(FONT_MICRO, 30)

def stroke_text(draw, xy, text, fnt, fill, stroke_fill, sw):
    draw.text(xy, text, font=fnt, fill=fill, stroke_width=sw, stroke_fill=stroke_fill, anchor="mm")

# 主字「股脈」（金 + 高光）
stroke_text(d, (248, 218), "股脈", f_main, GOLD, (26, 20, 4), 6)
d.text((246, 216), "股脈", font=f_main, fill=(255, 226, 150, 210), anchor="mm")

# 副标
stroke_text(d, (248, 330), "台 灣 股 市 觀 察", f_sub, WHITE, (20, 30, 46), 3)

# 金色分隔线
d.line([(118, 368), (378, 368)], fill=GOLD_DK, width=3)

# slogan
d.text((248, 406), "即時行情 · 專業觀點 · 每日更新", font=f_slog, fill=TEXT_SUB, anchor="mm")

canvas.convert("RGBA").save(out, "PNG", optimize=True)
print("saved:", out, os.path.getsize(out), "bytes")