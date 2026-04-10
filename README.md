# redriverv_inventory

FiveM-Inventar mit **NUI** (Listen-Layout, Glas/Rot-Look) und **persistenter MySQL-Speicherung** über **oxmysql**. Unterstützt **Spieler-Inventar**, **Tasche**, **Kofferraum** (pro Kennzeichen) und **Lager/Stash** (konfigurierbare Standorte).

---

## Features

| Bereich | Beschreibung |
|--------|----------------|
| **Spieler-Inventar** | Pro Identifier (Standard: `license`) ein Container; Gewichtslimit, Kategorien, Suche, Details, Kontextmenü |
| **Gewicht** | Pro Item aus dem Katalog (`items/items.lua`, `items/weapons.lua`, zusammengeführt in `shared/items.lua`): `weight` oder Standard `DefaultWeightPerUnit`; Summe serverseitig bei Transfer geprüft |
| **Tasche / Rucksack** | Eigener Container pro Spieler; UI-Spalte optional (Export, Test-Command oder `Config.Bag.enabledByDefault`) |
| **Kofferraum** | Container pro **normalisiertem Kennzeichen**; Kennzeichen-Chip und Gewicht in der UI |
| **Lager** | Container pro **Stash-ID** aus `Config.Stashes`; optional Demo-Seed beim ersten Anlegen; Hinweiszeile „Lager · Name“ im Header |
| **Drag & Drop** | Zwischen allen geöffneten Zonen (`player`, `bag`, `trunk`, `warehouse`); Mengen-Dialog bei Stapeln > 1 |
| **Item-Aktionen** | **Benutzen** (entfernt 1× bei Kategorie `consumable` / `medical`), **Geben**, **Platzieren** (nur wenn `placeable` im Katalog) — Give/Place loggen + Client-Events zum Anbinden |
| **Bargeld** | Item `money` (`Config.MoneyItemId`): Kategorie **Geld**, Gewicht 0; in der **Spieler-Hauptliste** immer oben und **sticky** beim Scrollen; ohne Stapel in der DB wird **×0** angezeigt |
| **Server-authoritativ** | Transfers und Nutzung laufen über den Server; das NUI aktualisiert sich per **`sync`** nach erfolgreicher Aktion |
| **Browser-Vorschau** | `html/index.html?dev=1` mit optional `&bag=1` `&trunk=1` `&warehouse=1` (rein lokal, kein SQL) |

---

## Installation

1. **Abhängigkeit:** Resource **`oxmysql`** installieren und in `server.cfg` **vor** dieser Resource starten:
   ```cfg
   ensure oxmysql
   ensure redriverv_inventory
   ```
2. **Datenbank:** Tabelle anlegen — entweder Datei `sql/install.sql` ausführen oder beim ersten Start erzeugt der Server sie per `CREATE TABLE IF NOT EXISTS` (siehe `server/db.lua`).
3. **MySQL-Verbindung:** Wie bei oxmysql üblich (`mysql_connection_string` in `server.cfg`).

---

## Konfiguration (`shared/config.lua`)

| Option | Bedeutung |
|--------|-----------|
| `OpenCommand` / `OpenKey` | Standard: `/invproto` und Taste **I** |
| `IdentifierType` | z. B. `license` — bestimmt den Schlüssel für `player:` / `bag:`-Container |
| `PlayerMaxWeight` | Max. Traglast Spieler |
| `Bag` | `enabledByDefault`, `label`, `maxWeight` — ob die Taschen-Spalte ohne Export standardmäßig offen ist |
| `TrunkMaxWeight` | Max. Gewicht Kofferraum |
| `Stashes` | `id → { label, maxWeight }` für Lager |
| `StarterItems` | Erste Anlage Spieler-Container: Liste `{ id, count }` |
| `StashSeedItems` | Beim **ersten** Anlegen eines Stash-Containers optionale Start-Stapel |
| `DevDefaultTrunkPlate` / `DevDefaultStashId` | Für Test-Commands ohne Fahrzeug/Marker |
| `DevForceBagPanel` / `DevForceTrunkPlate` / `DevForceStashId` | Globale UI-Erzwingung (nur Entwicklung) |

**Item-Definitionen:** normale Items in **`items/items.lua`** (`ItemsList`), GTA-Waffen-Spawns **`weapon_*`** in **`items/weapons.lua`** (`WeaponsList`). `shared/items.lua` führt beides zu **`Items.Catalog`** zusammen. Zum Aktualisieren der Waffenliste aus tgiann: `python tools/gen_weapons.py` (liest `../tgiann-inventory/items/weapons.lua`). Unbekannte IDs werden weder angezeigt noch transferiert.

---

## Integration für andere Resources (Exports)

```lua
-- Kontext für das **nächste** Öffnen setzen (wird beim Schließen zurückgesetzt)
exports['redriverv_inventory']:SetOpenContext({
    trunkPlate = 'M RR 2042',  -- optional, wird normalisiert
    stashId = 'depot_ls',      -- muss in Config.Stashes existieren
    bag = true,                -- Taschen-Spalte anzeigen
})

exports['redriverv_inventory']:OpenInventory()
-- exports['redriverv_inventory']:CloseInventory()
```

