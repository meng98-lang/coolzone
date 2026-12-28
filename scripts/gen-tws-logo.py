#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成「股脈」app logo：深蓝渐变圆角图标 + 金色上升K线 + 股脈品牌字"""
import os
from PIL import Image, ImageDraw, ImageFont

SIZE = 1024
RADIUS = 182
out = "/workspace/projects/public/tws/logo.png"
os.makedirs(os.path.dirname(out), exist_ok=True)

# ---------- 背景：深蓝渐变（上 #23487a -> 下 #0c1f3a） ----------
top = (35, 72, 122)    # #23487a
bot = (12, 31, 58)     # #0c1f3a
grad = Image.new("RGB", (1, SIZE))
for y in range(SIZE):
    t = y / (SIZE - 1)
    grad.putpixel((0, y), tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
bg = grad.resize((SIZE, SIZE))

# ---------- 圆角遮罩 ----------
mask = Image.new("L", (SIZE, SIZE), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, SIZE - 1, SIZE - 1], radius=RADIUS, fill=255)
canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
canvas.paste(bg, (0, 0), mask)

d = ImageDraw.Draw(canvas)

# 内部细金描边
d.rounded_rectangle([26, 26, SIZE - 27, SIZE - 27], radius=RADIUS - 22, outline=(241, 196, 83, 90), width=3)

# ---------- 金色 K 线 ----------
GOLD = (241, 196, 83)      # #f1c453
GOLD_HI = (247, 220, 139)  # #f7dc8b
GOLD_DK = (197, 153, 46)   # #c5992e

# 蜡烛：x中心, open, close, low, high（价格=y，小 y = 高价 = 上涨末端）
candles = [
    (330, 622, 592, 630, 578),  # 低价区
    (420, 570, 540, 580, 528),
    (510, 522, 492, 532, 480),
    (600, 474, 444, 484, 432),
    (690, 428, 396, 438, 386),  # 高价区（逐级上升）
]
W = 46  # 蜡烛实体宽
for x, o, c, lo, hi in candles:
    y0, y1 = min(o, c), max(o, c)
    # 影线
    d.line([(x, lo), (x, y0)], fill=GOLD, width=6)
    d.line([(x, y1), (x, hi)], fill=GOLD, width=6)
    # 实体（阳线：金身 + 高亮边）
    d.rounded_rectangle([x - W // 2, y0, x + W // 2, y1], radius=6, fill=GOLD)
    d.rectangle([x - W // 2, y0, x + W // 2, y0 + 3], fill=GOLD_HI)

# 上升趋势线（自低价区贯穿至高价区，末端箭头朝右上）
tl_start = (candles[0][0] - 22, candles[0][2] + 4)
tl_end = (candles[-1][0] + 28, candles[-1][2] - 6)
d.line([tl_start, tl_end], fill=GOLD_HI, width=8)
# 箭头
import math
ang = math.atan2(-(tl_end[1] - tl_start[1]), tl_end[0] - tl_start[0])
for da in (-0.42, 0.42):
    tip = (tl_end[0] - 46 * math.cos(ang + da), tl_end[1] + 46 * math.sin(ang + da))
    d.line([tl_end, tip], fill=GOLD_HI, width=8)

# ---------- 品牌字「股脈」 ----------
def font(path, size):
    f = ImageFont.truetype(path, size)
    return f

FONT_ZEN = "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"
FONT_MICRO = "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc"

f_main = font(FONT_ZEN, 330)
f_sub = font(FONT_MICRO, 70)

# 「股脈」主字（描边+金色）
def draw_stroke_text(draw, xy, text, fnt, fill, stroke_fill, stroke_width):
    draw.text(xy, text, font=fnt, fill=fill, stroke_width=stroke_width, stroke_fill=stroke_fill, anchor="mm")

draw_stroke_text(d, (512, 782), "股脈", f_main, GOLD, (28, 20, 4), 8)
# 高光层
d.text((510, 780), "股脈", font=f_main, fill=(255, 226, 150, 200), anchor="mm")

# 副字「台 灣 股 市 觀 察」
d.text((512, 948), "台 灣 股 市 觀 察", font=f_sub, fill=(203, 217, 234, 235), anchor="mm")

canvas.convert("RGBA").save(out, "PNG", optimize=True)
print("saved:", out, os.path.getsize(out), "bytes")