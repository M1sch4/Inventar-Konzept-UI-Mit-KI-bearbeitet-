import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
src = root.parent / "tgiann-inventory" / "items" / "weapons.lua"
text = src.read_text(encoding="utf-8")
line_pat = re.compile(
    r"^\s*(weapon_[a-z0-9_]+)\s*=\s*\{.*label\s*=\s*'([^']*)'.*weight\s*=\s*(\d+).*ammotype\s*=\s*([^,}]+)"
)
lines = []
for line in text.splitlines():
    m = line_pat.match(line)
    if not m:
        continue
    wid, label, weight_s, ammo = m.group(1), m.group(2), m.group(3), m.group(4).strip()
    weight = int(weight_s)
    if ammo == "nil":
        sub = "Nahkampf / ohne Magazin"
    else:
        sub = ammo.strip().strip("'\"")
    kg = max(0.1, min(15.0, weight / 1000.0))
    label_esc = label.replace("'", "\\'")
    sub_esc = sub.replace("'", "\\'")
    lines.append(
        f"  {wid} = {{ name = '{label_esc}', category = 'weapon', subtext = 'Waffe | {sub_esc}', weight = {kg:.2f} }},"
    )

items_dir = root / "items"
items_dir.mkdir(parents=True, exist_ok=True)
out = items_dir / "weapons.lua"
header = """--[[
  Waffen-Katalog für redriverv_inventory (Spawn-Namen weapon_*).
  Generiert aus tgiann-inventory/items/weapons.lua (tools/gen_weapons.py).
]]

"""
out.write_text(header + "WeaponsList = {\n" + "\n".join(lines) + "\n}\n", encoding="utf-8")
print("written", out, "entries", len(lines))
