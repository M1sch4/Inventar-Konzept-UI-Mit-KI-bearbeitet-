/**
 * Red River Inventory NUI
 *
 * FiveM: Öffnen/Sync mit Server-Payload; Transfers nur per NUI-Callback (Server
 * antwortet mit action "sync"). Browser: ?dev=1 und optional bag/trunk/warehouse.
 */

const IS_FIVEM_NUI = typeof GetParentResourceName === 'function';

function isLocalPreviewMode() {
  try {
    return new URLSearchParams(window.location.search).get('dev') === '1';
  } catch (_) {
    return false;
  }
}

const LOCAL_PREVIEW = !IS_FIVEM_NUI && isLocalPreviewMode();

function isLocalTrunkPreview() {
  try {
    return new URLSearchParams(window.location.search).get('trunk') === '1';
  } catch (_) {
    return false;
  }
}

function isLocalBagPreview() {
  try {
    return new URLSearchParams(window.location.search).get('bag') === '1';
  } catch (_) {
    return false;
  }
}

function isLocalWarehousePreview() {
  try {
    return new URLSearchParams(window.location.search).get('warehouse') === '1';
  } catch (_) {
    return false;
  }
}

/** Gleiche Struktur wie shared/inventory_mock.lua — nur für Browser-Vorschau */
const DEV_PREVIEW_PAYLOAD = {
  characterName: 'Max Mustermann',
  weight: { current: 12.4, max: 24.0 },
  categories: [
    { id: 'all', label: 'Alle' },
    { id: 'currency', label: 'Geld' },
    { id: 'consumable', label: 'Verbrauch' },
    { id: 'medical', label: 'Medizin' },
    { id: 'electronics', label: 'Elektronik' },
    { id: 'weapon', label: 'Waffen' },
    { id: 'props', label: 'Objekte' },
  ],
  items: [
    { id: 'money', name: 'Bargeld', count: 1250, category: 'currency', subtext: 'Bargeld' },
    { id: 'water', name: 'Wasser', count: 5, category: 'consumable', subtext: 'Still | 500ml' },
    { id: 'bread', name: 'Brot', count: 2, category: 'consumable', subtext: 'Frisch | Haltbar' },
    { id: 'bandage', name: 'Verband', count: 7, category: 'medical', subtext: 'Erste Hilfe' },
    { id: 'phone', name: 'Handy', count: 1, category: 'electronics', subtext: 'Smartphone | Verbunden' },
    { id: 'pistol', name: 'Pistole', count: 1, category: 'weapon', subtext: '9mm | Sicher' },
    { id: 'ammo', name: 'Munition', count: 24, category: 'weapon', subtext: '9mm Parabellum' },
    {
      id: 'duffel',
      name: 'Reisetasche',
      count: 1,
      category: 'props',
      subtext: 'Kann abgelegt werden',
      placeable: true,
    },
    {
      id: 'flowerpot',
      name: 'Blumentopf',
      count: 3,
      category: 'props',
      subtext: 'Deko',
      placeable: true,
    },
    {
      id: 'barrier',
      name: 'Absperrung',
      count: 2,
      category: 'props',
      subtext: 'Verkehr',
      placeable: true,
    },
  ],
};

const DEV_TRUNK_PREVIEW = {
  plate: 'M-RR 2042',
  weight: { current: 18.5, max: 50.0 },
  categories: [
    { id: 'all', label: 'Alle' },
    { id: 'tool', label: 'Werkzeug' },
    { id: 'misc', label: 'Sonstiges' },
  ],
  items: [
    { id: 'trunk_kit', name: 'Reparaturkit', count: 1, category: 'tool', subtext: 'Fahrzeug' },
    { id: 'trunk_rope', name: 'Seil', count: 2, category: 'misc', subtext: '10 m' },
    { id: 'trunk_tire', name: 'Ersatzreifen', count: 1, category: 'misc', subtext: 'Unbenutzt' },
    { id: 'trunk_jack', name: 'Wagenheber', count: 1, category: 'tool', subtext: 'Hydraulisch' },
    {
      id: 'trunk_cone',
      name: 'Leitkegel',
      count: 4,
      category: 'misc',
      subtext: 'Aufstellung',
      placeable: true,
    },
  ],
};

const DEV_BAG_PREVIEW = {
  id: 'slot_backpack_01',
  label: 'Rucksack',
  weight: { current: 4.2, max: 18.0 },
  categories: [
    { id: 'all', label: 'Alle' },
    { id: 'consumable', label: 'Verbrauch' },
    { id: 'misc', label: 'Sonstiges' },
  ],
  items: [
    { id: 'bag_snack', name: 'Energieriegel', count: 4, category: 'consumable', subtext: 'Im Beutel' },
    { id: 'bag_torch', name: 'Taschenlampe', count: 1, category: 'misc', subtext: 'LED' },
    { id: 'bag_keys', name: 'Schlüsselbund', count: 1, category: 'misc', subtext: 'Div.' },
  ],
};

const DEV_WAREHOUSE_PREVIEW = {
  id: 'stash_ls_docks_02',
  label: 'Frachtdepot LS',
  weight: { current: 42.0, max: 200.0 },
  categories: [
    { id: 'all', label: 'Alle' },
    { id: 'material', label: 'Material' },
    { id: 'parts', label: 'Teile' },
  ],
  items: [
    { id: 'wh_planks', name: 'Holzbretter', count: 24, category: 'material', subtext: 'Sperrholz' },
    { id: 'wh_nails', name: 'Nägel', count: 120, category: 'material', subtext: 'Kiste' },
    { id: 'wh_engine', name: 'Motorblock', count: 1, category: 'parts', subtext: 'Gebraucht' },
  ],
};

const RESOURCE_NAME = IS_FIVEM_NUI ? GetParentResourceName() : 'redriverv_inventory';

