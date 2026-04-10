--[[
  Inventar-Logik: Payload bauen, Transfers, Item-Aktionen (server-authoritativ)
]]

Inventory = Inventory or {}

---@type table<number, { trunkPlate: string|nil, stashId: string|nil, hasBag: boolean }>
Inventory.OpenContext = {}

function Inventory.NormalizePlate(plate)
  if not plate or plate == '' then return '' end
  return string.upper((tostring(plate):gsub('%s+', '')))
end

function Inventory.GetOwnerKey(src)
  local id = GetPlayerIdentifierByType(src, Config.IdentifierType or 'license')
  if not id or id == '' then
    return ('fallback:%s'):format(src)
  end
  return id
end

function Inventory.PlayerContainerId(src)
  return ('player:%s'):format(Inventory.GetOwnerKey(src))
end

function Inventory.BagContainerId(src)
  return ('bag:%s'):format(Inventory.GetOwnerKey(src))
end

function Inventory.TrunkContainerId(plate)
  local p = Inventory.NormalizePlate(plate)
  return ('trunk:%s'):format(p)
end

function Inventory.StashContainerId(stashId)
  return ('stash:%s'):format(tostring(stashId))
end

function Inventory.SetOpenContext(src, ctx)
  Inventory.OpenContext[src] = ctx
end

function Inventory.ClearOpenContext(src)
  Inventory.OpenContext[src] = nil
end

function Inventory.EnsurePlayerData(src)
  local pid = Inventory.PlayerContainerId(src)
  DB.EnsureContainer(pid, Config.PlayerMaxWeight, Config.StarterItems)
  local bid = Inventory.BagContainerId(src)
  DB.EnsureContainer(bid, Config.Bag.maxWeight, {})
end

