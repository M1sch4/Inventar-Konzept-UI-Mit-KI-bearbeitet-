--[[
  redriverv_inventory — Konfiguration (SQL-Backend)
]]

Config = {}

-- Taste + Command
Config.OpenCommand = 'invproto'
Config.OpenKey = 'I'

--[[
  Spieler-Identifier für Container-Schlüssel (ohne Framework).
  Gängig: license, fivem, discord. Bei QBCore könnt ihr später citizenid nutzen
  und GetOwnerKey in server/inventory.lua anpassen.
]]
Config.IdentifierType = 'license'

--[[ Item-ID für Bargeld (Spieler-Inventar: immer erste Zeile, UI „eingerastet“ oben).
   Framework-Anbindung: dieselbe ID nutzen, wenn ihr Cash als Item führt. ]]
Config.MoneyItemId = 'money'

-- Spieler-Inventar
Config.PlayerMaxWeight = 24.0

-- Tasche / Rucksack (Container pro Spieler; UI nur wenn extras.bag / Dev / Export)
Config.Bag = {
  enabledByDefault = false,
  containerSuffix = 'bag',
  label = 'Rucksack',
  maxWeight = 18.0,
}

-- Kofferraum (Kennzeichen normalisiert, z. B. MRR2042)
Config.TrunkMaxWeight = 50.0

--[[
  Stashes / Lager — id muss vom Client beim Öffnen mitgegeben werden (oder Dev-Commands).
  label = UI-Titel + „Lager · …“ im Header
]]
Config.Stashes = {
  depot_ls = { label = 'Frachtdepot LS', maxWeight = 200.0 },
  police_armory = { label = 'Waffenkammer', maxWeight = 500.0 },
}

--[[
  Entwicklung / Tests: Zusatz-Spalten erzwingen (Payload wird trotzdem aus der DB gebaut).
  Im Live-Betrieb: false lassen und Kontext per Export / Events setzen (siehe README).
]]
Config.DevForceBagPanel = false
Config.DevForceTrunkPlate = nil
Config.DevForceStashId = nil

-- Für Test-Commands ohne echtes Fahrzeug / Stash-Punkt
Config.DevDefaultTrunkPlate = 'MRR2042'
Config.DevDefaultStashId = 'depot_ls'

-- Beim ersten Anlegen des Spieler-Containers: Start-Items (nur id + count)
Config.StarterItems = {
  { id = 'water', count = 2 },
  { id = 'bread', count = 1 },
  { id = 'bandage', count = 3 },
}

-- Optional: Demo-Stapel in leeren Stashes beim ersten Zugriff (nur wenn Container neu)
Config.StashSeedItems = {
  depot_ls = {
    { id = 'wh_planks', count = 12 },
    { id = 'wh_nails', count = 60 },
    { id = 'wh_engine', count = 1 },
  },
}

-- Logging
Config.LogTransfers = true
Config.LogItemActions = true
