--[[
  Normale Items (keine GTA-Waffen-Spawns weapon_*).
  Munition und Verbrauch hier; Waffen siehe items/weapons.lua.
]]

ItemsList = {
  -- Bargeld (nur Spieler-Hauptliste: immer oben, Gewicht 0)
  money = { name = 'Bargeld', category = 'currency', subtext = 'Bargeld', weight = 0 },
  -- Verbrauch & Alltag
  water = { name = 'Wasser', category = 'consumable', subtext = 'Still | 500ml' },
  bread = { name = 'Brot', category = 'consumable', subtext = 'Frisch | Haltbar' },
  bandage = { name = 'Verband', category = 'medical', subtext = 'Erste Hilfe' },
  phone = { name = 'Handy', category = 'electronics', subtext = 'Smartphone | Verbunden' },
  -- Generischer Item-Eintrag „Pistole“ (nicht weapon_pistol)
  pistol = { name = 'Pistole', category = 'weapon', subtext = '9mm | Sicher' },
  ammo = { name = 'Munition', category = 'weapon', subtext = '9mm Parabellum' },
  -- Munition als Items (IDs wie gängige Inventar-Systeme)
  pistol_ammo = { name = 'Pistolenmunition', category = 'ammo', subtext = 'AMMO_PISTOL', weight = 0.02 },
  rifle_ammo = { name = 'Gewehrmunition', category = 'ammo', subtext = 'AMMO_RIFLE', weight = 0.04 },
  smg_ammo = { name = 'SMG-Munition', category = 'ammo', subtext = 'AMMO_SMG', weight = 0.03 },
  shotgun_ammo = { name = 'Schrotmunition', category = 'ammo', subtext = 'AMMO_SHOTGUN', weight = 0.04 },
  mg_ammo = { name = 'MG-Munition', category = 'ammo', subtext = 'AMMO_MG', weight = 0.05 },
  snp_ammo = { name = 'Scharfschützenmunition', category = 'ammo', subtext = 'AMMO_SNIPER', weight = 0.06 },
  emp_ammo = { name = 'EMP-Munition', category = 'ammo', subtext = 'EMP', weight = 0.03 },
  -- Platzierbar
  duffel = { name = 'Reisetasche', category = 'props', subtext = 'Kann abgelegt werden', placeable = true },
  flowerpot = { name = 'Blumentopf', category = 'props', subtext = 'Deko', placeable = true },
  barrier = { name = 'Absperrung', category = 'props', subtext = 'Verkehr', placeable = true },
  -- Kofferraum / Werkstatt
  trunk_kit = { name = 'Reparaturkit', category = 'tool', subtext = 'Fahrzeug' },
  trunk_rope = { name = 'Seil', category = 'misc', subtext = '10 m' },
  trunk_tire = { name = 'Ersatzreifen', category = 'misc', subtext = 'Unbenutzt' },
  trunk_jack = { name = 'Wagenheber', category = 'tool', subtext = 'Hydraulisch' },
  trunk_cone = { name = 'Leitkegel', category = 'misc', subtext = 'Aufstellung', placeable = true },
  -- Tasche
  bag_snack = { name = 'Energieriegel', category = 'consumable', subtext = 'Im Beutel' },
  bag_torch = { name = 'Taschenlampe', category = 'misc', subtext = 'LED' },
  bag_keys = { name = 'Schlüsselbund', category = 'misc', subtext = 'Div.' },
  -- Lager
  wh_planks = { name = 'Holzbretter', category = 'material', subtext = 'Sperrholz' },
  wh_nails = { name = 'Nägel', category = 'material', subtext = 'Kiste' },
  wh_engine = { name = 'Motorblock', category = 'parts', subtext = 'Gebraucht' },
}