---@param opts { pinMoney: boolean? }|nil pinMoney: nur Spieler — Bargeldzeile erzwingen + nach vorne sortieren
function Inventory.EnrichedItems(stacks, opts)
  opts = opts or {}
  local pinMoney = opts.pinMoney == true
  local moneyId = Config.MoneyItemId or 'money'
  local out = {}

  for _, stack in ipairs(stacks or {}) do
    if stack.id and stack.count ~= nil then
      local def = Items.GetDef(stack.id)
      if def then
        local isMoney = stack.id == moneyId
        local countOk = (isMoney and stack.count >= 0) or (not isMoney and stack.count > 0)
        if countOk then
          out[#out + 1] = {
            id = stack.id,
            name = def.name,
            count = math.floor(stack.count),
            category = def.category,
            subtext = def.subtext,
            placeable = def.placeable and true or nil,
          }
        end
      end
    end
  end

  if pinMoney and Items.GetDef(moneyId) then
    local hasMoney = false
    for _, it in ipairs(out) do
      if it.id == moneyId then
        hasMoney = true
        break
      end
    end
    if not hasMoney then
      local def = Items.GetDef(moneyId)
      table.insert(out, 1, {
        id = moneyId,
        name = def.name,
        count = 0,
        category = def.category,
        subtext = def.subtext,
        placeable = nil,
      })
    end
    local first, rest = {}, {}
    for _, it in ipairs(out) do
      if it.id == moneyId then
        first[#first + 1] = it
      else
        rest[#rest + 1] = it
      end
    end
    out = {}
    for _, it in ipairs(first) do
      out[#out + 1] = it
    end
    for _, it in ipairs(rest) do
      out[#out + 1] = it
    end
  end

  return out
end

function Inventory.ComputeWeight(stacks)
  local total = 0.0
  for _, stack in ipairs(stacks or {}) do
    if stack.id and stack.count then
      total = total + Items.WeightFor(stack.id, stack.count)
    end
  end
  return total
end

function Inventory.CategoriesForItems(enriched)
  local seen = { all = true }
  local cats = { { id = 'all', label = 'Alle' } }
  for _, item in ipairs(enriched) do
    if item.category and not seen[item.category] then
      seen[item.category] = true
      for _, c in ipairs(Items.Categories) do
        if c.id == item.category then
          cats[#cats + 1] = { id = c.id, label = c.label }
          break
        end
      end
    end
  end
  return cats
end

---@param labelOpts { idChip: string?, label: string?, plate: string? }|nil
function Inventory.BuildContainerPayload(containerId, labelOpts)
  local row = DB.GetContainerRow(containerId)
  if not row then return nil end
  local enriched = Inventory.EnrichedItems(row.items, nil)
  local w = Inventory.ComputeWeight(row.items)
  local payload = {
    id = (labelOpts and labelOpts.idChip) or containerId,
    label = labelOpts and labelOpts.label,
    plate = labelOpts and labelOpts.plate,
    weight = { current = w, max = row.max_weight },
    categories = Inventory.CategoriesForItems(enriched),
    items = enriched,
  }
  return payload
end

function Inventory.ContainerForScope(src, scope)
  local ctx = Inventory.OpenContext[src]
  if not ctx then return nil end
  if scope == 'player' then
    return Inventory.PlayerContainerId(src)
  elseif scope == 'bag' then
    return Inventory.BagContainerId(src)
  elseif scope == 'trunk' then
    if not ctx.trunkPlate or ctx.trunkPlate == '' then return nil end
    return Inventory.TrunkContainerId(ctx.trunkPlate)
  elseif scope == 'warehouse' then
    if not ctx.stashId or not Config.Stashes[ctx.stashId] then return nil end
    return Inventory.StashContainerId(ctx.stashId)
  end
  return nil
end

function Inventory.ScopeAllowedForPlayer(src, scope)
  local ctx = Inventory.OpenContext[src]
  if not ctx then return false end
  if scope == 'player' or scope == 'bag' then return true end
  if scope == 'trunk' then return ctx.trunkPlate ~= nil and ctx.trunkPlate ~= '' end
  if scope == 'warehouse' then return ctx.stashId ~= nil and Config.Stashes[ctx.stashId] ~= nil end
  return false
end

function Inventory.LoadStacks(containerId)
  local row = DB.GetContainerRow(containerId)
  if not row then return nil, nil end
  return row.items, row.max_weight
end

---@param extras { bag: boolean?, trunkPlate: string?, stashId: string? }
function Inventory.BuildOpenPayload(src, extras)
  extras = extras or {}
  Inventory.EnsurePlayerData(src)

  local prev = Inventory.OpenContext[src] or {}

  local trunkPlate
  if extras.trunkPlate ~= nil then
    if type(extras.trunkPlate) == 'string' and extras.trunkPlate ~= '' then
      trunkPlate = Inventory.NormalizePlate(extras.trunkPlate)
    else
      trunkPlate = nil
    end
  else
    trunkPlate = prev.trunkPlate
  end
  if Config.DevForceTrunkPlate and tostring(Config.DevForceTrunkPlate) ~= '' then
    trunkPlate = Inventory.NormalizePlate(Config.DevForceTrunkPlate)
  end

  local stashId
  if extras.stashId ~= nil then
    stashId = (extras.stashId ~= '' and extras.stashId) and tostring(extras.stashId) or nil
  else
    stashId = prev.stashId
  end
  if Config.DevForceStashId and tostring(Config.DevForceStashId) ~= '' then
    stashId = tostring(Config.DevForceStashId)
  end

  local hasBag
  if extras.bag ~= nil then
    hasBag = extras.bag == true
  else
    hasBag = prev.hasBag == true
  end
  hasBag = hasBag or (Config.Bag.enabledByDefault == true) or (Config.DevForceBagPanel == true)

  local ctx = {
    trunkPlate = trunkPlate,
    stashId = stashId,
    hasBag = hasBag,
  }
  Inventory.SetOpenContext(src, ctx)

  local ownerName = GetPlayerName(src) or 'Spieler'
  local pid = Inventory.PlayerContainerId(src)
  local playerRow = DB.GetContainerRow(pid)
  if not playerRow then
    DB.EnsureContainer(pid, Config.PlayerMaxWeight, Config.StarterItems)
    playerRow = DB.GetContainerRow(pid)
  end
  if not playerRow then return nil end
  local playerItems = Inventory.EnrichedItems(playerRow.items, { pinMoney = true })
  local pw = Inventory.ComputeWeight(playerRow.items)

  local payload = {
    characterName = ownerName,
    weight = { current = pw, max = playerRow.max_weight },
    categories = Inventory.CategoriesForItems(playerItems),
    items = playerItems,
  }

  if ctx.hasBag then
    local bid = Inventory.BagContainerId(src)
    DB.EnsureContainer(bid, Config.Bag.maxWeight, {})
    local bagPayload = Inventory.BuildContainerPayload(bid, {
      idChip = 'bag',
      label = Config.Bag.label,
    })
    if bagPayload then
      bagPayload.id = bid
      payload.bag = bagPayload
    end
  end

  if ctx.trunkPlate and ctx.trunkPlate ~= '' then
    local tid = Inventory.TrunkContainerId(ctx.trunkPlate)
    DB.EnsureContainer(tid, Config.TrunkMaxWeight, {})
    local trunkPayload = Inventory.BuildContainerPayload(tid, {
      idChip = ctx.trunkPlate,
      plate = ctx.trunkPlate,
    })
    if trunkPayload then
      trunkPayload.plate = ctx.trunkPlate
      payload.trunk = trunkPayload
    end
  end

  if ctx.stashId and ctx.stashId ~= '' and Config.Stashes[ctx.stashId] then
    local stashCfg = Config.Stashes[ctx.stashId]
    local sid = Inventory.StashContainerId(ctx.stashId)
    local created = DB.EnsureContainer(sid, stashCfg.maxWeight, {})
    if created and Config.StashSeedItems and Config.StashSeedItems[ctx.stashId] then
      DB.SaveContainer(sid, Config.StashSeedItems[ctx.stashId], stashCfg.maxWeight)
    end
    local wh = Inventory.BuildContainerPayload(sid, {
      idChip = ctx.stashId,
      label = stashCfg.label,
    })
    if wh then
      wh.id = ctx.stashId
      payload.warehouse = wh
    end
  end

  return payload
end

function Inventory.TryTransfer(src, itemId, qty, fromScope, toScope)
  if not Items.GetDef(itemId) then return false, 'unbekanntes_item' end
  if not Inventory.ScopeAllowedForPlayer(src, fromScope) or not Inventory.ScopeAllowedForPlayer(src, toScope) then
    return false, 'scope'
  end

  local fromId = Inventory.ContainerForScope(src, fromScope)
  local toId = Inventory.ContainerForScope(src, toScope)
  if not fromId or not toId or fromId == toId then return false, 'container' end

  qty = math.floor(tonumber(qty) or 0)
  if qty < 1 then return false, 'menge' end

  local fromStacks, fromMax = Inventory.LoadStacks(fromId)
  local toStacks, toMax = Inventory.LoadStacks(toId)
  if not fromStacks or not toStacks then return false, 'laden' end

  local idx
  for i, s in ipairs(fromStacks) do
    if s.id == itemId then
      idx = i
      break
    end
  end
  if not idx then return false, 'nicht_vorhanden' end
  local stack = fromStacks[idx]
  if stack.count < qty then return false, 'menge' end

  local moveWeight = Items.WeightFor(itemId, qty)
  local toCurrentW = Inventory.ComputeWeight(toStacks)
  if toCurrentW + moveWeight > toMax + 0.0001 then return false, 'zu_schwer' end

  stack.count = stack.count - qty
  if stack.count <= 0 then
    table.remove(fromStacks, idx)
  end

  local destIdx
  for i, s in ipairs(toStacks) do
    if s.id == itemId then
      destIdx = i
      break
    end
  end
  if destIdx then
    toStacks[destIdx].count = toStacks[destIdx].count + qty
  else
    toStacks[#toStacks + 1] = { id = itemId, count = qty }
  end

  DB.SaveContainer(fromId, fromStacks)
  DB.SaveContainer(toId, toStacks)

  if Config.LogTransfers then
    print(('[rr_inv] Spieler %s: %s x%d %s → %s'):format(src, itemId, qty, fromScope, toScope))
  end

  return true
end

function Inventory.TryItemAction(src, action, itemId, scope)
  if not Items.GetDef(itemId) then return false, 'item' end
  if not Inventory.ScopeAllowedForPlayer(src, scope) then return false, 'scope' end

  local cid = Inventory.ContainerForScope(src, scope)
  if not cid then return false, 'container' end

  local stacks, maxW = Inventory.LoadStacks(cid)
  if not stacks then return false, 'laden' end

  local idx
  for i, s in ipairs(stacks) do
    if s.id == itemId then
      idx = i
      break
    end
  end
  if not idx then return false, 'nicht_vorhanden' end

  if action == 'use' then
    local def = Items.GetDef(itemId)
    local cat = def and def.category
    if cat == 'consumable' or cat == 'medical' then
      stacks[idx].count = stacks[idx].count - 1
      if stacks[idx].count <= 0 then
        table.remove(stacks, idx)
      end
      DB.SaveContainer(cid, stacks)
    end
    if Config.LogItemActions then
      print(('[rr_inv] %s benutzt %s (%s)'):format(src, itemId, scope))
    end
    TriggerClientEvent('rr_inv:client:itemUsed', src, itemId, scope)
    return true
  end

  if action == 'give' then
    if Config.LogItemActions then
      print(('[rr_inv] %s gibt %s (%s) — an Zielspieler anbinden'):format(src, itemId, scope))
    end
    TriggerClientEvent('rr_inv:client:itemGiveRequested', src, itemId, scope)
    return true
  end

  if action == 'place' then
    local def = Items.GetDef(itemId)
    if not def or not def.placeable then return false, 'nicht_platzierbar' end
    if Config.LogItemActions then
      print(('[rr_inv] %s platziert %s (%s) — Prop/Server-Logik anbinden'):format(src, itemId, scope))
    end
    TriggerClientEvent('rr_inv:client:itemPlaceRequested', src, itemId, scope)
    return true
  end

  return false, 'aktion'
end
