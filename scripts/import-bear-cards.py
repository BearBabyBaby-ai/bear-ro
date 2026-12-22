"""把「新增卡片」資料夾的卡圖（檔名＝卡名.png）轉成遊戲用的 300x400 卡圖。還沒有圖的卡先放文字卡面，補圖後重跑即可。"""
import glob, json, os, re
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "新增卡片")
ASSETS = os.path.join(glob.glob(os.path.join(ROOT, "ro-survivors-frontend-*"))[0], "assets")
CJK = next((f for f in glob.glob("/usr/share/fonts/**/*", recursive=True) if "CJK" in f and "Bold" in f and f.endswith((".ttc", ".otf"))), None)
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"


def pending(name, emoji):
    im = Image.new("RGBA", (300, 400), (255, 255, 255, 255))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((4, 4, 295, 395), 12, fill=(255, 246, 226), outline=(233, 170, 92), width=3)
    d.rounded_rectangle((16, 52, 283, 330), 10, fill=(255, 255, 255), outline=(240, 205, 150), width=2)
    d.text((150, 28), name, font=ImageFont.truetype(CJK, 24), fill=(120, 70, 20), anchor="mm")
    d.text((150, 362), "圖資補充中", font=ImageFont.truetype(CJK, 20), fill=(170, 110, 50), anchor="mm")
    e = Image.new("RGBA", (160, 160))
    ImageDraw.Draw(e).text((80, 80), emoji, font=ImageFont.truetype(EMOJI, 109), embedded_color=True, anchor="mm")
    e = e.resize((190, 190), Image.LANCZOS)
    im.alpha_composite(e, (55, 96))
    return im


def main():
    cards = json.load(open(os.path.join(SRC, "bear_ro_cards.json"), encoding="utf8"))["cards"]
    path = os.path.join(ASSETS, "manifest.json")
    raw = open(path, encoding="utf8").read()
    manifest = json.loads(raw)
    missing = []
    for n, card in enumerate(cards):
        cid = 990001 + n if n < 52 else 991000 + n - 1  # 51 號起避開咖啡杯、魔法石的卡號
        card["name"] = re.sub(r"^[^A-Za-z0-9\u4e00-\u9fff]+", "", card["name"]).strip()  # 去掉名稱前的表情符號
        src = os.path.join(SRC, card["name"] + ".png")
        if os.path.exists(src):
            im = Image.open(src).convert("RGBA").resize((300, 400), Image.LANCZOS)
        else:
            im = pending(card["name"], card["emoji"])
            missing.append(card["name"])
        im.save(os.path.join(ASSETS, "cards", f"{cid}.png"))
        manifest["cards"][str(cid)] = {"name": card["name"], "image": f"cards/{cid}.png", "description": [card.get("effect") or f'{card["stat_label"]}（{card["note"]}）']}
    compact = "\n" not in raw.strip()[:200]
    style = {"separators": (",", ":")} if compact else {"indent": 1 if raw[1] != "\n" else raw[2:].index('"')}
    open(path, "w", encoding="utf8").write(json.dumps(manifest, ensure_ascii=False, **style) + ("\n" if raw.endswith("\n") else ""))
    print(f"卡片 {len(cards)} 張，缺圖 {len(missing)} 張：" + "、".join(missing))


main()