const app = document.getElementById('app');
const itemListEl = document.getElementById('item-list');
const categoryBarEl = document.getElementById('category-bar');
const searchInput = document.getElementById('search-input');
const metaWeight = document.getElementById('meta-weight');
const metaWeightBar = document.getElementById('meta-weight-bar');
const metaWeightBarTrack = document.getElementById('meta-weight-bar-track');
const shellTitle = document.getElementById('inv-title');
const headerSub = document.getElementById('header-sub');
const headerWarehouseLine = document.getElementById('header-warehouse-line');
const btnClose = document.getElementById('btn-close');
const detailEmpty = document.getElementById('detail-empty');
const detailContent = document.getElementById('detail-content');
const detailIcon = document.getElementById('detail-icon');
const detailName = document.getElementById('detail-name');
const detailSub = document.getElementById('detail-sub');
const detailCountValue = document.getElementById('detail-count-value');
const detailBtnPlace = document.getElementById('detail-btn-place');
const ctxMenuEl = document.getElementById('ctx-menu');
const listScrollEl = document.querySelector('#item-list')?.closest('.list-scroll');
const invShell = document.getElementById('inv-shell');
const shellBody = document.getElementById('shell-body');
const panelBag = document.getElementById('panel-bag');
const panelTrunk = document.getElementById('panel-trunk');
const panelWarehouse = document.getElementById('panel-warehouse');
const bagTitleEl = document.getElementById('bag-title');
const bagIdEl = document.getElementById('bag-id');
const bagWeightEl = document.getElementById('bag-weight');
const bagSearchInput = document.getElementById('bag-search-input');
const bagCategoryBarEl = document.getElementById('bag-category-bar');
const bagItemListEl = document.getElementById('bag-item-list');
const bagListScrollEl = document.getElementById('bag-list-scroll');
const trunkPlateEl = document.getElementById('trunk-plate');
const trunkWeightEl = document.getElementById('trunk-weight');
const trunkSearchInput = document.getElementById('trunk-search-input');
const trunkCategoryBarEl = document.getElementById('trunk-category-bar');
const trunkItemListEl = document.getElementById('trunk-item-list');
const trunkListScrollEl = document.getElementById('trunk-list-scroll');
const warehouseTitleEl = document.getElementById('warehouse-title');
const warehouseIdEl = document.getElementById('warehouse-id');
const warehouseWeightEl = document.getElementById('warehouse-weight');
const warehouseSearchInput = document.getElementById('warehouse-search-input');
const warehouseCategoryBarEl = document.getElementById('warehouse-category-bar');
const warehouseItemListEl = document.getElementById('warehouse-item-list');
const warehouseListScrollEl = document.getElementById('warehouse-list-scroll');
const transferModal = document.getElementById('transfer-modal');
const transferModalBackdrop = document.getElementById('transfer-modal-backdrop');
const transferModalTitle = document.getElementById('transfer-modal-title');
const transferModalSub = document.getElementById('transfer-modal-sub');
const transferQtyInput = document.getElementById('transfer-qty-input');
const transferBtnAll = document.getElementById('transfer-btn-all');
const transferBtnConfirm = document.getElementById('transfer-btn-confirm');
const transferBtnCancel = document.getElementById('transfer-btn-cancel');

/** @type {{ items: any[], categories: any[], selectedId: string|null, activeCategory: string, contextMenuItemId: string|null }} */
const state = {
  items: [],
  categories: [],
  selectedId: null,
  activeCategory: 'all',
  contextMenuItemId: null,
  /** @type {'player'|'trunk'|'bag'|'warehouse'} */
  contextMenuScope: 'player',
};

/** Kofferraum-Liste (kein Detail-Panel) */
const trunkState = {
  items: [],
  categories: [],
  selectedId: null,
  activeCategory: 'all',
};

/** Tasche / Rucksack-Inhalt */
const bagState = {
  items: [],
  categories: [],
  selectedId: null,
  activeCategory: 'all',
};

/** Gemeinschaftslager / Stash */
const warehouseState = {
  items: [],
  categories: [],
  selectedId: null,
  activeCategory: 'all',
};

/** UI-Gewicht (Prototyp); echtes Gewicht kommt später vom Server */
let playerWeightCached = { current: 0, max: 24 };
let trunkWeightCached = { current: 0, max: 50 };
let bagWeightCached = { current: 0, max: 18 };
let warehouseWeightCached = { current: 0, max: 200 };

/** @type {'player'|'trunk'|'bag'|'warehouse'|null} */
let dragSourceZone = null;

/** @type {{ itemId: string, from: string, to: string, max: number, itemName: string }|null} */
let transferDraft = null;

const MOCK_KG_PER_UNIT = 0.35;

/** Muss zu Config.MoneyItemId (Server) passen */
const PLAYER_MONEY_ITEM_ID = 'money';

/** Spieler-Hauptliste: Bargeld immer erste sichtbare Zeile */
function sortPlayerInventoryMoneyFirst(items) {
  const head = [];
  const tail = [];
  for (const it of items) {
    if (it.id === PLAYER_MONEY_ITEM_ID) head.push(it);
    else tail.push(it);
  }
  return head.concat(tail);
}

/** Emoji-Platzhalter pro item.id — später durch Bild-URLs aus qbox ersetzen */
const ICON_MAP = {
  money: '💵',
  water: '💧',
  bread: '🍞',
  bandage: '🩹',
  phone: '📱',
  pistol: '🔫',
  ammo: '📦',
  trunk_kit: '🔧',
  trunk_rope: '🪢',
  trunk_tire: '⭕',
  trunk_jack: '🔩',
  duffel: '🧳',
  flowerpot: '🪴',
  barrier: '🚧',
  trunk_cone: '⚠️',
  bag_snack: '🍫',
  bag_torch: '🔦',
  bag_keys: '🔑',
  wh_planks: '🪵',
  wh_nails: '📎',
  wh_engine: '⚙️',
};

function iconForItem(item) {
  return ICON_MAP[item.id] || '📋';
}

