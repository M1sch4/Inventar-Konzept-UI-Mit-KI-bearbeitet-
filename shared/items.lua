--[[
  Zusammenführung: items/items.lua (ItemsList) + items/weapons.lua (WeaponsList).
  Datenbank speichert pro Container nur Stapel { id, count }; Anzeige aus Items.Catalog.
]]

Items = Items or {}

Items.DefaultWeightPerUnit = 0.35

Items.Categories = {
  { id = 'all', label = 'Alle' },
  { id = 'currency', label = 'Geld' },
  { id = 'consumable', label = 'Verbrauch' },
  { id = 'medical', label = 'Medizin' },
  { id = 'electronics', label = 'Elektronik' },
  { id = 'weapon', label = 'Waffen' },
  { id = 'ammo', label = 'Munition' },
  { id = 'props', label = 'Objekte' },
  { id = 'tool', label = 'Werkzeug' },
  { id = 'misc', label = 'Sonstiges' },
  { id = 'material', label = 'Material' },
  { id = 'parts', label = 'Teile' },
}

Items.Catalog = {}

local function mergeList(list)
  if type(list) ~= 'table' then return end
  for id, def in pairs(list) do
    if type(def) == 'table' and type(def.name) == 'string' and def.category then
      Items.Catalog[id] = def
    end
  end
end

mergeList(ItemsList)
mergeList(WeaponsList)

---@param id string
---@param def { name: string, category: string, subtext: string, weight: number?, placeable: boolean? }
function Items.RegisterItem(id, def)
  if not id or type(def) ~= 'table' then return end
  Items.Catalog[id] = def
end

function Items.GetDef(itemId)
  if not itemId then return nil end
  return Items.Catalog[itemId]
end

function Items.WeightFor(itemId, count)
  count = count or 1
  local def = Items.GetDef(itemId)
  local w = (def and def.weight) or Items.DefaultWeightPerUnit
  return w * count
end
