#!/usr/bin/env python3
"""Build the Holeebao allergen and dietary guide: one square (1:1) sheet, HTML + PDF + PNG.

Owner 2026-09-29: "make the same allergen thing to holeebao, 1:1 format", i.e. the
Lee's Kitchen guide (build-allergen-guide.py) for Holeebao, on a square page.

Dish list and descriptions: the 2026 menu card (holeebao/public/images/HLB-Menu-2026.png).
Allergen marks: holeebao/docs/allergy-list.html (2026-08-22, owner-reviewed). "C" is
contains, "M" is may contain; may-contain prints as a faded icon and is folded into
the quick reference, because an allergic guest avoids both. Crustaceans and molluscs
share the shellfish icon, as on the Lee's sheet.

No halal marks: there is no halal ruling for Holeebao. Do not invent one.
"""
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent
ICONS = ROOT / "allergen-icons"

INK = "#1C1A17"
YELLOW = "#E8B84D"      # Holeebao menu yellow
YELLOW_DEEP = "#8A5F12"  # readable yellow-brown for text on paper
PAPER = "#FFF9EF"

MARK_ORDER = ["gluten", "shellfish", "egg", "dairy", "soy", "sesame", "peanut", "celery", "sulphites"]
LABEL = {"gluten": "Gluten", "shellfish": "Shellfish", "egg": "Egg", "dairy": "Dairy",
         "soy": "Soy", "sesame": "Sesame", "peanut": "Peanut", "celery": "Celery",
         "sulphites": "Sulphites"}

# number: (name, chinese, description from the menu card, {mark: "C" | "M"})
DISHES = {
    1: ("Mala Beef Bao", "麻辣牛肉包", "Steamed bun, mala beef.",
        dict(gluten="C", soy="C", sesame="C", sulphites="M")),
    2: ("Char Siu Pork Bao", "叉烧包", "Steamed bun, BBQ pork.",
        dict(gluten="C", shellfish="C", soy="C", sesame="C")),
    3: ("Har Gow", "虾饺", "Crystal dumplings, shrimp, bamboo.",
        dict(gluten="C", shellfish="C", sesame="M", sulphites="M")),
    4: ("Siu Mai", "烧卖", "Pork, shiitake, shrimp.",
        dict(gluten="C", shellfish="C", soy="C", sesame="C", sulphites="M")),
    5: ("Xiao Long Bao", "小笼包", "Pork broth, pork, scallions, ginger.",
        dict(gluten="C", soy="C", sesame="C")),
    6: ("Spinach Fun Gor", "菠汁粉粿", "Peanuts, bamboo, water chestnut, celery, pork.",
        dict(gluten="C", shellfish="C", soy="C", sesame="C", peanut="C", celery="C",
             sulphites="M")),
    7: ("Char Siu Cheung Fun", "叉烧肠粉", "Rice rolls, BBQ pork, soy sauce.",
        dict(gluten="C", shellfish="C", soy="C", sesame="M")),
    8: ("Shrimp Cheung Fun", "红米肠粉", "Rice rolls, crispy shrimp, soy sauce.",
        dict(gluten="C", shellfish="C", soy="C", sesame="M")),
    9: ("Steamed Chicken Feet", "豉汁凤爪", "Black bean sauce, chili, scallions.",
        dict(gluten="C", shellfish="C", soy="C", sesame="C", sulphites="M")),
    10: ("Ham Sui Gok", "咸水角", "Rice puffs, pork, dried shrimp, shiitake.",
         dict(gluten="C", shellfish="C", soy="C", sesame="C", sulphites="M")),
    11: ("Shrimp Toast", "虾多士", "Shrimp, sesame seeds, sweet chili dip.",
         dict(gluten="C", shellfish="C", egg="C", soy="C", sesame="C", sulphites="M")),
    12: ("Crispy Cheese Spring Rolls", "素鸭春卷", "Seitan, melted cheese.",
         dict(gluten="C", shellfish="C", dairy="C", soy="C", sesame="C")),
    13: ("Chili Oil Dumplings", "红油鸡肉饺", "Chicken, chili oil, coriander.",
         dict(gluten="C", soy="C", sesame="C", sulphites="M")),
    14: ("Pork & Chive Dumplings", "韭菜猪肉水饺", "Pork, chives.",
         dict(gluten="C", shellfish="C", soy="C", sesame="C")),
    15: ("Mala Beef Dumplings", "麻辣牛肉水饺", "Mala beef.",
         dict(gluten="C", soy="C", sesame="C", sulphites="M")),
    16: ("Wonton Noodle Soup", "云吞面", "Pork & shrimp wontons, egg noodles.",
         dict(gluten="C", shellfish="C", egg="C", soy="C", sesame="C", sulphites="M")),
    17: ("Wonton Tossed Noodles", "云吞拌面", "Pork & shrimp wontons, egg noodles, soy.",
         dict(gluten="C", shellfish="C", egg="C", soy="C", sesame="C", sulphites="M")),
    18: ("Braised Beef Rice", "炆牛肉饭", "Beef, rice, peanuts, pickled carrot.",
         dict(gluten="C", soy="C", sesame="C", peanut="C", sulphites="M")),
    19: ("Egg Tart", "蛋挞", "Butter pastry, egg custard.",
         dict(gluten="C", egg="C", dairy="C")),
    20: ("Bolo Bao", "菠萝包", "Custard or black sesame.",
         dict(gluten="C", egg="C", dairy="C", sesame="M")),
    21: ("You Tiao & Soy Milk", "油条配豆浆", "Dough sticks, soy milk.",
         dict(gluten="C", egg="C", dairy="C", soy="C")),
}