function postNui(eventName, data) {
  if (LOCAL_PREVIEW) {
    console.info('[redriverv_inventory] NUI (lokal):', eventName, data ?? {});
    return Promise.resolve();
  }
  return fetch(`https://${RESOURCE_NAME}/${eventName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(data ?? {}),
  }).catch(() => {});
}

function showApp(show) {
  if (show) {
    app.classList.remove('hidden');
    app.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      app.classList.add('open');
    });
  } else {
    hideContextMenu();
    closeTransferModal();
    app.classList.remove('open');
    app.setAttribute('aria-hidden', 'true');
    const onEnd = (e) => {
      if (e.propertyName !== 'opacity' && e.propertyName !== 'transform') return;
      app.removeEventListener('transitionend', onEnd);
      if (!app.classList.contains('open')) {
        app.classList.add('hidden');
      }
    };
    app.addEventListener('transitionend', onEnd);
    setTimeout(() => {
      if (!app.classList.contains('open')) app.classList.add('hidden');
    }, 400);
  }
}

function formatWeight(w) {
  if (!w || typeof w.current !== 'number' || typeof w.max !== 'number') return '— / — kg';
  return `${w.current.toFixed(1)} / ${w.max.toFixed(1)} kg`;
}

function isCrossInventoryDragEnabled() {
  const trunkOpen = panelTrunk && !panelTrunk.hasAttribute('hidden');
  const bagOpen = panelBag && !panelBag.hasAttribute('hidden');
  const whOpen = panelWarehouse && !panelWarehouse.hasAttribute('hidden');
  return trunkOpen || bagOpen || whOpen;
}

/** @param {'player'|'trunk'|'bag'|'warehouse'} zone */
function getZoneItems(zone) {
  if (zone === 'player') return state.items;
  if (zone === 'trunk') return trunkState.items;
  if (zone === 'bag') return bagState.items;
  if (zone === 'warehouse') return warehouseState.items;
  return null;
}

function syncShellLayout() {
  if (!invShell || !shellBody) return;
  const hasTrunk = !!(panelTrunk && !panelTrunk.hasAttribute('hidden'));
  const hasBag = !!(panelBag && !panelBag.hasAttribute('hidden'));
  const hasWarehouse = !!(panelWarehouse && !panelWarehouse.hasAttribute('hidden'));
  const n = (hasBag ? 1 : 0) + (hasTrunk ? 1 : 0) + (hasWarehouse ? 1 : 0);
  invShell.classList.remove('storage-count-0', 'storage-count-1', 'storage-count-2', 'storage-count-3');
  shellBody.classList.remove('storage-count-0', 'storage-count-1', 'storage-count-2', 'storage-count-3');
  invShell.classList.add(`storage-count-${n}`);
  shellBody.classList.add(`storage-count-${n}`);
}

function zoneShortLabel(z) {
  if (z === 'trunk') return 'Kofferraum';
  if (z === 'bag') return 'Tasche';
  if (z === 'warehouse') return 'Lager';
  return 'Inventar';
}

function clampWeight(w) {
  if (!w || typeof w.current !== 'number' || typeof w.max !== 'number') return;
  w.current = Math.max(0, Math.min(w.max, w.current));
}

function updatePlayerWeightBar() {
  if (!metaWeightBar || !metaWeightBarTrack) return;
  const w = playerWeightCached;
  if (!w || typeof w.current !== 'number' || typeof w.max !== 'number' || w.max <= 0) {
    metaWeightBar.style.width = '0%';
    metaWeightBar.style.backgroundColor = 'hsl(120, 55%, 38%)';
    metaWeightBarTrack.setAttribute('aria-valuenow', '0');
    return;
  }
  const t = Math.min(1, Math.max(0, w.current / w.max));
  metaWeightBar.style.width = `${t * 100}%`;
  const hue = 120 * (1 - t);
  metaWeightBar.style.backgroundColor = `hsl(${hue}, 72%, 42%)`;
  metaWeightBarTrack.setAttribute('aria-valuenow', String(Math.round(t * 100)));
}

function updateHeaderWeights() {
  if (metaWeight) metaWeight.textContent = formatWeight(playerWeightCached);
  updatePlayerWeightBar();
  if (trunkWeightEl) trunkWeightEl.textContent = formatWeight(trunkWeightCached);
  if (bagWeightEl) bagWeightEl.textContent = formatWeight(bagWeightCached);
  if (warehouseWeightEl) warehouseWeightEl.textContent = formatWeight(warehouseWeightCached);
}

function setHeaderWarehouseLine(text) {
  if (!headerWarehouseLine) return;
  if (text) {
    headerWarehouseLine.textContent = text;
    headerWarehouseLine.classList.remove('hidden');
  } else {
    headerWarehouseLine.textContent = '';
    headerWarehouseLine.classList.add('hidden');
  }
}

function clearDropZoneHighlights() {
  listScrollEl?.classList.remove('drop-zone--active');
  trunkListScrollEl?.classList.remove('drop-zone--active');
  bagListScrollEl?.classList.remove('drop-zone--active');
  warehouseListScrollEl?.classList.remove('drop-zone--active');
}

/** @param {'player'|'trunk'|'bag'|'warehouse'} from @param {'player'|'trunk'|'bag'|'warehouse'} to */
function transferWeightDelta(from, to, w) {
  const zones = ['player', 'trunk', 'bag', 'warehouse'];
  if (!zones.includes(from) || !zones.includes(to) || from === to) return;
  const map = {
    player: playerWeightCached,
    trunk: trunkWeightCached,
    bag: bagWeightCached,
    warehouse: warehouseWeightCached,
  };
  map[from].current -= w;
  map[to].current += w;
}

function isTransferModalOpen() {
  return transferModal && !transferModal.classList.contains('hidden');
}

function closeTransferModal() {
  transferDraft = null;
  if (transferModal) {
    transferModal.classList.add('hidden');
    transferModal.setAttribute('aria-hidden', 'true');
  }
}

function openTransferModal(item, from, to) {
  transferDraft = {
    itemId: item.id,
    from,
    to,
    max: item.count,
    itemName: item.name,
  };
  if (transferModalTitle) transferModalTitle.textContent = `${item.name}`;
  if (transferModalSub) {
    transferModalSub.textContent = `${zoneShortLabel(from)} → ${zoneShortLabel(to)} · maximal ${item.count} Stück.`;
  }
  if (transferQtyInput) {
    transferQtyInput.min = '1';
    transferQtyInput.max = String(item.count);
    transferQtyInput.value = '1';
  }
  if (transferModal) {
    transferModal.classList.remove('hidden');
    transferModal.setAttribute('aria-hidden', 'false');
  }
  requestAnimationFrame(() => transferQtyInput?.focus());
}

function confirmTransferModal() {
  if (!transferDraft || !transferQtyInput) return;
  let n = parseInt(transferQtyInput.value, 10);
  if (Number.isNaN(n)) n = 1;
  n = Math.min(transferDraft.max, Math.max(1, n));
  const { itemId, from, to } = transferDraft;
  closeTransferModal();
  executeTransferQty(itemId, from, to, n);
}

/** Nach Drop: bei Stapel >1 Dialog, sonst sofort */
function requestTransfer(itemId, from, to) {
  if (from === to || !isCrossInventoryDragEnabled()) return;
  const arr = getZoneItems(from);
  if (!arr) return;
  const item = arr.find((i) => i.id === itemId);
  if (!item) return;
  if (item.count > 1) {
    openTransferModal(item, from, to);
  } else {
    executeTransferQty(itemId, from, to, 1);
  }
}

/** Nur Browser-Vorschau: lokale Mutation + Gewicht */
function executeTransferQtyLocal(itemId, from, to, qty) {
  if (from === to) return;
  const fromArr = getZoneItems(from);
  const toArr = getZoneItems(to);
  if (!fromArr || !toArr) return;
  const idx = fromArr.findIndex((i) => i.id === itemId);
  if (idx === -1) return;
  const src = fromArr[idx];
  const n = Math.max(1, Math.min(qty, src.count));

  const destIdx = toArr.findIndex((i) => i.id === itemId);
  if (destIdx >= 0) {
    toArr[destIdx].count += n;
  } else {
    toArr.push({ ...src, count: n });
  }

  if (src.count <= n) {
    fromArr.splice(idx, 1);
  } else {
    src.count -= n;
  }

  const w = n * MOCK_KG_PER_UNIT;
  transferWeightDelta(from, to, w);

  clampWeight(playerWeightCached);
  clampWeight(trunkWeightCached);
  clampWeight(bagWeightCached);
  clampWeight(warehouseWeightCached);

  updateHeaderWeights();

  renderList();
  renderTrunkList();
  renderBagList();
  renderWarehouseList();
}

/** FiveM: nur NUI → Server; Zustand kommt per `sync` zurück */
function executeTransferQty(itemId, from, to, qty) {
  if (from === to) return;
  const fromArr = getZoneItems(from);
  const toArr = getZoneItems(to);
  if (!fromArr || !toArr) return;
  const idx = fromArr.findIndex((i) => i.id === itemId);
  if (idx === -1) return;
  const src = fromArr[idx];
  const n = Math.max(1, Math.min(qty, src.count));

  if (LOCAL_PREVIEW) {
    executeTransferQtyLocal(itemId, from, to, qty);
    return;
  }
  postNui('inventoryTransfer', { itemId, quantity: n, from, to });
}

function bindDragToRow(li, item, from) {
  const canDrag = () => isCrossInventoryDragEnabled();
  li.setAttribute('draggable', canDrag() ? 'true' : 'false');

  li.addEventListener('dragstart', (e) => {
    if (!isCrossInventoryDragEnabled()) {
      e.preventDefault();
      return;
    }
    dragSourceZone = from;
    e.dataTransfer.setData('application/json', JSON.stringify({ itemId: item.id, from }));
    e.dataTransfer.effectAllowed = 'move';
    li.classList.add('is-dragging');
  });

  li.addEventListener('dragend', () => {
    li.classList.remove('is-dragging');
    dragSourceZone = null;
    clearDropZoneHighlights();
  });
}

function setupDropZones() {
  const zones = [
    { el: listScrollEl, zone: 'player' },
    { el: trunkListScrollEl, zone: 'trunk' },
    { el: bagListScrollEl, zone: 'bag' },
    { el: warehouseListScrollEl, zone: 'warehouse' },
  ].filter((z) => z.el);

  if (zones.length === 0) return;

  const onOver = (e, zone, el) => {
    if (dragSourceZone === null) return;
    if (dragSourceZone === zone) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    clearDropZoneHighlights();
    el.classList.add('drop-zone--active');
  };

  const onDrop = (e, to) => {
    e.preventDefault();
    clearDropZoneHighlights();
    let data;
    try {
      data = JSON.parse(e.dataTransfer.getData('application/json') || '{}');
    } catch {
      return;
    }
    const from = data.from;
    const itemId = data.itemId;
    if (!itemId || !['player', 'trunk', 'bag', 'warehouse'].includes(from)) return;
    if (from === to) return;
    requestTransfer(itemId, from, to);
  };

  zones.forEach(({ el, zone }) => {
    el.addEventListener('dragover', (e) => onOver(e, zone, el));
    el.addEventListener('drop', (e) => onDrop(e, zone));
  });
}

function filteredItems() {
  const q = (searchInput.value || '').trim().toLowerCase();
  const filtered = state.items.filter((item) => {
    const catOk =
      state.activeCategory === 'all' || item.category === state.activeCategory;
    const text = `${item.name} ${item.subtext || ''}`.toLowerCase();
    const searchOk = !q || text.includes(q);
    return catOk && searchOk;
  });
  return sortPlayerInventoryMoneyFirst(filtered);
}

function renderCategories() {
  categoryBarEl.innerHTML = '';
  state.categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-pill' + (cat.id === state.activeCategory ? ' active' : '');
    btn.textContent = cat.label;
    btn.dataset.cat = cat.id;
    btn.addEventListener('click', () => {
      state.activeCategory = cat.id;
      state.selectedId = null;
      renderCategories();
      renderList();
      clearDetail();
    });
    categoryBarEl.appendChild(btn);
  });
}

function buildContextMenuItems(item) {
  if (!ctxMenuEl) return;
  ctxMenuEl.innerHTML = '';
  const entries = [
    { action: 'use', label: 'Benutzen' },
    { action: 'give', label: 'Geben' },
  ];
  if (item.placeable) {
    entries.push({ action: 'place', label: 'Platzieren' });
  }
  entries.forEach(({ action, label }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ctx-menu-item';
    btn.setAttribute('role', 'menuitem');
    btn.dataset.action = action;
    btn.textContent = label;
    ctxMenuEl.appendChild(btn);
  });
}

function hideContextMenu() {
  state.contextMenuItemId = null;
  state.contextMenuScope = 'player';
  if (!ctxMenuEl) return;
  ctxMenuEl.innerHTML = '';
  ctxMenuEl.classList.add('hidden');
  ctxMenuEl.setAttribute('aria-hidden', 'true');
}

/**
 * @param {number} clientX
 * @param {number} clientY
 * @param {object} item
 * @param {'player'|'trunk'|'bag'|'warehouse'} scope
 */
function showContextMenu(clientX, clientY, item, scope = 'player') {
  if (!ctxMenuEl) return;
  buildContextMenuItems(item);
  state.contextMenuItemId = item.id;
  state.contextMenuScope = scope;
  ctxMenuEl.classList.remove('hidden');
  ctxMenuEl.setAttribute('aria-hidden', 'false');
  ctxMenuEl.style.visibility = 'hidden';
  ctxMenuEl.style.left = '0px';
  ctxMenuEl.style.top = '0px';

  const pad = 10;
  const mw = ctxMenuEl.offsetWidth || 180;
  const mh = ctxMenuEl.offsetHeight || 80;
  let left = clientX;
  let top = clientY;
  if (left + mw > window.innerWidth - pad) left = window.innerWidth - mw - pad;
  if (top + mh > window.innerHeight - pad) top = window.innerHeight - mh - pad;
  if (left < pad) left = pad;
  if (top < pad) top = pad;
  ctxMenuEl.style.left = `${left}px`;
  ctxMenuEl.style.top = `${top}px`;
  ctxMenuEl.style.visibility = '';
}

function clearDetail() {
  hideContextMenu();
  state.selectedId = null;
  detailEmpty.classList.remove('hidden');
  detailContent.classList.add('hidden');
  if (detailBtnPlace) detailBtnPlace.setAttribute('hidden', '');
  document.querySelectorAll('#item-list .item-row').forEach((el) => el.classList.remove('selected'));
}

function setTrunkPanelVisible(visible) {
  if (!panelTrunk) return;
  if (visible) {
    panelTrunk.removeAttribute('hidden');
    panelTrunk.setAttribute('aria-hidden', 'false');
  } else {
    panelTrunk.setAttribute('hidden', '');
    panelTrunk.setAttribute('aria-hidden', 'true');
    trunkState.items = [];
    trunkState.categories = [];
    trunkState.selectedId = null;
    trunkState.activeCategory = 'all';
    if (trunkSearchInput) trunkSearchInput.value = '';
    if (trunkItemListEl) trunkItemListEl.innerHTML = '';
    if (trunkCategoryBarEl) trunkCategoryBarEl.innerHTML = '';
  }
  syncShellLayout();
}

function setBagPanelVisible(visible) {
  if (!panelBag) return;
  if (visible) {
    panelBag.removeAttribute('hidden');
    panelBag.setAttribute('aria-hidden', 'false');
  } else {
    panelBag.setAttribute('hidden', '');
    panelBag.setAttribute('aria-hidden', 'true');
    bagState.items = [];
    bagState.categories = [];
    bagState.selectedId = null;
    bagState.activeCategory = 'all';
    if (bagSearchInput) bagSearchInput.value = '';
    if (bagItemListEl) bagItemListEl.innerHTML = '';
    if (bagCategoryBarEl) bagCategoryBarEl.innerHTML = '';
  }
  syncShellLayout();
}

function setWarehousePanelVisible(visible) {
  if (!panelWarehouse) return;
  if (visible) {
    panelWarehouse.removeAttribute('hidden');
    panelWarehouse.setAttribute('aria-hidden', 'false');
  } else {
    panelWarehouse.setAttribute('hidden', '');
    panelWarehouse.setAttribute('aria-hidden', 'true');
    warehouseState.items = [];
    warehouseState.categories = [];
    warehouseState.selectedId = null;
    warehouseState.activeCategory = 'all';
    if (warehouseSearchInput) warehouseSearchInput.value = '';
    if (warehouseItemListEl) warehouseItemListEl.innerHTML = '';
    if (warehouseCategoryBarEl) warehouseCategoryBarEl.innerHTML = '';
    setHeaderWarehouseLine('');
  }
  syncShellLayout();
}

function filteredTrunkItems() {
  if (!trunkSearchInput) return [];
  const q = (trunkSearchInput.value || '').trim().toLowerCase();
  return trunkState.items.filter((item) => {
    const catOk =
      trunkState.activeCategory === 'all' || item.category === trunkState.activeCategory;
    const text = `${item.name} ${item.subtext || ''}`.toLowerCase();
    const searchOk = !q || text.includes(q);
    return catOk && searchOk;
  });
}

function renderTrunkCategories() {
  if (!trunkCategoryBarEl) return;
  trunkCategoryBarEl.innerHTML = '';
  trunkState.categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-pill' + (cat.id === trunkState.activeCategory ? ' active' : '');
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      trunkState.activeCategory = cat.id;
      trunkState.selectedId = null;
      renderTrunkCategories();
      renderTrunkList();
    });
    trunkCategoryBarEl.appendChild(btn);
  });
}

function selectTrunkItem(item) {
  hideContextMenu();
  state.selectedId = null;
  bagState.selectedId = null;
  warehouseState.selectedId = null;
  document.querySelectorAll('#bag-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  document.querySelectorAll('#warehouse-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  clearDetail();
  trunkState.selectedId = item.id;
  document.querySelectorAll('#trunk-item-list .item-row').forEach((el) => {
    el.classList.toggle('selected', el.dataset.itemId === item.id);
  });
}

function selectBagItem(item) {
  hideContextMenu();
  state.selectedId = null;
  trunkState.selectedId = null;
  warehouseState.selectedId = null;
  document.querySelectorAll('#trunk-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  document.querySelectorAll('#warehouse-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  clearDetail();
  bagState.selectedId = item.id;
  document.querySelectorAll('#bag-item-list .item-row').forEach((el) => {
    el.classList.toggle('selected', el.dataset.itemId === item.id);
  });
}

function selectWarehouseItem(item) {
  hideContextMenu();
  state.selectedId = null;
  trunkState.selectedId = null;
  bagState.selectedId = null;
  document.querySelectorAll('#trunk-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  document.querySelectorAll('#bag-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  clearDetail();
  warehouseState.selectedId = item.id;
  document.querySelectorAll('#warehouse-item-list .item-row').forEach((el) => {
    el.classList.toggle('selected', el.dataset.itemId === item.id);
  });
}

function renderTrunkList() {
  hideContextMenu();
  if (!trunkItemListEl) return;
  const items = filteredTrunkItems();
  trunkItemListEl.innerHTML = '';
  if (items.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-list-msg';
    li.textContent = 'Kofferraum leer oder keine Treffer.';
    trunkItemListEl.appendChild(li);
    return;
  }
  items.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'item-row item-row--trunk';
    li.dataset.itemId = item.id;
    if (trunkState.selectedId === item.id) li.classList.add('selected');

    const icon = document.createElement('div');
    icon.className = 'item-icon';
    icon.textContent = iconForItem(item);
    icon.setAttribute('aria-hidden', 'true');

    const info = document.createElement('div');
    info.className = 'item-info';
    const name = document.createElement('p');
    name.className = 'item-name';
    name.textContent = item.name;
    const sub = document.createElement('p');
    sub.className = 'item-sub';
    sub.textContent = item.subtext || '\u00a0';
    info.appendChild(name);
    info.appendChild(sub);

    const qty = document.createElement('span');
    qty.className = 'item-qty';
    qty.textContent = `×${item.count}`;

    li.appendChild(icon);
    li.appendChild(info);
    li.appendChild(qty);

    li.addEventListener('click', () => selectTrunkItem(item));
    li.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      selectTrunkItem(item);
      showContextMenu(e.clientX, e.clientY, item, 'trunk');
    });
    bindDragToRow(li, item, 'trunk');
    trunkItemListEl.appendChild(li);
  });

  if (trunkState.selectedId) {
    const stillInFilter = items.find((i) => i.id === trunkState.selectedId);
    if (!stillInFilter) trunkState.selectedId = null;
  }
}

function filteredBagItems() {
  if (!bagSearchInput) return [];
  const q = (bagSearchInput.value || '').trim().toLowerCase();
  return bagState.items.filter((item) => {
    const catOk = bagState.activeCategory === 'all' || item.category === bagState.activeCategory;
    const text = `${item.name} ${item.subtext || ''}`.toLowerCase();
    const searchOk = !q || text.includes(q);
    return catOk && searchOk;
  });
}

function renderBagCategories() {
  if (!bagCategoryBarEl) return;
  bagCategoryBarEl.innerHTML = '';
  bagState.categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-pill' + (cat.id === bagState.activeCategory ? ' active' : '');
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      bagState.activeCategory = cat.id;
      bagState.selectedId = null;
      renderBagCategories();
      renderBagList();
    });
    bagCategoryBarEl.appendChild(btn);
  });
}

function renderBagList() {
  hideContextMenu();
  if (!bagItemListEl) return;
  const items = filteredBagItems();
  bagItemListEl.innerHTML = '';
  if (items.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-list-msg';
    li.textContent = 'Tasche leer oder keine Treffer.';
    bagItemListEl.appendChild(li);
    return;
  }
  items.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'item-row item-row--bag';
    li.dataset.itemId = item.id;
    if (bagState.selectedId === item.id) li.classList.add('selected');

    const icon = document.createElement('div');
    icon.className = 'item-icon';
    icon.textContent = iconForItem(item);
    icon.setAttribute('aria-hidden', 'true');

    const info = document.createElement('div');
    info.className = 'item-info';
    const name = document.createElement('p');
    name.className = 'item-name';
    name.textContent = item.name;
    const sub = document.createElement('p');
    sub.className = 'item-sub';
    sub.textContent = item.subtext || '\u00a0';
    info.appendChild(name);
    info.appendChild(sub);

    const qty = document.createElement('span');
    qty.className = 'item-qty';
    qty.textContent = `×${item.count}`;

    li.appendChild(icon);
    li.appendChild(info);
    li.appendChild(qty);

    li.addEventListener('click', () => selectBagItem(item));
    li.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      selectBagItem(item);
      showContextMenu(e.clientX, e.clientY, item, 'bag');
    });
    bindDragToRow(li, item, 'bag');
    bagItemListEl.appendChild(li);
  });

  if (bagState.selectedId) {
    const stillInFilter = items.find((i) => i.id === bagState.selectedId);
    if (!stillInFilter) bagState.selectedId = null;
  }
}

function applyBagPayload(bag) {
  if (!bag || !Array.isArray(bag.items)) {
    setBagPanelVisible(false);
    return;
  }
  setBagPanelVisible(true);
  bagState.items = bag.items;
  bagState.categories = Array.isArray(bag.categories)
    ? bag.categories
    : [{ id: 'all', label: 'Alle' }];
  bagState.activeCategory = 'all';
  bagState.selectedId = null;
  if (bagTitleEl) bagTitleEl.textContent = bag.label || 'Tasche';
  if (bagIdEl) bagIdEl.textContent = bag.id || '—';
  if (bag.weight && typeof bag.weight.current === 'number') {
    bagWeightCached = { current: bag.weight.current, max: bag.weight.max };
  }
  if (bagSearchInput) bagSearchInput.value = '';
  updateHeaderWeights();
  renderBagCategories();
  renderBagList();
}

function filteredWarehouseItems() {
  if (!warehouseSearchInput) return [];
  const q = (warehouseSearchInput.value || '').trim().toLowerCase();
  return warehouseState.items.filter((item) => {
    const catOk =
      warehouseState.activeCategory === 'all' || item.category === warehouseState.activeCategory;
    const text = `${item.name} ${item.subtext || ''}`.toLowerCase();
    const searchOk = !q || text.includes(q);
    return catOk && searchOk;
  });
}

function renderWarehouseCategories() {
  if (!warehouseCategoryBarEl) return;
  warehouseCategoryBarEl.innerHTML = '';
  warehouseState.categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-pill' + (cat.id === warehouseState.activeCategory ? ' active' : '');
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      warehouseState.activeCategory = cat.id;
      warehouseState.selectedId = null;
      renderWarehouseCategories();
      renderWarehouseList();
    });
    warehouseCategoryBarEl.appendChild(btn);
  });
}

function renderWarehouseList() {
  hideContextMenu();
  if (!warehouseItemListEl) return;
  const items = filteredWarehouseItems();
  warehouseItemListEl.innerHTML = '';
  if (items.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-list-msg';
    li.textContent = 'Lager leer oder keine Treffer.';
    warehouseItemListEl.appendChild(li);
    return;
  }
  items.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'item-row item-row--warehouse';
    li.dataset.itemId = item.id;
    if (warehouseState.selectedId === item.id) li.classList.add('selected');

    const icon = document.createElement('div');
    icon.className = 'item-icon';
    icon.textContent = iconForItem(item);
    icon.setAttribute('aria-hidden', 'true');

    const info = document.createElement('div');
    info.className = 'item-info';
    const name = document.createElement('p');
    name.className = 'item-name';
    name.textContent = item.name;
    const sub = document.createElement('p');
    sub.className = 'item-sub';
    sub.textContent = item.subtext || '\u00a0';
    info.appendChild(name);
    info.appendChild(sub);

    const qty = document.createElement('span');
    qty.className = 'item-qty';
    qty.textContent = `×${item.count}`;

    li.appendChild(icon);
    li.appendChild(info);
    li.appendChild(qty);

    li.addEventListener('click', () => selectWarehouseItem(item));
    li.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      selectWarehouseItem(item);
      showContextMenu(e.clientX, e.clientY, item, 'warehouse');
    });
    bindDragToRow(li, item, 'warehouse');
    warehouseItemListEl.appendChild(li);
  });

  if (warehouseState.selectedId) {
    const stillInFilter = items.find((i) => i.id === warehouseState.selectedId);
    if (!stillInFilter) warehouseState.selectedId = null;
  }
}

function applyWarehousePayload(warehouse) {
  if (!warehouse || !Array.isArray(warehouse.items)) {
    setWarehousePanelVisible(false);
    return;
  }
  setWarehousePanelVisible(true);
  warehouseState.items = warehouse.items;
  warehouseState.categories = Array.isArray(warehouse.categories)
    ? warehouse.categories
    : [{ id: 'all', label: 'Alle' }];
  warehouseState.activeCategory = 'all';
  warehouseState.selectedId = null;
  const label = warehouse.label || warehouse.name || 'Lager';
  if (warehouseTitleEl) warehouseTitleEl.textContent = label;
  if (warehouseIdEl) warehouseIdEl.textContent = warehouse.id || '—';
  setHeaderWarehouseLine(`Lager · ${label}`);
  if (warehouse.weight && typeof warehouse.weight.current === 'number') {
    warehouseWeightCached = { current: warehouse.weight.current, max: warehouse.weight.max };
  }
  if (warehouseSearchInput) warehouseSearchInput.value = '';
  updateHeaderWeights();
  renderWarehouseCategories();
  renderWarehouseList();
}

function applyTrunkPayload(trunk) {
  if (!trunk || !Array.isArray(trunk.items)) {
    setTrunkPanelVisible(false);
    return;
  }
  setTrunkPanelVisible(true);
  trunkState.items = trunk.items;
  trunkState.categories = Array.isArray(trunk.categories)
    ? trunk.categories
    : [{ id: 'all', label: 'Alle' }];
  trunkState.activeCategory = 'all';
  trunkState.selectedId = null;
  if (trunkPlateEl) trunkPlateEl.textContent = trunk.plate || '—';
  if (trunk.weight && typeof trunk.weight.current === 'number') {
    trunkWeightCached = { current: trunk.weight.current, max: trunk.weight.max };
  }
  if (trunkSearchInput) trunkSearchInput.value = '';
  updateHeaderWeights();
  renderTrunkCategories();
  renderTrunkList();
}

function selectItem(item) {
  hideContextMenu();
  trunkState.selectedId = null;
  bagState.selectedId = null;
  warehouseState.selectedId = null;
  document.querySelectorAll('#trunk-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  document.querySelectorAll('#bag-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  document.querySelectorAll('#warehouse-item-list .item-row').forEach((el) => el.classList.remove('selected'));
  state.selectedId = item.id;
  document.querySelectorAll('#item-list .item-row').forEach((el) => {
    el.classList.toggle('selected', el.dataset.itemId === item.id);
  });
  detailEmpty.classList.add('hidden');
  detailContent.classList.remove('hidden');
  detailIcon.textContent = iconForItem(item);
  detailName.textContent = item.name;
  detailSub.textContent = item.subtext || '—';
  if (detailCountValue) detailCountValue.textContent = String(item.count);
  if (detailBtnPlace) {
    if (item.placeable) detailBtnPlace.removeAttribute('hidden');
    else detailBtnPlace.setAttribute('hidden', '');
  }
}

function renderList() {
  hideContextMenu();
  const items = filteredItems();
  itemListEl.innerHTML = '';
  if (items.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-list-msg';
    li.textContent = 'Keine Einträge für diese Filter.';
    itemListEl.appendChild(li);
    return;
  }
  items.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'item-row item-row--player';
    if (item.id === PLAYER_MONEY_ITEM_ID) li.classList.add('item-row--money');
    li.dataset.itemId = item.id;
    if (state.selectedId === item.id) li.classList.add('selected');

    const icon = document.createElement('div');
    icon.className = 'item-icon';
    icon.textContent = iconForItem(item);
    icon.setAttribute('aria-hidden', 'true');

    const info = document.createElement('div');
    info.className = 'item-info';
    const name = document.createElement('p');
    name.className = 'item-name';
    name.textContent = item.name;
    const sub = document.createElement('p');
    sub.className = 'item-sub';
    sub.textContent = item.subtext || '\u00a0';
    info.appendChild(name);
    info.appendChild(sub);

    const qty = document.createElement('span');
    qty.className = 'item-qty';
    qty.textContent = `×${item.count}`;

    li.appendChild(icon);
    li.appendChild(info);
    li.appendChild(qty);

    li.addEventListener('click', () => selectItem(item));
    li.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      selectItem(item);
      showContextMenu(e.clientX, e.clientY, item, 'player');
    });
    bindDragToRow(li, item, 'player');
    itemListEl.appendChild(li);
  });

  if (state.selectedId) {
    const still = items.find((i) => i.id === state.selectedId);
    if (still) selectItem(still);
    else clearDetail();
  }
}

function applyPayload(data) {
  const displayName = data.characterName || data.title || 'Inventar';
  if (shellTitle) shellTitle.textContent = displayName;
  if (data.weight && typeof data.weight.current === 'number') {
    playerWeightCached = { current: data.weight.current, max: data.weight.max };
  }
  if (headerSub) headerSub.textContent = 'Red River Roleplay';

  state.items = Array.isArray(data.items) ? data.items : [];
  state.categories = Array.isArray(data.categories) ? data.categories : [{ id: 'all', label: 'Alle' }];
  state.activeCategory = 'all';
  state.selectedId = null;
  searchInput.value = '';

  if (data.bag && typeof data.bag === 'object') {
    applyBagPayload(data.bag);
  } else {
    setBagPanelVisible(false);
  }

  if (data.trunk && typeof data.trunk === 'object') {
    applyTrunkPayload(data.trunk);
  } else {
    setTrunkPanelVisible(false);
  }

  if (data.warehouse && typeof data.warehouse === 'object') {
    applyWarehousePayload(data.warehouse);
  } else {
    setWarehousePanelVisible(false);
  }

  renderCategories();
  renderList();
  clearDetail();

  updateHeaderWeights();
}

window.addEventListener('message', (event) => {
  const msg = event.data;
  if (!msg || !msg.action) return;
  if (msg.action === 'open') {
    applyPayload(msg.data || {});
    showApp(true);
    searchInput.focus();
  } else if (msg.action === 'sync') {
    applyPayload(msg.data || {});
  } else if (msg.action === 'close') {
    showApp(false);
  }
});

btnClose.addEventListener('click', () => postNui('close', {}));

document.addEventListener(
  'click',
  (e) => {
    if (!ctxMenuEl || ctxMenuEl.classList.contains('hidden')) return;
    if (ctxMenuEl.contains(e.target)) return;
    hideContextMenu();
  },
  true
);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !app.classList.contains('hidden')) {
    if (isTransferModalOpen()) {
      e.preventDefault();
      closeTransferModal();
      return;
    }
    if (ctxMenuEl && !ctxMenuEl.classList.contains('hidden')) {
      e.preventDefault();
      hideContextMenu();
      return;
    }
    e.preventDefault();
    postNui('close', {});
  }
  if (e.key === 'Enter' && isTransferModalOpen() && document.activeElement === transferQtyInput) {
    e.preventDefault();
    confirmTransferModal();
  }
});

if (listScrollEl) {
  listScrollEl.addEventListener('scroll', () => hideContextMenu(), { passive: true });
}

if (trunkListScrollEl) {
  trunkListScrollEl.addEventListener('scroll', () => hideContextMenu(), { passive: true });
}

if (bagListScrollEl) {
  bagListScrollEl.addEventListener('scroll', () => hideContextMenu(), { passive: true });
}

if (warehouseListScrollEl) {
  warehouseListScrollEl.addEventListener('scroll', () => hideContextMenu(), { passive: true });
}

searchInput.addEventListener('input', () => {
  renderList();
});

if (trunkSearchInput) {
  trunkSearchInput.addEventListener('input', () => {
    renderTrunkList();
  });
}

if (bagSearchInput) {
  bagSearchInput.addEventListener('input', () => {
    renderBagList();
  });
}

if (warehouseSearchInput) {
  warehouseSearchInput.addEventListener('input', () => {
    renderWarehouseList();
  });
}

detailContent.querySelectorAll('.btn[data-action]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const action = btn.getAttribute('data-action');
    if (!state.selectedId || !action) return;
    if (btn.hasAttribute('hidden')) return;
    postNui('itemAction', { action, itemId: state.selectedId, scope: 'player' });
  });
});

if (ctxMenuEl) {
  ctxMenuEl.addEventListener('click', (e) => {
    const target = e.target.closest('.ctx-menu-item[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');
    const itemId = state.contextMenuItemId;
    const scope = state.contextMenuScope;
    hideContextMenu();
    if (itemId && action) postNui('itemAction', { action, itemId, scope });
  });
}

if (transferBtnConfirm) transferBtnConfirm.addEventListener('click', () => confirmTransferModal());
if (transferBtnCancel) transferBtnCancel.addEventListener('click', () => closeTransferModal());
if (transferModalBackdrop) transferModalBackdrop.addEventListener('click', () => closeTransferModal());
if (transferBtnAll) {
  transferBtnAll.addEventListener('click', () => {
    if (!transferDraft || !transferQtyInput) return;
    transferQtyInput.value = String(transferDraft.max);
    transferQtyInput.focus();
  });
}

setupDropZones();

if (LOCAL_PREVIEW) {
  document.body.classList.add('rr-inv-local-preview');
  const banner = document.createElement('div');
  banner.className = 'local-preview-banner';
  banner.setAttribute('role', 'status');
  banner.textContent =
    'Browser-Vorschau — ?bag=1 ?trunk=1 ?warehouse=1 kombinierbar (Tasche · Kofferraum · Lager). F12 Konsole.';
  document.body.insertBefore(banner, document.body.firstChild);

  const preview = { ...DEV_PREVIEW_PAYLOAD };
  if (isLocalBagPreview()) {
    preview.bag = DEV_BAG_PREVIEW;
  }
  if (isLocalTrunkPreview()) {
    preview.trunk = DEV_TRUNK_PREVIEW;
  }
  if (isLocalWarehousePreview()) {
    preview.warehouse = DEV_WAREHOUSE_PREVIEW;
  }
  applyPayload(preview);
  showApp(true);
} else {
  postNui('ready', {});
}
