--[[
  Client: NUI, server-authoritative Payloads (oxmysql / server/inventory.lua)
]]

local isOpen = false
local awaitingOpen = false
local forceTrunkOnce = false
local forceBagOnce = false
local forceWarehouseOnce = false

--- Wird beim Schließen geleert; vor Öffnen per Export / Interaktion setzbar
local nextOpenExtras = {
  bag = false,
  trunkPlate = nil,
  stashId = nil,
}

local function SetInventoryFocus(enable)
  isOpen = enable
  SetNuiFocus(enable, enable)
  SetNuiFocusKeepInput(false)
end

local function BuildOpenExtras()
  local ex = {
    bag = (nextOpenExtras.bag == true) or (forceBagOnce == true),
    trunkPlate = nextOpenExtras.trunkPlate,
    stashId = nextOpenExtras.stashId,
  }
  if forceTrunkOnce then
    ex.trunkPlate = ex.trunkPlate or Config.DevDefaultTrunkPlate
  end
  if forceWarehouseOnce then
    ex.stashId = ex.stashId or Config.DevDefaultStashId
  end
  forceBagOnce = false
  forceTrunkOnce = false
  forceWarehouseOnce = false
  return ex
end

local function OpenInventory()
  if isOpen or awaitingOpen then return end
  awaitingOpen = true
  TriggerServerEvent('rr_inv:requestOpen', BuildOpenExtras())
end

local function CloseInventory()
  if awaitingOpen then
    awaitingOpen = false
  end
  if not isOpen then return end
  SetInventoryFocus(false)
  SendNUIMessage({ action = 'close' })
  TriggerServerEvent('rr_inv:closed')
  nextOpenExtras = { bag = false, trunkPlate = nil, stashId = nil }
end

RegisterNetEvent('rr_inv:openResult', function(payload)
  awaitingOpen = false
  if type(payload) ~= 'table' then return end
  isOpen = true
  SetInventoryFocus(true)
  SendNUIMessage({ action = 'open', data = payload })
end)

RegisterNetEvent('rr_inv:sync', function(payload)
  if not isOpen or type(payload) ~= 'table' then return end
  SendNUIMessage({ action = 'sync', data = payload })
end)

RegisterNetEvent('rr_inv:transferFailed', function(reason)
  if reason then
    print(('[redriverv_inventory] Transfer abgelehnt: %s'):format(tostring(reason)))
  end
end)

RegisterNetEvent('rr_inv:itemActionFailed', function()
  print('[redriverv_inventory] Item-Aktion abgelehnt.')
end)

RegisterNetEvent('rr_inv:client:itemUsed', function(itemId, scope)
  -- Optional: Effekte, Animationen, Hunger/Thirst-Exports
end)

RegisterNetEvent('rr_inv:client:itemGiveRequested', function(itemId, scope)
  -- Optional: nächstgelegenen Spieler finden, Trade-UI
end)

RegisterNetEvent('rr_inv:client:itemPlaceRequested', function(itemId, scope)
  -- Optional: Prop-Placement, Raycast
end)

RegisterCommand(Config.OpenCommand, function()
  if isOpen then
    CloseInventory()
  else
    OpenInventory()
  end
end, false)

RegisterKeyMapping(Config.OpenCommand, 'Inventar öffnen/schließen', 'keyboard', Config.OpenKey)

RegisterCommand('invproto_trunk', function()
  if isOpen then CloseInventory() Wait(50) end
  forceTrunkOnce = true
  OpenInventory()
end, false)

RegisterCommand('invproto_bag', function()
  if isOpen then CloseInventory() Wait(50) end
  nextOpenExtras.bag = true
  OpenInventory()
end, false)

RegisterCommand('invproto_full', function()
  if isOpen then CloseInventory() Wait(50) end
  forceBagOnce = true
  forceTrunkOnce = true
  OpenInventory()
end, false)

RegisterCommand('invproto_warehouse', function()
  if isOpen then CloseInventory() Wait(50) end
  forceWarehouseOnce = true
  OpenInventory()
end, false)

RegisterCommand('invproto_all', function()
  if isOpen then CloseInventory() Wait(50) end
  forceBagOnce = true
  forceTrunkOnce = true
  forceWarehouseOnce = true
  OpenInventory()
end, false)

CreateThread(function()
  while true do
    if isOpen then
      if IsControlJustReleased(0, 322) then
        CloseInventory()
      end
      Wait(0)
    else
      Wait(500)
    end
  end
end)

RegisterNUICallback('close', function(_, cb)
  CloseInventory()
  cb('ok')
end)

RegisterNUICallback('itemAction', function(body, cb)
  TriggerServerEvent('rr_inv:itemAction', body or {})
  cb('ok')
end)

RegisterNUICallback('inventoryTransfer', function(body, cb)
  TriggerServerEvent('rr_inv:transfer', body or {})
  cb('ok')
end)

RegisterNUICallback('ready', function(_, cb)
  cb('ok')
end)

--[[
  Export: andere Resources (z. B. Fahrzeug-Kofferraum, Stash-Marker)

  exports['redriverv_inventory']:SetOpenContext({ trunkPlate = 'ABC123', stashId = 'depot_ls', bag = true })
  exports['redriverv_inventory']:OpenInventory()
]]
exports('SetOpenContext', function(opts)
  opts = opts or {}
  if opts.bag ~= nil then nextOpenExtras.bag = opts.bag == true end
  if opts.trunkPlate ~= nil then nextOpenExtras.trunkPlate = opts.trunkPlate end
  if opts.stashId ~= nil then nextOpenExtras.stashId = opts.stashId end
end)

exports('OpenInventory', function()
  OpenInventory()
end)

exports('CloseInventory', function()
  CloseInventory()
end)
