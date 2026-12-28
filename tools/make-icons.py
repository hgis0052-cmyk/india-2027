"""產生加入主畫面用的圖示（PNG）：翡翠綠底、琥珀金的太陽、白色無限符號，下方 2027。用 cairo 畫，不用任何外部圖片。"""
import math, os, sys
import cairocffi as cairo
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')
GREEN, AMBER, CREAM, SAFFRON = (0x16/255, 0x5B/255, 0x45/255), (0xE7/255, 0xAB/255, 0x45/255), (0xFF/255, 0xF8/255, 0xEF/255), (0xB5/255, 0x47/255, 0x08/255)
def draw(size, maskable=False, name='icon'):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size); c = cairo.Context(s); c.scale(size / 512, size / 512)
    if maskable: c.rectangle(0, 0, 512, 512)
    else:
        r = 112; c.new_sub_path(); c.arc(512 - r, r, r, -math.pi / 2, 0); c.arc(512 - r, 512 - r, r, 0, math.pi / 2); c.arc(r, 512 - r, r, math.pi / 2, math.pi); c.arc(r, r, r, math.pi, 1.5 * math.pi); c.close_path()
    c.set_source_rgb(*GREEN); c.fill()
    k = 0.78 if maskable else 1.0  # 可裁切圖示：內容留在安全範圍
    c.translate(256, 256); c.scale(k, k); c.translate(-256, -256)
    # 太陽光芒
    c.set_source_rgb(*AMBER); c.set_line_width(10); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(16):
        a = i * math.pi / 8; c.move_to(256 + 128 * math.cos(a), 222 + 128 * math.sin(a)); c.line_to(256 + 158 * math.cos(a), 222 + 158 * math.sin(a))
    c.stroke()
    c.arc(256, 222, 112, 0, 2 * math.pi); c.set_source_rgb(*AMBER); c.fill()
    # 無限符號（雙紐線）
    c.set_source_rgb(*CREAM); c.set_line_width(20); c.set_line_join(cairo.LINE_JOIN_ROUND)
    for i in range(0, 361):
        t = math.radians(i); d = 1 + math.sin(t) ** 2; x = 256 + 82 * math.cos(t) / d; y = 222 + 82 * math.sin(t) * math.cos(t) / d
        (c.move_to if i == 0 else c.line_to)(x, y)
    c.close_path(); c.stroke()
    c.select_font_face('DejaVu Sans', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(76)
    t = '2027'; xb, yb, tw, th, xa, ya = c.text_extents(t); c.move_to(256 - tw / 2 - xb, 440); c.set_source_rgb(*CREAM); c.show_text(t)
    s.write_to_png(os.path.join(OUT, name))
draw(192, name='icon-192.png'); draw(512, name='icon-512.png'); draw(512, True, 'icon-maskable-512.png'); draw(180, True, 'apple-touch-icon.png'); draw(32, name='favicon-32.png')
print(sorted(os.listdir(OUT)))
