#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 logo.png 生成 PWA/Play 图标（512/192，透明底填充）"""
import os
from PIL import Image

src = "/workspace/projects/public/tws/logo.png"
os.makedirs("/workspace/projects/public/tws", exist_ok=True)

img = Image.open(src).convert("RGBA")
# 徽标是透明圆角，生成方形底版本（背景拉满避免透明边）-> 先用米白底填方，再缩放
for size in (512, 192):
    square = Image.new("RGBA", (img.width, img.height), (250, 247, 242, 255))  # #faf7f2
    square.alpha_composite(img)
    resized = square.resize((size, size), Image.LANCZOS)
    out = f"/workspace/projects/public/tws/logo-{size}.png"
    resized.save(out, "PNG", optimize=True)
    print("saved:", out, os.path.getsize(out), "bytes")