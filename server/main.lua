--[[
  Events: Öffnen, Sync, Transfer, Item-Aktionen
]]

local function SendSync(src)
  local prev = Inventory.OpenContext[src]
  local extras = {}
  if prev then
    extras.bag = prev.hasBag
    extras.trunkPlate = prev.trunkPlate
    extras.stashId = prev.stashId
  end
  local payload = Inventory.BuildOpenPayload(src, extras)
  if not payload then return end
  TriggerClientEvent('rr_inv:sync', src, payload)
end

MySQL.ready(function()
  DB.EnsureSchema()
  print('^2[redriverv_inventory]^7 SQL-Schema bereit (rr_inv_containers).')
end)

AddEventHandler('playerDropped', function()
  local src = source
  Inventory.ClearOpenContext(src)
end)

RegisterNetEvent('rr_inv:closed', function()
  Inventory.ClearOpenContext(source)
end)

RegisterNetEvent('rr_inv:requestOpen', function(extras)
  local src = source
  extras = extras or {}
  local payload = Inventory.BuildOpenPayload(src, extras)
  if not payload then return end
  TriggerClientEvent('rr_inv:openResult', src, payload)
end)

RegisterNetEvent('rr_inv:requestSync', function()
  local src = source
  SendSync(src)
end)

RegisterNetEvent('rr_inv:transfer', function(body)
  local src = source
  if type(body) ~= 'table' then return end
  local itemId = body.itemId
  local qty = body.quantity
  local fromScope = body.from
  local toScope = body.to
  if type(itemId) ~= 'string' or type(fromScope) ~= 'string' or type(toScope) ~= 'string' then return end

  local ok, reason = Inventory.TryTransfer(src, itemId, qty, fromScope, toScope)
  if not ok then
    TriggerClientEvent('rr_inv:transferFailed', src, reason or 'unbekannt')
    SendSync(src)
    return
  end

  SendSync(src)
end)

RegisterNetEvent('rr_inv:itemAction', function(body)
  local src = source
  if type(body) ~= 'table' then return end
  local action = body.action
  local itemId = body.itemId
  local scope = body.scope or 'player'
  if type(action) ~= 'string' or type(itemId) ~= 'string' then return end

  local ok = Inventory.TryItemAction(src, action, itemId, scope)
  if ok then
    SendSync(src)
  else
    TriggerClientEvent('rr_inv:itemActionFailed', src)
    SendSync(src)
  end
end)