**Ablauf:** Beim Schließen des NUI meldet der Client `rr_inv:closed` — die **Sitzung** (welcher Kofferraum/Lager offen war) wird serverseitig gelöscht. Beim nächsten Öffnen ohne `SetOpenContext` erscheint nur das Spieler-Inventar (plus ggf. `Bag.enabledByDefault`).

---

## Benutzerhandbuch (Spieler)

1. **Inventar öffnen/schließen:** Standardtaste **I** oder Befehl **`/invproto`**. Schließen zusätzlich mit **ESC** oder **×** oben rechts.
2. **Suchen:** Suchfeld über der Liste filtert Namen und Subtext.
3. **Kategorien:** Pills unter der Suche filtern nach Item-Kategorie.
4. **Details:** Eintrag in der Hauptliste wählen — rechts erscheinen Name, Subtext, Anzahl, **Benutzen** / **Geben** / ggf. **Platzieren**.
5. **Kontextmenü:** Rechtsklick auf eine Zeile (Spieler, Tasche, Kofferraum, Lager).
6. **Zwischen Behältern bewegen:** Zeile **ziehen** und in einer anderen Liste **loslassen**. Bei mehr als einem Stück öffnet sich der **Mengen-Dialog** (Bestätigen, Abbrechen, **Alle**).
7. **Gewicht:** Wenn das Ziel voll ist, lehnt der Server den Transfer ab (Hinweis in **F8**-Konsole auf dem Client).

*Hinweis:* Ob **Tasche**, **Kofferraum** und **Lager** sichtbar sind, hängt vom Server-Skript ab (Export an einer Kofferraum-Interaktion, Lager-Marker, Job-System usw.).

---

## Test-Befehle (Client)

| Befehl | Wirkung |
|--------|---------|
| `/invproto` | Nur Spieler-Inventar (ggf. + Bag, wenn in Config aktiviert) |
| `/invproto_bag` | Zusätzlich Taschen-Spalte |
| `/invproto_trunk` | Zusätzlich Kofferraum mit `DevDefaultTrunkPlate` |
| `/invproto_warehouse` | Zusätzlich Lager mit `DevDefaultStashId` |
| `/invproto_full` | Tasche + Kofferraum |
| `/invproto_all` | Tasche + Kofferraum + Lager |

---

## Technik (Server / Client)

**Netz-Events (intern):**

- `rr_inv:requestOpen` — Client → Server, `extras`: `{ bag?, trunkPlate?, stashId? }`
- `rr_inv:openResult` — Server → Client, voller NUI-Payload
- `rr_inv:sync` — Server → Client nach Transfer / Item-Aktion, gleiche Payload-Struktur wie `open`
- `rr_inv:closed` — Client → Server, Sitzung löschen
- `rr_inv:transfer` — Client → Server, Body wie NUI: `itemId`, `quantity`, `from`, `to`
- `rr_inv:itemAction` — `action`, `itemId`, `scope`

**NUI-Callbacks:** `close`, `inventoryTransfer`, `itemAction`, `ready`

**Tabelle:** `rr_inv_containers` — Spalten `container_id`, `max_weight`, `items_json` (Array von `{ id, count }`).

**Client-Events (optional nutzen):** `rr_inv:client:itemUsed`, `rr_inv:client:itemGiveRequested`, `rr_inv:client:itemPlaceRequested`

---

## Browser-Vorschau (ohne FiveM)

`html/index.html?dev=1` — optionale Parameter `&bag=1`, `&trunk=1`, `&warehouse=1`. Daten stammen aus eingebetteten Demo-Payloads in `html/script.js` (keine Datenbank).

---

## Design-Prompt & CSS-Tokens

Für konsistente Erweiterungen (weitere NUI, KI-Briefings) gelten weiterhin der **Design-Prompt** und die **Token-Tabelle** aus der Vorversion — siehe unten kompakt.

### Design-Prompt (Kurzfassung)

Ernstes Red-River-Roleplay-UI: dunkles Glas, Akzent **#9b1c1c**, hohe Lesbarkeit, deutsche Kurztexte, keine verspielten Grid-Slot-Inventare, feste Shell-Höhe, Listen-Zeilen mit Icon, Name, Subtext, weißer Mengen-Badge.

### CSS-Variablen (`html/style.css`)

| Token | Wert |
|-------|------|
| `--rr-red` | `#9b1c1c` |
| `--rr-red-deep` | `#6b0f0f` |
| `--rr-text` / `--rr-white` | `#f2f2f2` / `#ffffff` |
| `--rr-radius` | `14px` |

Vollständige Tabelle und Komponenten-Hinweise: siehe `:root` und Kommentare in `style.css`.

---

## Payload-Struktur (NUI)

- **`characterName`**, **`weight`**, **`categories`**, **`items`** — Hauptinventar  
- Optional **`bag`**, **`trunk`** (`plate`, `weight`, …), **`warehouse`** (`id`, `label`, `weight`, …) — gleiche Listen-Struktur wie Hauptliste  

Details zu `placeable` und `scope` in `itemAction`/`inventoryTransfer` sind in `html/script.js` und den Server-Handlern in `server/main.lua` nachvollziehbar.

---

## Lizenz / Hinweis

Prototyp- und Produktionsgrundlage für **Red River Roleplay** — Anbindung an Frameworks (QBCore, ESX) kann über `IdentifierType` und die Client-Events erfolgen, ohne die NUI-Struktur zu ändern.