def icon(mark, cls="mark", may=False):
    ext = "png" if (ICONS / f"{mark}.png").exists() else "svg"
    c = f"{cls} may" if may else cls
    return f'<img class="{c}" src="allergen-icons/{mark}.{ext}" alt="">'


def dish_html(n, d):
    name, zh, desc, marks = d
    icons = "".join(icon(m, may=marks[m] == "M") for m in MARK_ORDER if m in marks)
    return (f'<div class="dish"><div class="dhead"><span class="num">{n}</span>'
            f'<span class="dname">{name}</span><span class="zh">{zh}</span></div>'
            f'<div class="ing">{desc}</div><div class="marks">{icons}</div></div>')


def span(nums):
    """1, 2, 3, 5 -> '1 to 3, 5'."""
    out, i = [], 0
    while i < len(nums):
        j = i
        while j + 1 < len(nums) and nums[j + 1] == nums[j] + 1:
            j += 1
        out.append(str(nums[i]) if j - i < 2 else f"{nums[i]} to {nums[j]}")
        if j - i == 1:
            out[-1] = f"{nums[i]}, {nums[j]}"
        i = j + 1
    return ", ".join(out)


def avoid(mark):
    has = [n for n, d in DISHES.items() if mark in d[3]]
    free = [n for n in DISHES if n not in has]
    if not free:
        return "every dish"
    if len(free) <= 3:
        return "all except " + span(free)
    return span(has)


def build():
    nums = sorted(DISHES)
    cols = [nums[0:7], nums[7:14], nums[14:21]]
    body = "".join('<div class="col">' + "".join(dish_html(n, DISHES[n]) for n in c) + "</div>"
                   for c in cols)
    legend = "".join(f'<div class="lg">{icon(m, "lgicon")}<span>{LABEL[m]}</span></div>'
                     for m in MARK_ORDER)
    qr = "".join(f'<div class="qrow"><span class="qa">{icon(m, "qicon")}{LABEL[m]}</span>'
                 f'<span class="qn">{avoid(m)}</span></div>' for m in MARK_ORDER)
    return TEMPLATE.format(ink=INK, yellow=YELLOW, deep=YELLOW_DEEP, paper=PAPER,
                           legend=legend, body=body, quickref=qr)


