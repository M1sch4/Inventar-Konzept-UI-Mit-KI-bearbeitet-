--[[
  Datenbank: rr_inv_containers über oxmysql
]]

DB = DB or {}

local function JsonEncode(t)
  if not json or not json.encode then
    error('[redriverv_inventory] Globales json.encode nicht verfügbar — aktuelles FX-Server-Build nutzen.')
  end
  return json.encode(t)
end

local function JsonDecode(s)
  if not s or s == '' then return {} end
  if not json or not json.decode then return {} end
  local ok, data = pcall(json.decode, s)
  if ok and type(data) == 'table' then return data end
  return {}
end

function DB.EnsureSchema()
  MySQL.query.await([[
    CREATE TABLE IF NOT EXISTS `rr_inv_containers` (
      `container_id` VARCHAR(128) NOT NULL,
      `max_weight` DOUBLE NOT NULL DEFAULT 24,
      `items_json` LONGTEXT NOT NULL,
      `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (`container_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  ]])
end

---@param containerId string
---@param maxWeight number
---@param initialStacks table[]|nil  { id, count }
---@return boolean created True wenn neu eingefügt
function DB.EnsureContainer(containerId, maxWeight, initialStacks)
  local row = MySQL.single.await('SELECT container_id FROM rr_inv_containers WHERE container_id = ?', { containerId })
  if row then
    return false
  end
  local stacks = initialStacks or {}
  MySQL.insert.await(
    'INSERT INTO rr_inv_containers (container_id, max_weight, items_json) VALUES (?, ?, ?)',
    { containerId, maxWeight, JsonEncode(stacks) }
  )
  return true
end

---@return { max_weight: number, items: table[] }|nil
function DB.GetContainerRow(containerId)
  local row = MySQL.single.await('SELECT max_weight, items_json FROM rr_inv_containers WHERE container_id = ?', { containerId })
  if not row then return nil end
  return {
    max_weight = tonumber(row.max_weight) or 24,
    items = JsonDecode(row.items_json),
  }
end

---@param containerId string
---@param stacks table[]
---@param maxWeight number|nil
function DB.SaveContainer(containerId, stacks, maxWeight)
  local payload = JsonEncode(stacks or {})
  if maxWeight then
    MySQL.update.await(
      'UPDATE rr_inv_containers SET items_json = ?, max_weight = ? WHERE container_id = ?',
      { payload, maxWeight, containerId }
    )
  else
    MySQL.update.await('UPDATE rr_inv_containers SET items_json = ? WHERE container_id = ?', { payload, containerId })
  end
end