TEMPLATE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Holeebao allergen guide</title>
<style>
@page {{ size: 250mm 250mm; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
/* Authored on a 1400x1400 canvas; print scales it onto the 250mm square. */
html, body {{ width: 1400px; height: 1400px; overflow: hidden; }}
@media print {{ html {{ zoom: 0.6749; }} }}
body {{ background: {paper}; color: {ink}; font-variant-numeric: tabular-nums;
  font-family: "Avenir Next", Avenir, "Heiti SC", STHeiti, sans-serif;
  -webkit-font-smoothing: antialiased; }}
.sheet {{ height: 1400px; padding: 34px 40px 28px; display: flex; flex-direction: column; }}

.top {{ display: flex; align-items: center; gap: 28px; }}
.mascots {{ height: 74px; }}
.mast h1 {{ font-family: "Helvetica Neue", Helvetica, sans-serif; font-stretch: condensed;
  font-weight: 900; font-size: 50px; line-height: 1; letter-spacing: .2px; }}
.mast h1 b {{ color: {deep}; }}
.mast p {{ font-size: 17px; line-height: 1.35; margin-top: 6px; }}
.key {{ margin-left: auto; border: 2px solid {ink}; border-radius: 14px; padding: 12px 18px;
  font-size: 16px; font-weight: 600; line-height: 1.5; }}
.key img {{ height: 24px; vertical-align: -6px; margin-right: 8px; }}
.key .may {{ opacity: .35; }}

.legend {{ display: grid; grid-template-columns: repeat(9, 1fr); margin-top: 18px;
  border-top: 1.5px solid #dcd3c2; border-bottom: 1.5px solid #dcd3c2; }}
.lg {{ display: flex; align-items: center; gap: 8px; padding: 8px 6px 8px 12px;
  font-size: 16px; font-weight: 600; }}
.lg + .lg {{ border-left: 1.5px solid #dcd3c2; }}
.lgicon {{ height: 28px; width: 28px; object-fit: contain; }}

.cols {{ display: flex; flex: 1; min-height: 0; margin-top: 4px; }}
.col {{ flex: 1; padding: 0 16px; }}
.col:first-child {{ padding-left: 0; }}
.col:last-child {{ padding-right: 0; }}
.col + .col {{ border-left: 1.5px solid #dcd3c2; }}
.dish {{ padding: 15px 0 14px; }}
.dish + .dish {{ border-top: 1.5px solid #ebe3d3; }}
.dhead {{ display: flex; align-items: baseline; gap: 8px; }}
.num {{ width: 25px; height: 25px; flex: none; border-radius: 50%; background: {yellow};
  color: {ink}; font-size: 14px; font-weight: 800; display: flex; align-items: center;
  justify-content: center; align-self: center; }}
.dname {{ font-size: 22px; font-weight: 700; letter-spacing: -.2px; line-height: 1.15; }}
.zh {{ font-size: 15px; color: {deep}; font-weight: 600; white-space: nowrap; }}
.ing {{ font-size: 16px; line-height: 1.35; margin: 5px 0 0 33px; }}
.marks {{ display: flex; gap: 15px; margin: 9px 0 0 33px; }}
.mark {{ height: 29px; width: 29px; object-fit: contain; }}
.mark.may {{ opacity: .35; }}

.qrwrap {{ position: relative; margin-top: 14px; }}
.qrpill {{ position: absolute; top: -14px; left: 50%; transform: translateX(-50%);
  background: {ink}; color: {paper}; border-radius: 14px; padding: 5px 20px 6px;
  font-family: "Helvetica Neue", Helvetica, sans-serif; font-stretch: condensed;
  font-weight: 900; font-size: 18px; letter-spacing: .3px; white-space: nowrap; }}
.qr {{ border: 2px solid {ink}; border-radius: 16px; padding: 22px 22px 14px;
  display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 28px; row-gap: 6px; }}
.qrow {{ display: flex; align-items: center; gap: 10px; font-size: 16px; line-height: 1.3;
  padding-bottom: 5px; border-bottom: 1px solid #ebe3d3; }}
.qa {{ display: flex; align-items: center; gap: 8px; font-weight: 700; width: 128px; flex: none; }}
.qicon {{ height: 24px; width: 24px; object-fit: contain; }}
.qn {{ font-weight: 600; }}
.qnote {{ grid-column: 1 / -1; font-size: 14px; margin-top: 4px; }}

.foot {{ font-size: 14px; line-height: 1.4; margin-top: 10px; display: flex; gap: 40px; }}
</style></head><body><div class="sheet">

<div class="top">
  <img class="mascots" src="allergen-icons/holeebao-mascots.png" alt="Holeebao">
  <div class="mast">
    <h1>HOLEEBAO <b>ALLERGEN &amp; DIETARY GUIDE</b></h1>
    <p>Please inform our staff of any allergies. While we take care,<br>
    we cannot guarantee a completely allergen-free kitchen.</p>
  </div>
  <div class="key">
    <div><img src="allergen-icons/soy.svg" alt="">Contains</div>
    <div><img class="may" src="allergen-icons/soy.svg" alt="">May contain</div>
  </div>
</div>

<div class="legend">{legend}</div>

<div class="cols">{body}</div>

<div class="qrwrap">
  <div class="qrpill">QUICK REFERENCE: ALLERGIC TO, DO NOT SERVE</div>
  <div class="qr">{quickref}
    <div class="qnote">Lists include every "may contain". Fish, nuts (tree nuts), mustard and lupin are not used in any dish.</div>
  </div>
</div>

<div class="foot">
  <div>Soy and gluten: soy sauce, hoisin, char siu, hot pot base. Shellfish: shrimp and oyster sauce.<br>
  Sesame: sesame oil. Sulphites may occur in dried mushrooms, pickled vegetables and chili oil.</div>
  <div>One kitchen, shared steamers,<br>one fryer and shared pots.</div>
</div>

</div></body></html>
"""

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def main():
    html = ROOT / "allergen-guide-holeebao.html"
    html.write_text(build(), encoding="utf-8")
    url = html.as_uri()
    subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-sandbox",
                    f"--print-to-pdf={ROOT / 'allergen-guide-holeebao.pdf'}",
                    "--no-pdf-header-footer", url], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-sandbox",
                    "--hide-scrollbars", "--window-size=1400,1400",
                    "--force-device-scale-factor=2",
                    f"--screenshot={ROOT / 'allergen-guide-holeebao.png'}", url], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("built holeebao: allergen-guide-holeebao.html, .pdf, .png")


if __name__ == "__main__":
    main()
