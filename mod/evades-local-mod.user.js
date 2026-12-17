// ==UserScript==
// @name         ZeroTix
// @namespace    http://tampermonkey.net/
// @version      1.5.1
// @description  ZeroTix — Esc-меню с 2D/3D оформлением, SkinChanger и Combat HUD
// @match        https://*.evades.io/*
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

(() => {
  "use strict";

  const win = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
  const STORAGE_KEY = "aero_local_mod_v1";

  const HAT_GROUPS = [
    {
      title: "WREATHS",
      items: [
        { id: "summer-wreath", name: "Summer Wreath" },
        { id: "summer-olympics-wreath-3", name: "Summer Olympics III", glow: "rgba(255, 240, 170, 0.45)" },
        { id: "summer-olympics-wreath-2", name: "Summer Olympics II" },
        { id: "summer-olympics-wreath", name: "Summer Olympics I" },
        { id: "rose-wreath", name: "Rose Wreath" },
        { id: "gold-wreath", name: "Gold Wreath" },
        { id: "spring-wreath", name: "Spring Wreath" },
        { id: "autumn-wreath", name: "Autumn Wreath" },
        { id: "winter-wreath", name: "Winter Wreath" },
        { id: "winter-olympics-wreath-3", name: "Winter Olympics III", glow: "rgba(180, 225, 255, 0.42)" },
        { id: "winter-olympics-wreath-2", name: "Winter Olympics II" },
        { id: "winter-olympics-wreath", name: "Winter Olympics I" }
      ]
    },
    {
      title: "BRACKET",
      items: [
        { id: "gold-jewels", name: "Gold Jewels" },
        { id: "silver-jewels", name: "Silver Jewels" },
        { id: "bronze-jewels", name: "Bronze Jewels" }
      ]
    },
    {
      title: "CROWNS",
      items: [
        { id: "gold-crown", name: "Gold Crown" },
        { id: "silver-crown", name: "Silver Crown" },
        { id: "bronze-crown", name: "Bronze Crown" }
      ]
    },
    {
      title: "AURAS",
      items: [
        { id: "halo", name: "Halo" },
        { id: "night-sky", name: "Night Sky" },
        { id: "blue-flames", name: "Blue Flames" },
        { id: "flames", name: "Flames" },
        { id: "stars", name: "Stars" }
      ]
    },
    {
      title: "HATS",
      items: [
        { id: "witch-hat", name: "Witch Hat" },
        { id: "sunglasses", name: "Sunglasses" },
        { id: "flower-headband", name: "Flower Headband" },
        { id: "leaf-headband", name: "Leaf Headband" },
        { id: "fedora", name: "Fedora" },
        { id: "pirate-hat", name: "Pirate Hat" },
        { id: "santa-hat", name: "Santa Hat" },
        { id: "blue-santa-hat", name: "Blue Santa Hat" },
        { id: "fruit-bowl", name: "Fruit Bowl" },
        { id: "commemorative-lily", name: "Commemorative Lily" }
      ]
    }
  ];

  const BODY_GROUPS = [
    {
      title: "COATS & AURAS",
      items: [
        { id: "sticky-coat", name: "Sticky Coat", ring: "rgba(0, 199, 0, 0.72)" },
        { id: "toxic-coat", name: "Toxic Coat", ring: "rgba(138, 43, 226, 0.78)" },
        { id: "orbit-ring", name: "Orbit Ring" },
        { id: "clouds", name: "Clouds" },
        { id: "storm-clouds", name: "Storm Clouds" }
      ]
    },
    {
      title: "OUTFITS & FORMS",
      items: [
        { id: "tuxedo", name: "Tuxedo" },
        { id: "doughnut", name: "Doughnut" },
        { id: "stardust", name: "Stardust" },
        { id: "broomstick", name: "Broomstick" },
        { id: "snowglobe", name: "Snowglobe" },
        { id: "cat-onesie", name: "Cat Onesie" },
        { id: "stick", name: "Stick" },
        { id: "void-grasp", name: "Void Grasp" },
        { id: "crystal-form", name: "Crystal Form" }
      ]
    }
  ];

  const GEM_ITEMS = [
    "10000", "7500", "5000", "3500", "2500", "2000",
    "1500", "1000", "750", "500", "250", "100", "50"
  ].map((v) => ({ id: v, name: `${v} VP` }));

  const ALL_ITEMS_BY_ID = new Map();
  for (const g of HAT_GROUPS) for (const it of g.items) ALL_ITEMS_BY_ID.set(it.id, it.name);
  for (const g of BODY_GROUPS) for (const it of g.items) ALL_ITEMS_BY_ID.set(it.id, it.name);
  for (const it of GEM_ITEMS) ALL_ITEMS_BY_ID.set(it.id, it.name);

  const COLOR_PRESETS = [
    "#38bdf8", "#f43f5e", "#a855f7", "#22c55e",
    "#eab308", "#f97316", "#ec4899", "#ffffff"
  ];

  const DEFAULT_CFG = {
    activeTab: "skinchanger",
    skinSubTab: "hats",
    skin: {
      enabled: true,
      hat: "__original__",
      body: "__original__",
      gem: "__original__",
      customColorEnabled: false,
      customColor: "#38bdf8",
      customName: ""
    },
    combat: {
      antiAfk: false,
      antiAfkIndicator: true,
      chronoShadow: false,
      chronoShadowLine: true,
      chronoAutoBt: false,
      chronoAutoBtDelayMs: 0,
      necroAim: false,
      necroAutoFire: false,
      necroAimVisual: true,
      necroHalfOffset2Deg: 0,
      necroHalfOffset4Deg: 0,
      necroCalibrated2: false,
      necroCalibrated4: false,
      autoDodge: false,
      autoDodgeMarginPx: 38,
      autoDodgeLookaheadMs: 60,
      autoDodgeVisual: true,
      autoBot: false,
      autoBotCarry: false,
      autoBotVisual: true,
      autoParry: false,
      autoCling: false,
      autoFollow: false,
      autoFollowTarget: "",
      autoFollowDistPx: 0,
      autoFollowVisual: true,
      showHiddenEnemies: true,
      disableDarkness: false,
      abilityCooldownTimers: true,
      enemyPatternTimers: true
    },
    ui: {
      uiPaletteVersion: 2,
      editMode: false,
      dragMode: "free",
      accent: "#2563eb",
      bgColor: "#111111",
      surfaceColor: "#181818",
      cardColor: "#222222",
      borderColor: "#3a3a3a",
      textColor: "#f3f4f6",
      selectedColor: "#e5e7eb",
      bgOpacity: 0.96,
      blurPx: 4,
      radiusPx: 8,
      scale: 1,
      winWidth: 1060,
      winHeight: 670,
      winPos: null,
      previewSide: "left",
      gridCols: 4,
      hover3d: true,
      showFooter: true,
      combatExpanded: {
        chronoShadow: false,
        necroAim: false,
        autoDodge: false,
        autoBot: false,
        autoFollow: false
      },
      orders: {
        mainTabs: ["skinchanger", "combat", "visuals", "settings"],
        skinSubTabs: ["hats", "bodies", "gems", "profile"],
        hatGroups: HAT_GROUPS.map((g) => g.title),
        bodyGroups: BODY_GROUPS.map((g) => g.title),
        combatCards: ["autoBot", "autoDodge", "autoParry", "autoCling", "autoFollow", "chronoShadow", "necroAim", "antiAfk"],
        visualCards: ["abilityCooldownTimers", "enemyPatternTimers", "showHiddenEnemies", "disableDarkness", "antiAfkIndicator"]
      },
      offsets: {},
      texts: {}
    }
  };

  function mergeOrder(saved, defaults) {
    const base = Array.isArray(saved) ? saved.filter((k) => defaults.includes(k)) : [];
    for (const k of defaults) {
      if (!base.includes(k)) base.push(k);
    }
    return base;
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_CFG);
      const parsed = JSON.parse(raw);
      const savedUi = parsed.ui || {};
      const savedOrders = savedUi.orders || {};
      const needsPaletteUpgrade = Number(savedUi.uiPaletteVersion || 0) < 2;
      const ui = {
        ...DEFAULT_CFG.ui,
        ...savedUi,
        ...(needsPaletteUpgrade
          ? {
              uiPaletteVersion: 2,
              accent: DEFAULT_CFG.ui.accent,
              bgColor: DEFAULT_CFG.ui.bgColor,
              surfaceColor: DEFAULT_CFG.ui.surfaceColor,
              cardColor: DEFAULT_CFG.ui.cardColor,
              borderColor: DEFAULT_CFG.ui.borderColor,
              textColor: DEFAULT_CFG.ui.textColor,
              selectedColor: DEFAULT_CFG.ui.selectedColor,
              blurPx: DEFAULT_CFG.ui.blurPx,
              radiusPx: DEFAULT_CFG.ui.radiusPx
            }
          : {}),
        orders: {
          ...DEFAULT_CFG.ui.orders,
          ...savedOrders,
          mainTabs: mergeOrder(savedOrders.mainTabs, DEFAULT_CFG.ui.orders.mainTabs),
          skinSubTabs: mergeOrder(savedOrders.skinSubTabs, DEFAULT_CFG.ui.orders.skinSubTabs),
          hatGroups: mergeOrder(savedOrders.hatGroups, DEFAULT_CFG.ui.orders.hatGroups),
          bodyGroups: mergeOrder(savedOrders.bodyGroups, DEFAULT_CFG.ui.orders.bodyGroups),
          combatCards: mergeOrder(savedOrders.combatCards, DEFAULT_CFG.ui.orders.combatCards),
          visualCards: mergeOrder(savedOrders.visualCards, DEFAULT_CFG.ui.orders.visualCards)
        },
        offsets: savedUi.offsets && typeof savedUi.offsets === "object" ? { ...savedUi.offsets } : {},
        texts: savedUi.texts && typeof savedUi.texts === "object" ? { ...savedUi.texts } : {},
        combatExpanded: {
          ...DEFAULT_CFG.ui.combatExpanded,
          ...(savedUi.combatExpanded && typeof savedUi.combatExpanded === "object" ? savedUi.combatExpanded : {})
        }
      };
      return {
        activeTab: ["skinchanger", "combat", "visuals", "settings"].includes(parsed.activeTab)
          ? parsed.activeTab
          : "skinchanger",
        skinSubTab: ["hats", "bodies", "gems", "profile"].includes(parsed.skinSubTab)
          ? parsed.skinSubTab
          : "hats",
        skin: { ...DEFAULT_CFG.skin, ...(parsed.skin || {}) },
        combat: { ...DEFAULT_CFG.combat, ...(parsed.combat || {}) },
        ui
      };
    } catch {
      return structuredClone(DEFAULT_CFG);
    }
  }

  function saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore storage errors
    }
  }

  const cfg = loadConfig();
  let overlayEl = null;
  let isOpen = false;
  let embeddedActive = false;
  let embeddedSettingsEl = null;
  let settingsObserver = null;
  let previewAnimId = null;
  let suppressClickUntil = 0;
  const previewCache = new Map();

  function ensureTsmodHooks() {
    win.tsmod = true;
    win.client = win.client || {};
    win.client.load = true;
    win.client.grb = win.client.grb || { on: false, grbKey: 0 };
    win.client.areaData = win.client.areaData || { check() {} };
    if (typeof win.client.areaData.check !== "function") {
      win.client.areaData.check = () => {};
    }
    win.client.events = win.client.events || {
      events: { chatMessage: "chatMessage" },
      emit() {}
    };
    win.client.events.events = win.client.events.events || { chatMessage: "chatMessage" };
    if (typeof win.client.events.emit !== "function") {
      win.client.events.emit = () => {};
    }

    win.client.imgs = win.client.imgs || {};
    const prevRetreived = typeof win.client.imgs.retreived === "function" ? win.client.imgs.retreived : null;
    win.client.imgs.retreived = function () {
      if (prevRetreived) prevRetreived.call(this);
      previewCache.clear();
      if (isOpen || embeddedActive) renderBody();
    };

    if (typeof win.client.checkMsg !== "function") {
      win.client.checkMsg = () => true;
    }
    if (typeof win.client.checkMsgSend !== "function") {
      win.client.checkMsgSend = (msg) => msg;
    }

    win.tags = win.tags || { getChatTag() {} };
    if (typeof win.tags.getChatTag !== "function") {
      win.tags.getChatTag = () => {};
    }
    win.replaces = win.replaces || { id2() {} };
    if (typeof win.replaces.id2 !== "function") {
      win.replaces.id2 = () => {};
    }
    win.profiler = win.profiler || { setState() {} };
    if (typeof win.profiler.setState !== "function") {
      win.profiler.setState = () => {};
    }
    win.vers = win.vers || { swi() {} };
    if (typeof win.vers.swi !== "function") {
      win.vers.swi = () => {};
    }
    if (typeof win.loadGame !== "function") {
      win.loadGame = () => {};
    }

    const prevDrBefore = typeof win.client.drBefore === "function" ? win.client.drBefore : null;
    win.client.drBefore = function (ctx, camera) {
      if (prevDrBefore) {
        try {
          prevDrBefore.call(this, ctx, camera);
        } catch (err) {
          console.error("[ZeroTix] prevDrBefore error:", err);
        }
      }
      try {
        applySkinChanger(this);
      } catch (err) {
        console.error("[ZeroTix] applySkinChanger error:", err);
      }
      try {
        applyAntiAfkAndDraw(this, ctx, camera);
      } catch (err) {
        console.error("[ZeroTix] applyAntiAfkAndDraw error:", err);
      }
    };
  }

  function restoreOrig(player) {
    const orig = player?.__aeroOrig;
    if (!orig) return;
    player.hatName = orig.hatName;
    if (!orig.hatName) {
      player.storedHatName = undefined;
      player.hatImage = undefined;
    }
    player.bodyName = orig.bodyName;
    if (!orig.bodyName) {
      player.storedBodyName = undefined;
      player.bodyImage = undefined;
    }
    player.gemName = orig.gemName;
    if (orig.color) player.color = orig.color;
    if (orig.name) player.name = orig.name;
  }

  function ensurePlayerHooked(player) {
    if (!player || player.__aeroHooked) return;
    player.__aeroHooked = true;

    // Снимаем истинные серверные значения ДО любой мутации
    player.__aeroOrig = {
      hatName: player.hatName,
      bodyName: player.bodyName,
      gemName: player.gemName,
      color: player.color,
      name: player.name
    };
    player.__aeroLastDrawnGem = player.gemName;

    const origApplyState = player.applyState;
    if (typeof origApplyState === "function") {
      player.applyState = function (delta) {
        const o = this.__aeroOrig;
        if (delta && typeof delta === "object" && o) {
          if (delta.hatName !== undefined) o.hatName = delta.hatName;
          if (delta.bodyName !== undefined) o.bodyName = delta.bodyName;
          if (delta.gemName !== undefined) o.gemName = delta.gemName;
          if (delta.name !== undefined) o.name = delta.name;
        }
        const res = origApplyState.apply(this, arguments);
        if (delta && typeof delta === "object" && delta.heroType !== undefined && o) {
          o.color = this.color;
        }
        return res;
      };
    }

    const origUnionState = player.unionState;
    if (typeof origUnionState === "function") {
      player.unionState = function (src) {
        const o = this.__aeroOrig;
        if (src && src !== this && typeof src === "object" && o) {
          if (src.hatName !== undefined) o.hatName = src.hatName;
          if (src.bodyName !== undefined) o.bodyName = src.bodyName;
          if (src.gemName !== undefined) o.gemName = src.gemName;
          if (src.name !== undefined) o.name = src.name;
        }
        const res = origUnionState.apply(this, arguments);
        if (src && src !== this && typeof src === "object" && src.heroType !== undefined && o) {
          o.color = this.color;
        }
        return res;
      };
    }

    const origRender = player.render;
    if (typeof origRender === "function") {
      player.render = function () {
        try {
          return origRender.apply(this, arguments);
        } finally {
          restoreOrig(this);
        }
      };
    }

    queueMicrotask(() => restoreOrig(player));
  }

  function getOrigSnapshot() {
    const main = win.client?.main;
    if (main && main.__aeroOrig) {
      return main.__aeroOrig;
    }

    const st = win.client?.state;
    const acc = st?.accessories;
    return {
      hatName: acc?.hat_selection ?? undefined,
      bodyName: acc?.body_selection ?? undefined,
      gemName: acc?.gem_selection != null ? String(acc.gem_selection) : undefined,
      color: undefined,
      name: st?.name || st?.clientName || win.client?.accountName || "Player"
    };
  }

  function applySkinChanger(player) {
    if (!player) return;

    ensurePlayerHooked(player);
    const orig = player.__aeroOrig;

    if (!cfg.skin.enabled) {
      restoreOrig(player);
      if (player.gemName !== player.__aeroLastDrawnGem) {
        player.gemImage = null;
        player.__aeroLastDrawnGem = player.gemName;
      }
      return;
    }

    if (cfg.skin.hat === "__original__") {
      player.hatName = orig.hatName;
      if (!orig.hatName) {
        player.storedHatName = undefined;
        player.hatImage = undefined;
      }
    } else if (cfg.skin.hat === "__none__") {
      player.hatName = undefined;
      player.storedHatName = undefined;
      player.hatImage = undefined;
    } else {
      player.hatName = cfg.skin.hat;
    }

    if (cfg.skin.body === "__original__") {
      player.bodyName = orig.bodyName;
      if (!orig.bodyName) {
        player.storedBodyName = undefined;
        player.bodyImage = undefined;
      }
    } else if (cfg.skin.body === "__none__") {
      player.bodyName = undefined;
      player.storedBodyName = undefined;
      player.bodyImage = undefined;
    } else {
      player.bodyName = cfg.skin.body;
    }

    if (cfg.skin.gem === "__original__") {
      player.gemName = orig.gemName;
    } else if (cfg.skin.gem === "off") {
      player.gemName = "0";
    } else {
      player.gemName = cfg.skin.gem;
    }
    if (player.gemName !== player.__aeroLastDrawnGem) {
      player.gemImage = null;
      player.__aeroLastDrawnGem = player.gemName;
    }

    if (cfg.skin.customColorEnabled) {
      player.color = cfg.skin.customColor;
    } else if (orig.color) {
      player.color = orig.color;
    }

    const trimmedName = cfg.skin.customName.trim();
    if (trimmedName) {
      player.name = trimmedName;
    } else if (orig.name) {
      player.name = orig.name;
    }
  }

  function syncPlayerImmediately() {
    // Отрисовка применяет скин в drBefore и сразу откатывает после render()
  }

  function getRenderXY(entity) {
    if (typeof entity.getRenderPos === "function") {
      const p = entity.getRenderPos();
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return p;
    }
    return { x: entity.x, y: entity.y };
  }

  const BACKTRACK_MS = 2240; // Точное время перемотки Backtrack из бандла игры (2.24 сек)
  const ABILITY_ONE_KEY_TYPE = 1;
  const chronoState = {
    areaKey: "",
    samples: [],
    lastSampleAt: 0,
    wasDowned: false,
    diedAtMs: null,
    lastServerDeathTimer: null,
    autoBtFiredForDeath: false,
    lastLocalPlayer: null
  };

  function isChronoPlayer(player) {
    if (!player) return false;
    if (player.heroType === 5) return true;
    const a1 = player.abilityOne;
    return Boolean(a1 && (a1.abilityType === 2 || a1.name === "Backtrack"));
  }

  function isEntityDowned(player) {
    if (!player || player.predictedRevived) return false;
    if (typeof player.isDowned === "function") return Boolean(player.isDowned());
    return Number.isFinite(player.deathTimer) && player.deathTimer >= 0;
  }

  function getAvgPingMs(state) {
    const samples = state?.performanceStats?.pingSamples;
    if (!Array.isArray(samples) || samples.length === 0) return 60;
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      sum += Number(samples[i]?.value) || 0;
    }
    return Math.max(10, Math.min(400, Math.round(sum / samples.length)));
  }

  function getChronoBacktrackStatus(player) {
    if (!isChronoPlayer(player)) return { ok: false, reason: "Не Chrono" };
    const a1 = player.abilityOne;
    if (!a1 || a1.locked || (Number.isFinite(a1.level) && a1.level <= 0)) {
      return { ok: false, reason: "Скилл 1 закрыт" };
    }
    if (a1.disabled || player.abilityRemoved) return { ok: false, reason: "Отключено" };
    if (player.ignoreRevivalAbilities) return { ok: false, reason: "Запрет реса" };
    if (Number.isFinite(a1.cooldown) && a1.cooldown > 0) {
      return { ok: false, reason: `КД ${(a1.cooldown / 1000).toFixed(1)}с` };
    }
    const cost = Number.isFinite(a1.energyCost) ? a1.energyCost : 30;
    const energy = Number.isFinite(player.energy) ? player.energy : 0;
    const minEnergy = player.inStreamPath ? -(Number(player.maxEnergy) || 0) : 0;
    if (energy - cost < minEnergy - 1e-6) {
      return { ok: false, reason: `Энергия ${Math.floor(energy)}/${cost}` };
    }
    if (player.voidborneActive || (Number.isFinite(player.voidTime) && player.voidTime > 0)) {
      return { ok: false, reason: "Void" };
    }
    return { ok: true, reason: "Готов" };
  }

  function getChronoEffectiveDelayMs(state) {
    if (!cfg.combat.chronoAutoBt) return 0;
    const pingMs = getAvgPingMs(state);
    const netMarginMs = Math.max(45, Math.round(pingMs * 0.5 + 30));
    const safeMaxMs = Math.max(200, BACKTRACK_MS - netMarginMs);
    return Math.min(Math.max(0, Number(cfg.combat.chronoAutoBtDelayMs) || 0), safeMaxMs);
  }

  function updateChronoTracker(player, state) {
    if (!cfg.combat.chronoShadow || !player || !isChronoPlayer(player)) {
      if (chronoState.samples.length > 0) {
        chronoState.samples.length = 0;
      }
      chronoState.wasDowned = false;
      chronoState.diedAtMs = null;
      chronoState.lastServerDeathTimer = null;
      chronoState.autoBtFiredForDeath = false;
      return null;
    }

    chronoState.lastLocalPlayer = player;
    const areaKey = `${player.regionName || ""}:${player.areaNumber ?? ""}:${player.areaPosition?.x ?? ""}:${player.areaPosition?.y ?? ""}`;
    if (areaKey !== chronoState.areaKey) {
      chronoState.areaKey = areaKey;
      chronoState.samples.length = 0;
      chronoState.lastSampleAt = 0;
      chronoState.wasDowned = false;
      chronoState.diedAtMs = null;
      chronoState.lastServerDeathTimer = null;
      chronoState.autoBtFiredForDeath = false;
    }

    const now = performance.now();
    const pos = getRenderXY(player);
    const downed = isEntityDowned(player);

    if (!chronoState.wasDowned && downed) {
      chronoState.diedAtMs = now;
      chronoState.autoBtFiredForDeath = false;
    } else if (chronoState.wasDowned && !downed) {
      chronoState.diedAtMs = null;
      chronoState.lastServerDeathTimer = null;
      chronoState.autoBtFiredForDeath = false;
    }
    chronoState.wasDowned = downed;

    if (downed) {
      const hasSrv =
        Number.isFinite(player.deathTimerTotal) &&
        player.deathTimerTotal > 0 &&
        Number.isFinite(player.deathTimer) &&
        player.deathTimer >= 0;
      if (hasSrv) {
        const srvElapsed = Math.max(0, player.deathTimerTotal - player.deathTimer);
        if (chronoState.lastServerDeathTimer !== player.deathTimer) {
          chronoState.lastServerDeathTimer = player.deathTimer;
          chronoState.diedAtMs = now - srvElapsed;
        }
      } else if (chronoState.diedAtMs === null) {
        chronoState.diedAtMs = now;
      }
    }

    if (Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
      if (now - chronoState.lastSampleAt >= 8 || chronoState.samples.length === 0) {
        chronoState.samples.push({
          t: now,
          x: pos.x,
          y: pos.y,
          r: Number.isFinite(player.radius) ? player.radius : 15,
          downed
        });
        chronoState.lastSampleAt = now;
      }
      const cutoff = now - 5200;
      while (chronoState.samples.length > 2 && chronoState.samples[1].t < cutoff) {
        chronoState.samples.shift();
      }
    }

    const effectiveDelayMs = getChronoEffectiveDelayMs(state);
    const elapsedDeathMs = downed && chronoState.diedAtMs !== null ? Math.max(0, now - chronoState.diedAtMs) : 0;

    // Учитываем задержку AutoBT в позиции Тени Хроно:
    // при смерти + задержке D срабатывание BT (-2.24 с) возвращает в точку (now - (2240 - D))
    let lookbackMs = BACKTRACK_MS;
    let targetT = now - BACKTRACK_MS;
    if (cfg.combat.chronoAutoBt && effectiveDelayMs > 0) {
      if (!downed) {
        lookbackMs = Math.max(0, BACKTRACK_MS - effectiveDelayMs);
        targetT = now - lookbackMs;
      } else if (!chronoState.autoBtFiredForDeath && chronoState.diedAtMs !== null && elapsedDeathMs < effectiveDelayMs) {
        targetT = chronoState.diedAtMs + effectiveDelayMs - BACKTRACK_MS;
      }
    }

    let shadow = null;
    const arr = chronoState.samples;
    if (arr.length > 0) {
      if (arr[0].t <= targetT) {
        let a = arr[0];
        let b = arr[arr.length - 1];
        for (let i = arr.length - 2; i >= 0; i--) {
          if (arr[i].t <= targetT) {
            a = arr[i];
            b = arr[i + 1] || arr[i];
            break;
          }
        }
        const span = Math.max(1, b.t - a.t);
        const f = Math.max(0, Math.min(1, (targetT - a.t) / span));
        shadow = {
          ready: true,
          x: a.x + (b.x - a.x) * f,
          y: a.y + (b.y - a.y) * f,
          r: a.r + (b.r - a.r) * f,
          downed: f < 0.5 ? a.downed : b.downed
        };
      } else {
        shadow = {
          ready: false,
          warmupMs: Math.max(0, Math.round(arr[0].t - targetT)),
          x: arr[0].x,
          y: arr[0].y,
          r: arr[0].r,
          downed: arr[0].downed
        };
      }
    }

    let safeUntilReviveMs = 0;
    if (!downed && shadow && shadow.downed) {
      for (let i = 0; i < arr.length; i++) {
        if (!arr[i].downed) {
          safeUntilReviveMs = Math.max(0, arr[i].t + lookbackMs - now);
          break;
        }
      }
    }

    return {
      now,
      downed,
      elapsedDeathMs,
      effectiveDelayMs,
      lookbackMs,
      shadow,
      safeUntilReviveMs
    };
  }

  const HERO_NECRO_TYPE = 22;
  const ABILITY_REANIMATE_TYPE = 76;
  const ABILITY_TWO_KEY_TYPE = 3;
  const FOCUS_KEY_TYPE = 8;
  const ENTITY_REANIMATE_PROJ = 145;
  const MOVE_KEY_TYPES = [5, 6, 7, 9, 10, 11, 19, 20]; // A, DOWN, D, LEFT, RIGHT, S, UP, W
  const REANIMATE_RANGE = 1280;
  const REANIMATE_SPEED = 660;
  const REANIMATE_PROJ_RADIUS = 11;

  const necroState = {
    lastLocalPlayer: null,
    pendingUntil: 0,
    velById: new Map(),
    selfVel: { x: 0, y: 0, t: 0, vx: 0, vy: 0, ready: false },
    lastCast: null
  };

  function getNecroHalfOffsetDeg(level) {
    if (level === 2) return Math.max(0, Number(cfg.combat.necroHalfOffset2Deg) || 0);
    if (level === 4) return Math.max(0, Number(cfg.combat.necroHalfOffset4Deg) || 0);
    return 0;
  }

  function toMinimalAimMouse(angle, dist) {
    // Минимальный целый вектор (x, y) для Tp(): скорость = speed * min(1, hypot(x, y) / 150)
    // Даёт ошибку < 6 px на дистанции цели при ~2–10% скорости (визуально почти без сдвига)
    const maxErr = Math.min(0.015, 6 / Math.max(200, Number(dist) || 1280));
    const cx = Math.cos(angle);
    const sy = Math.sin(angle);
    let best = null;
    let bestErr = Infinity;
    for (let r = 2; r <= 75; r++) {
      const x = Math.round(cx * r);
      const y = Math.round(sy * r);
      if (x === 0 && y === 0) continue;
      const err = Math.abs(normAngleDiff(Math.atan2(y, x), angle));
      if (err <= maxErr) return { x, y };
      if (err < bestErr) {
        bestErr = err;
        best = { x, y };
      }
    }
    return best || { x: Math.round(cx * 75), y: Math.round(sy * 75) };
  }

  function snapshotExistingReanimateIds(state) {
    const ids = new Set();
    if (!state?.entities) return ids;
    for (const e of Object.values(state.entities)) {
      if (e && e.entityType === ENTITY_REANIMATE_PROJ) ids.add(e.id);
    }
    return ids;
  }

  function isNecroPlayer(player) {
    if (!player) return false;
    if (player.heroType === HERO_NECRO_TYPE) return true;
    const a2 = player.abilityTwo;
    return Boolean(a2 && (a2.abilityType === ABILITY_REANIMATE_TYPE || a2.name === "Reanimate"));
  }

  function getNecroReanimateStatus(player) {
    if (!isNecroPlayer(player)) return { ok: false, reason: "Не Necro" };
    if (isEntityDowned(player)) return { ok: false, reason: "Мёртв" };
    const a2 = player.abilityTwo;
    if (!a2 || a2.locked || (Number.isFinite(a2.level) && a2.level <= 0)) {
      return { ok: false, reason: "Скилл 2 закрыт" };
    }
    if (a2.disabled || player.abilityRemoved) return { ok: false, reason: "Отключено" };
    if (Number.isFinite(a2.cooldown) && a2.cooldown > 0) {
      return { ok: false, reason: `КД ${(a2.cooldown / 1000).toFixed(1)}с` };
    }
    const cost = Number.isFinite(a2.energyCost) ? a2.energyCost : 30;
    const energy = Number.isFinite(player.energy) ? player.energy : 0;
    const minEnergy = player.inStreamPath ? -(Number(player.maxEnergy) || 0) : 0;
    if (energy - cost < minEnergy - 1e-6) {
      return { ok: false, reason: `Энергия ${Math.floor(energy)}/${cost}` };
    }
    if (player.voidborneActive || (Number.isFinite(player.voidTime) && player.voidTime > 0)) {
      return { ok: false, reason: "Void" };
    }
    return { ok: true, reason: "Готов" };
  }

  function updateNecroTargetVelocities(state, player) {
    if (!state || !state.entities) return;
    const now = performance.now();
    const sPos = getRenderXY(player);
    if (Number.isFinite(sPos.x) && Number.isFinite(sPos.y)) {
      const sv = necroState.selfVel;
      if (!sv.ready) {
        sv.x = sPos.x;
        sv.y = sPos.y;
        sv.t = now;
        sv.vx = 0;
        sv.vy = 0;
        sv.ready = true;
      } else {
        const sdt = (now - sv.t) / 1000;
        if (sdt >= 0.015) {
          const rvx = (sPos.x - sv.x) / sdt;
          const rvy = (sPos.y - sv.y) / sdt;
          if (Math.hypot(rvx, rvy) <= 800) {
            sv.vx = sv.vx * 0.35 + rvx * 0.65;
            sv.vy = sv.vy * 0.35 + rvy * 0.65;
          } else {
            sv.vx = 0;
            sv.vy = 0;
          }
          sv.x = sPos.x;
          sv.y = sPos.y;
          sv.t = now;
        }
      }
    }

    const seen = new Set();
    for (const e of Object.values(state.entities)) {
      if (!e || e === player || !e.isPlayer) continue;
      const id = e.id;
      seen.add(id);
      const pos = getRenderXY(e);
      if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) continue;
      const prev = necroState.velById.get(id);
      if (!prev) {
        necroState.velById.set(id, { x: pos.x, y: pos.y, t: now, vx: 0, vy: 0 });
      } else {
        const dt = (now - prev.t) / 1000;
        if (dt >= 0.015) {
          const rvx = (pos.x - prev.x) / dt;
          const rvy = (pos.y - prev.y) / dt;
          if (Math.hypot(rvx, rvy) <= 650) {
            prev.vx = prev.vx * 0.45 + rvx * 0.55;
            prev.vy = prev.vy * 0.45 + rvy * 0.55;
          } else {
            prev.vx = 0;
            prev.vy = 0;
          }
          prev.x = pos.x;
          prev.y = pos.y;
          prev.t = now;
        }
      }
    }
    for (const id of necroState.velById.keys()) {
      if (!seen.has(id)) necroState.velById.delete(id);
    }
  }

  function findNecroTargets(player, state) {
    if (!player || !state || !state.entities) return [];
    updateNecroTargetVelocities(state, player);
    const pPos = getRenderXY(player);
    if (!Number.isFinite(pPos.x) || !Number.isFinite(pPos.y)) return [];

    // Если клиентское предсказание выключено, компенсируем сдвиг стрелка за половину пинга при движении
    let shootX = pPos.x;
    let shootY = pPos.y;
    if (!Number.isFinite(player.predictedX) && Math.hypot(necroState.selfVel.vx, necroState.selfVel.vy) > 15) {
      const leadSec = getAvgPingMs(state) * 0.0005 + 0.02;
      shootX += necroState.selfVel.vx * leadSec;
      shootY += necroState.selfVel.vy * leadSec;
    }

    const out = [];
    for (const e of Object.values(state.entities)) {
      if (!e || e === player || !e.isPlayer) continue;
      if (!isEntityDowned(e)) continue;
      if (e.ignoreRevivalAbilities || e.isDeparted) continue;
      if (Number.isFinite(e.voidTime) && e.voidTime > 0) continue;

      const ePos = getRenderXY(e);
      if (!Number.isFinite(ePos.x) || !Number.isFinite(ePos.y)) continue;

      const tr = Number.isFinite(e.radius) ? e.radius : 15;
      const dist = Math.hypot(ePos.x - shootX, ePos.y - shootY);
      const maxReach = REANIMATE_RANGE + tr + REANIMATE_PROJ_RADIUS - 14;
      if (dist > maxReach || dist < 1) continue;

      const vel = necroState.velById.get(e.id) || { vx: 0, vy: 0 };
      const tFlight = dist / REANIMATE_SPEED;
      const tx = ePos.x + (Number.isFinite(vel.vx) ? vel.vx : 0) * Math.min(0.65, tFlight);
      const ty = ePos.y + (Number.isFinite(vel.vy) ? vel.vy : 0) * Math.min(0.65, tFlight);
      const baseAngle = Math.atan2(ty - shootY, tx - shootX);

      out.push({
        entity: e,
        x: ePos.x,
        y: ePos.y,
        tx,
        ty,
        r: tr,
        dist,
        deathTimer: Number.isFinite(e.deathTimer) ? e.deathTimer : 999999,
        baseAngle
      });
    }

    out.sort((a, b) => {
      const aUrg = a.deathTimer < 6000 ? 0 : 1;
      const bUrg = b.deathTimer < 6000 ? 0 : 1;
      if (aUrg !== bUrg) return aUrg - bUrg;
      if (aUrg === 0 && Math.abs(a.deathTimer - b.deathTimer) > 800) {
        return a.deathTimer - b.deathTimer;
      }
      return a.dist - b.dist;
    });
    return out;
  }

  function normAngleDiff(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function computeNecroAimAngle(player, targets) {
    if (!targets || targets.length === 0) return null;
    const primary = targets[0];
    const level = Math.max(1, Math.min(5, Number(player.abilityTwo?.level) || 1));

    // Для 1, 3, 5 пуль центральная пуля летит ровно по входному углу (offset = 0)
    if (level % 2 === 1) {
      return primary.baseAngle;
    }

    // Для 2 и 4 пуль центральная пара расходится на ±halfOffset
    // Смещаем входной угол на ±halfOffset, чтобы внутренняя пуля шла ровно в цель
    const halfStep = (getNecroHalfOffsetDeg(level) * Math.PI) / 180;
    if (halfStep <= 1e-4) return primary.baseAngle;

    const candA = primary.baseAngle + halfStep;
    const candB = primary.baseAngle - halfStep;
    if (targets.length === 1) return candA;

    const stepRad = halfStep * 2;
    const offsets = level === 2 ? [-halfStep, halfStep] : [-halfStep - stepRad, -halfStep, halfStep, halfStep + stepRad];
    const scoreCand = (cand) => {
      let bestBonus = 999;
      for (let i = 1; i < targets.length; i++) {
        for (const off of offsets) {
          const err = Math.abs(normAngleDiff(cand + off, targets[i].baseAngle));
          if (err < bestBonus) bestBonus = err;
        }
      }
      return bestBonus;
    };
    return scoreCand(candA) <= scoreCand(candB) ? candA : candB;
  }

  function tryCalibrateNecroSpread(state) {
    const cast = necroState.lastCast;
    if (!cast || cast.done || cast.count < 2 || !state?.entities) return;
    const now = performance.now();
    const age = now - cast.at;
    if (age > 850) {
      cast.done = true;
      return;
    }

    for (const e of Object.values(state.entities)) {
      if (!e || e.entityType !== ENTITY_REANIMATE_PROJ) continue;
      if (cast.knownIds && cast.knownIds.has(e.id)) continue;

      const x = Number.isFinite(e.rawX) ? e.rawX : e.x;
      const y = Number.isFinite(e.rawY) ? e.rawY : e.y;
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

      let rec = cast.tracked.get(e.id);
      if (!rec) {
        if (Math.hypot(x - cast.ox, y - cast.oy) > 260) continue;
        cast.tracked.set(e.id, { x1: x, y1: y, t1: now, x2: x, y2: y, t2: now });
      } else {
        rec.x2 = x;
        rec.y2 = y;
        rec.t2 = now;
      }
    }

    const velAngles = [];
    for (const rec of cast.tracked.values()) {
      const dt = (rec.t2 - rec.t1) / 1000;
      const d = Math.hypot(rec.x2 - rec.x1, rec.y2 - rec.y1);
      if (dt >= 0.02 && d >= 10) {
        velAngles.push(Math.atan2(rec.y2 - rec.y1, rec.x2 - rec.x1));
      }
    }

    if (velAngles.length < 2) return;
    if (velAngles.length < cast.count && age < 360) return;

    const ref = velAngles[0];
    const rel = velAngles.map((a) => normAngleDiff(a, ref)).sort((a, b) => a - b);

    let halfDeg = 0;
    if (cast.count === 2 && rel.length === 2) {
      halfDeg = Number((((rel[1] - rel[0]) * 0.5 * 180) / Math.PI).toFixed(2));
    } else if (cast.count === 4 && rel.length === 4) {
      // Внутренняя пара среди 4 пуль — это индексы 1 и 2
      halfDeg = Number((((rel[2] - rel[1]) * 0.5 * 180) / Math.PI).toFixed(2));
    } else {
      const diffs = [];
      for (let i = 1; i < rel.length; i++) {
        const d = rel[i] - rel[i - 1];
        if (d > 0.01 && d < 0.7) diffs.push(d);
      }
      if (diffs.length > 0) {
        diffs.sort((a, b) => a - b);
        const stepDeg = (diffs[Math.floor(diffs.length / 2)] * 180) / Math.PI;
        halfDeg = Number((stepDeg * 0.5).toFixed(2));
      }
    }

    if (halfDeg > 0.2 && halfDeg < 22) {
      cast.done = true;
      let changed = false;
      if (cast.count === 2 || (!cfg.combat.necroCalibrated2 && cast.count % 2 === 1)) {
        if (!cfg.combat.necroCalibrated2 || Math.abs((Number(cfg.combat.necroHalfOffset2Deg) || 0) - halfDeg) > 0.1) {
          cfg.combat.necroHalfOffset2Deg = halfDeg;
          if (cast.count === 2) cfg.combat.necroCalibrated2 = true;
          changed = true;
        }
      }
      if (cast.count === 4 || (!cfg.combat.necroCalibrated4 && cast.count % 2 === 1)) {
        if (!cfg.combat.necroCalibrated4 || Math.abs((Number(cfg.combat.necroHalfOffset4Deg) || 0) - halfDeg) > 0.1) {
          cfg.combat.necroHalfOffset4Deg = halfDeg;
          if (cast.count === 4) cfg.combat.necroCalibrated4 = true;
          changed = true;
        }
      }
      if (changed) {
        saveConfig();
        const b2 = overlayEl?.querySelector("#aero-necro-off2-val");
        const s2 = overlayEl?.querySelector("#aero-necro-off2-slider");
        const b4 = overlayEl?.querySelector("#aero-necro-off4-val");
        const s4 = overlayEl?.querySelector("#aero-necro-off4-slider");
        const cal = overlayEl?.querySelector("#aero-necro-cal-status");
        if (b2) b2.textContent = `${cfg.combat.necroHalfOffset2Deg}°`;
        if (s2) s2.value = String(cfg.combat.necroHalfOffset2Deg);
        if (b4) b4.textContent = `${cfg.combat.necroHalfOffset4Deg}°`;
        if (s4) s4.value = String(cfg.combat.necroHalfOffset4Deg);
        if (cal) {
          cal.textContent = `Авто-замер: 2п=±${cfg.combat.necroHalfOffset2Deg}° • 4п=±${cfg.combat.necroHalfOffset4Deg}°`;
        }
      }
    }
  }

  // --- AutoDodge: оптимизированная логика wind_ghost + обход зажимов (плоские буферы, анти-джиттер, учёт пинга и тупиков) ---
  const WIND_SKIN = 0.01;
  const WIND_EPS = 1e-6;
  const WIND_TWO_PI = Math.PI * 2;

  // Настройки симуляции (плоские буферы без аллокаций на каждый тик)
  const MAX_SIM_ENEMIES = 32;
  const N_SIM_STEPS = 16;
  const SIM_TOTAL_SLOTS = (N_SIM_STEPS + 1) * MAX_SIM_ENEMIES;

  const simX = new Float64Array(SIM_TOTAL_SLOTS);
  const simY = new Float64Array(SIM_TOTAL_SLOTS);
  const simAlive = new Uint8Array(SIM_TOTAL_SLOTS);
  const simR = new Float64Array(MAX_SIM_ENEMIES);
  const simSq = new Uint8Array(MAX_SIM_ENEMIES);
  const simSqCos = new Float64Array(MAX_SIM_ENEMIES);
  const simSqSin = new Float64Array(MAX_SIM_ENEMIES);
  const simIsProj = new Uint8Array(MAX_SIM_ENEMIES);
  const simVx = new Float64Array(MAX_SIM_ENEMIES);
  const simVy = new Float64Array(MAX_SIM_ENEMIES);

  // Предвычисленные таблицы лучей и пробников тупиков
  const NUM_BASE_RAYS = 24; // шаг 15°
  const BASE_RAY_ANGLES = new Float64Array(NUM_BASE_RAYS);
  for (let i = 0; i < NUM_BASE_RAYS; i++) {
    BASE_RAY_ANGLES[i] = (i * WIND_TWO_PI) / NUM_BASE_RAYS;
  }
  const PROBE_COS = new Float64Array(8);
  const PROBE_SIN = new Float64Array(8);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    PROBE_COS[i] = Math.cos(a);
    PROBE_SIN[i] = Math.sin(a);
  }

  const dodgeState = {
    velById: new Map(),
    lastPush: null,
    lastPlayerPos: null,
    lastAngle: null,
    lastSpeedMult: 1,
    wasActive: false,
    holdUntil: 0,
    selfPrev: null,
    smoothPvx: 0,
    smoothPvy: 0
  };

  function windWrapAngle(a) {
    const t = a % WIND_TWO_PI;
    return t < 0 ? t + WIND_TWO_PI : t;
  }

  function windAngleDiffSigned(target, current) {
    let d = target - current;
    while (d > Math.PI) d -= WIND_TWO_PI;
    while (d < -Math.PI) d += WIND_TWO_PI;
    return d;
  }

  function windAngleInArc(ang, arc) {
    if (arc.full) return true;
    const r = windWrapAngle(ang);
    const a0 = windWrapAngle(arc.a0);
    const a1 = windWrapAngle(arc.a1);
    return a0 <= a1 ? r + WIND_EPS >= a0 && r - WIND_EPS <= a1 : r + WIND_EPS >= a0 || r - WIND_EPS <= a1;
  }

  function windArcPoint(arc, a) {
    return { x: arc.cx + Math.cos(a) * arc.r, y: arc.cy + Math.sin(a) * arc.r };
  }

  function windInsideObstacle(px, py, obs) {
    if (obs.disc) {
      const dx = px - obs.disc.cx;
      const dy = py - obs.disc.cy;
      const lim = obs.disc.r - WIND_SKIN;
      return dx * dx + dy * dy < lim * lim;
    }
    const r = obs.rect;
    const dx = Math.abs(px - r.cx) - r.hw;
    const dy = Math.abs(py - r.cy) - r.hh;
    const ox = dx > 0 ? dx : 0;
    const oy = dy > 0 ? dy : 0;
    const inside = dx > dy ? (dx < 0 ? dx : 0) : (dy < 0 ? dy : 0);
    return Math.sqrt(ox * ox + oy * oy) + inside < r.r - WIND_SKIN;
  }

  function windClosestOnShape(px, py, shape) {
    if (shape.segment) {
      const s = shape.segment;
      const dx = s.x2 - s.x1;
      const dy = s.y2 - s.y1;
      if (dx === 0) {
        const lo = s.y1 < s.y2 ? s.y1 : s.y2;
        const hi = s.y1 > s.y2 ? s.y1 : s.y2;
        return { x: s.x1, y: py < lo ? lo : py > hi ? hi : py };
      }
      if (dy === 0) {
        const lo = s.x1 < s.x2 ? s.x1 : s.x2;
        const hi = s.x1 > s.x2 ? s.x1 : s.x2;
        return { x: px < lo ? lo : px > hi ? hi : px, y: s.y1 };
      }
      const lenSq = dx * dx + dy * dy;
      if (lenSq <= 1e-12) return { x: s.x1, y: s.y1 };
      let t = ((px - s.x1) * dx + (py - s.y1) * dy) / lenSq;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      return { x: s.x1 + dx * t, y: s.y1 + dy * t };
    }
    const arc = shape.arc;
    const dx = px - arc.cx;
    const dy = py - arc.cy;
    if (dx * dx + dy * dy <= 1e-12) return windArcPoint(arc, arc.a0);
    const a = Math.atan2(dy, dx);
    if (arc.full || windAngleInArc(a, arc)) return windArcPoint(arc, a);
    const p0 = windArcPoint(arc, arc.a0);
    const p1 = windArcPoint(arc, arc.a1);
    const d0 = (p0.x - px) * (p0.x - px) + (p0.y - py) * (p0.y - py);
    const d1 = (p1.x - px) * (p1.x - px) + (p1.y - py) * (p1.y - py);
    return d0 <= d1 ? p0 : p1;
  }

  function windRectShapes(rect) {
    const hw = rect.hw;
    const hh = rect.hh;
    const r = rect.r;
    const cx = rect.cx;
    const cy = rect.cy;
    const q1 = Math.PI / 2;
    const q3 = (3 * Math.PI) / 2;
    return [
      { segment: { x1: cx - hw, y1: cy + hh + r, x2: cx + hw, y2: cy + hh + r } },
      { segment: { x1: cx + hw + r, y1: cy - hh, x2: cx + hw + r, y2: cy + hh } },
      { segment: { x1: cx - hw, y1: cy - hh - r, x2: cx + hw, y2: cy - hh - r } },
      { segment: { x1: cx - hw - r, y1: cy - hh, x2: cx - hw - r, y2: cy + hh } },
      { arc: { cx: cx + hw, cy: cy + hh, r, a0: 0, a1: q1, full: false } },
      { arc: { cx: cx - hw, cy: cy + hh, r, a0: q1, a1: Math.PI, full: false } },
      { arc: { cx: cx - hw, cy: cy - hh, r, a0: Math.PI, a1: q3, full: false } },
      { arc: { cx: cx + hw, cy: cy - hh, r, a0: q3, a1: WIND_TWO_PI, full: false } }
    ];
  }

  function windProjectToObs(px, py, obs, cachedRectShapes) {
    if (obs.disc) {
      const d = obs.disc;
      const dx = px - d.cx;
      const dy = py - d.cy;
      const distSq = dx * dx + dy * dy;
      if (distSq <= 1e-12) return { x: d.cx + d.r, y: d.cy };
      const dist = Math.sqrt(distSq);
      return { x: d.cx + (dx / dist) * d.r, y: d.cy + (dy / dist) * d.r };
    }
    let best = null;
    const shapes = cachedRectShapes || windRectShapes(obs.rect);
    for (let i = 0; i < shapes.length; i++) {
      const pt = windClosestOnShape(px, py, shapes[i]);
      const dSq = (pt.x - px) * (pt.x - px) + (pt.y - py) * (pt.y - py);
      if (best === null || dSq + WIND_EPS < best.dSq) best = { dSq, pt };
    }
    return best ? best.pt : { x: px, y: py };
  }

  function windSegArcIntersect(seg, arc) {
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const fx = seg.x1 - arc.cx;
    const fy = seg.y1 - arc.cy;
    const a = dx * dx + dy * dy;
    if (a <= 1e-12) return [];
    const b = 2 * (fx * dx + fy * dy);
    const disc = b * b - 4 * a * (fx * fx + fy * fy - arc.r * arc.r);
    if (disc < -1e-6) return [];
    const testT = (t) => {
      if (t < -1e-6 || t > 1.000001) return null;
      const clamped = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = seg.x1 + dx * clamped;
      const y = seg.y1 + dy * clamped;
      const ang = Math.atan2(y - arc.cy, x - arc.cx);
      return arc.full || windAngleInArc(ang, arc) ? { x, y } : null;
    };
    if (Math.abs(disc) <= WIND_EPS) {
      const p = testT(-b / (2 * a));
      return p ? [p] : [];
    }
    const root = Math.sqrt(disc);
    const out = [];
    const p1 = testT((-b - root) / (2 * a));
    if (p1) out.push(p1);
    const p2 = testT((-b + root) / (2 * a));
    if (p2) out.push(p2);
    return out;
  }

  function windArcArcIntersect(a1, a2) {
    const dx = a2.cx - a1.cx;
    const dy = a2.cy - a1.cy;
    const dSq = dx * dx + dy * dy;
    if (dSq <= 1e-12) return [];
    const d = Math.sqrt(dSq);
    if (d > a1.r + a2.r + WIND_SKIN || d < Math.abs(a1.r - a2.r) - WIND_SKIN) return [];
    const a = (a1.r * a1.r - a2.r * a2.r + dSq) / (2 * d);
    const hSq = a1.r * a1.r - a * a;
    if (hSq < -1e-6) return [];
    const cx = a1.cx + dx * (a / d);
    const cy = a1.cy + dy * (a / d);
    if (hSq <= WIND_EPS) {
      const ang1 = Math.atan2(cy - a1.cy, cx - a1.cx);
      const ang2 = Math.atan2(cy - a2.cy, cx - a2.cx);
      return (a1.full || windAngleInArc(ang1, a1)) && (a2.full || windAngleInArc(ang2, a2)) ? [{ x: cx, y: cy }] : [];
    }
    const h = Math.sqrt(hSq);
    const rx = (-dy / d) * h;
    const ry = (dx / d) * h;
    const out = [];
    const pts = [
      { x: cx + rx, y: cy + ry },
      { x: cx - rx, y: cy - ry }
    ];
    for (let i = 0; i < 2; i++) {
      const p = pts[i];
      const ang1 = Math.atan2(p.y - a1.cy, p.x - a1.cx);
      const ang2 = Math.atan2(p.y - a2.cy, p.x - a2.cx);
      if ((a1.full || windAngleInArc(ang1, a1)) && (a2.full || windAngleInArc(ang2, a2))) out.push(p);
    }
    return out;
  }

  function windSegSegIntersect(s1, s2) {
    const dx1 = s1.x2 - s1.x1;
    const dy1 = s1.y2 - s1.y1;
    const dx2 = s2.x2 - s2.x1;
    const dy2 = s2.y2 - s2.y1;
    const cross = dx1 * dy2 - dy1 * dx2;
    const ox = s2.x1 - s1.x1;
    const oy = s2.y1 - s1.y1;
    if (Math.abs(cross) <= WIND_EPS) {
      if (Math.abs(ox * dy1 - oy * dx1) > WIND_EPS) return [];
      const lenSq = dx1 * dx1 + dy1 * dy1;
      if (lenSq <= 1e-12) return [];
      const p0 = (ox * dx1 + oy * dy1) / lenSq;
      const p1 = ((s2.x2 - s1.x1) * dx1 + (s2.y2 - s1.y1) * dy1) / lenSq;
      const lo = Math.max(Math.min(p0, p1), 0);
      const hi = Math.min(Math.max(p0, p1), 1);
      return hi + WIND_EPS < lo
        ? []
        : [
            { x: s1.x1 + dx1 * lo, y: s1.y1 + dy1 * lo },
            { x: s1.x1 + dx1 * hi, y: s1.y1 + dy1 * hi }
          ];
    }
    const t = (ox * dy2 - oy * dx2) / cross;
    const u = (ox * dy1 - oy * dx1) / cross;
    if (t < -1e-6 || t > 1.000001 || u < -1e-6 || u > 1.000001) return [];
    const tc = t < 0 ? 0 : t > 1 ? 1 : t;
    return [{ x: s1.x1 + dx1 * tc, y: s1.y1 + dy1 * tc }];
  }

  function solveWindGhostPushOut(px, py, playerRadius, obstacles) {
    if (!obstacles || obstacles.length === 0) return null;
    const shapesObs = [];
    const perim = [];
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (o.radius !== undefined) {
        const disc = { cx: o.x - px, cy: o.y - py, r: playerRadius + o.radius };
        shapesObs.push({ disc });
        perim.push([{ arc: { cx: disc.cx, cy: disc.cy, r: disc.r, a0: 0, a1: 0, full: true } }]);
      } else {
        const rect = {
          cx: o.x + o.width * 0.5 - px,
          cy: o.y + o.height * 0.5 - py,
          hw: o.width * 0.5,
          hh: o.height * 0.5,
          r: playerRadius
        };
        shapesObs.push({ rect });
        perim.push(windRectShapes(rect));
      }
    }

    let overlapping = false;
    for (let i = 0; i < shapesObs.length; i++) {
      if (windInsideObstacle(0, 0, shapesObs[i])) {
        overlapping = true;
        break;
      }
    }
    if (!overlapping) return null;

    let bestX = 0;
    let bestY = 0;
    let bestDistSq = Infinity;

    const tryCandidate = (pt) => {
      const dSq = pt.x * pt.x + pt.y * pt.y;
      if (dSq + WIND_EPS >= bestDistSq) return; // ранний отсев до проверки всех препятствий
      for (let i = 0; i < shapesObs.length; i++) {
        if (windInsideObstacle(pt.x, pt.y, shapesObs[i])) return;
      }
      bestX = pt.x;
      bestY = pt.y;
      bestDistSq = dSq;
    };

    for (let i = 0; i < shapesObs.length; i++) {
      const s = shapesObs[i];
      if (s.disc) {
        const d = s.disc;
        const lenSq = d.cx * d.cx + d.cy * d.cy;
        if (lenSq > 1e-12) {
          const inv = d.r / Math.sqrt(lenSq);
          tryCandidate({ x: d.cx - d.cx * inv, y: d.cy - d.cy * inv });
        } else {
          tryCandidate({ x: d.cx + d.r, y: d.cy });
          tryCandidate({ x: d.cx - d.r, y: d.cy });
          tryCandidate({ x: d.cx, y: d.cy + d.r });
          tryCandidate({ x: d.cx, y: d.cy - d.r });
          for (let j = 0; j < shapesObs.length; j++) {
            if (j === i) continue;
            const p = windProjectToObs(d.cx, d.cy, shapesObs[j], perim[j]);
            const vx = p.x - d.cx;
            const vy = p.y - d.cy;
            const lSq = vx * vx + vy * vy;
            if (lSq <= 1e-12) continue;
            const inv = d.r / Math.sqrt(lSq);
            tryCandidate({ x: d.cx + vx * inv, y: d.cy + vy * inv });
            tryCandidate({ x: d.cx - vx * inv, y: d.cy - vy * inv });
          }
        }
      } else {
        const ps = perim[i];
        for (let k = 0; k < ps.length; k++) {
          tryCandidate(windClosestOnShape(0, 0, ps[k]));
        }
      }
    }

    for (let i = 0; i < perim.length; i++) {
      for (let j = i + 1; j < perim.length; j++) {
        const pi = perim[i];
        const pj = perim[j];
        for (let a = 0; a < pi.length; a++) {
          const s1 = pi[a];
          for (let b = 0; b < pj.length; b++) {
            const s2 = pj[b];
            const hits =
              s1.segment && s2.segment
                ? windSegSegIntersect(s1.segment, s2.segment)
                : s1.segment && s2.arc
                ? windSegArcIntersect(s1.segment, s2.arc)
                : s1.arc && s2.segment
                ? windSegArcIntersect(s2.segment, s1.arc)
                : windArcArcIntersect(s1.arc, s2.arc);
            for (let k = 0; k < hits.length; k++) tryCandidate(hits[k]);
          }
        }
      }
    }

    return bestDistSq < Infinity ? { x: bestX + px, y: bestY + py } : null;
  }

  function isHarmfulEnemyForDodge(e) {
    if (!e || !e.isEnemy || e.removed || e.isDestroyed || e.inactive || e.hidden) return false;
    if (e.isHarmless || e.grassHarmless || e.switchedHarmless) return false;
    if (e.fading && (Number(e.fadeInTime) || 0) > 0) return false;
    if ((Number(e.shatterTime) || 0) > 0 || (Number(e.mortarTime) || 0) > 0) return false;
    if ((Number(e.harmlessTime) || 0) > 0 || (Number(e.frozenTimeLeft) || 0) > 0 || (Number(e.stompedStunTime) || 0) > 0) {
      return false;
    }
    if (e.vengeanceFrozen && (Number(e.vengeanceTimeLeft) || 0) > 0) return false;
    if (e.petrified) return false;
    // Неактивные тыквы (pumpkin_off) никогда не активируются — игнорируем
    if (
      (typeof e.imageName === "string" && e.imageName.startsWith("pumpkin")) ||
      e.pumpkinActivated !== undefined ||
      e.pumpkinActivationTimer !== undefined
    ) {
      const activating = e.pumpkinActivated || e.imageName === "pumpkin_on" || (Number.isFinite(e.pumpkinActivationTimer) && e.pumpkinActivationTimer > 0);
      if (!activating) return false;
    }
    const r = Number.isFinite(e.visualRadius) ? e.visualRadius : Number(e.radius);
    return Number.isFinite(r) && r > 0;
  }

  function collectDodgeWalls(state, px, py, searchR) {
    const walls = [];
    const searchRSq = searchR * searchR;
    if (state?.entities) {
      const ents = state.entities;
      for (const key in ents) {
        const e = ents[key];
        if (!e || !e.wall) continue;
        const w = Number(e.width);
        const h = Number(e.height);
        if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) continue;
        if ((e.texture === undefined || e.texture === null) && (w === 2000 || h === 2000)) continue;
        const ex = Number(e.x);
        const ey = Number(e.y);
        if (!Number.isFinite(ex) || !Number.isFinite(ey)) continue;
        const qx = px < ex ? ex : px > ex + w ? ex + w : px;
        const qy = py < ey ? ey : py > ey + h ? ey + h : py;
        const dx = px - qx;
        const dy = py - qy;
        if (dx * dx + dy * dy < searchRSq) {
          walls.push({ x: ex, y: ey, width: w, height: h });
        }
      }
    }
    return walls;
  }

  function collectDodgeZoneData(state, px, py, pr) {
    const out = { inSafeZone: false, frictionFactor: 0, removalRects: [] };
    const area = state?.area;
    const rawZones = area?.zones;
    const zones = rawZones ? (typeof rawZones.list === "function" ? rawZones.list() : rawZones) : null;
    if (!Array.isArray(zones)) return out;

    let insideAnyRemoval = false;
    const removals = [];
    const prSq = pr * pr;
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (!z) continue;
      const x = Number(z.x);
      const y = Number(z.y);
      const w = Number(z.width);
      const h = Number(z.height);
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)) continue;

      if (px >= x && px <= x + w && py >= y && py <= y + h) {
        if (z.type === 4) {
          out.inSafeZone = true;
          return out;
        }
        if (Number.isFinite(z.friction)) {
          out.frictionFactor = Math.max(0, Math.min(0.99, 1 - z.friction));
        }
      }
      if (z.type === 3) {
        const cx = px < x ? x : px > x + w ? x + w : px;
        const cy = py < y ? y : py > y + h ? y + h : py;
        const dx = px - cx;
        const dy = py - cy;
        if (dx * dx + dy * dy < prSq) {
          insideAnyRemoval = true;
        }
        removals.push({ x, y, width: w, height: h });
      }
    }
    if (!insideAnyRemoval) out.removalRects = removals;
    return out;
  }

  function clampPlayerSim(x, y, pr, areaBounds, blockRects) {
    let cx = x;
    let cy = y;
    const prSq = pr * pr;
    for (let pass = 0; pass < 2; pass++) {
      if (areaBounds) {
        if (cx < areaBounds.minX) cx = areaBounds.minX;
        else if (cx > areaBounds.maxX) cx = areaBounds.maxX;
        if (cy < areaBounds.minY) cy = areaBounds.minY;
        else if (cy > areaBounds.maxY) cy = areaBounds.maxY;
      }
      for (let i = 0; i < blockRects.length; i++) {
        const r = blockRects[i];
        const rx = r.x;
        const ry = r.y;
        const rw = r.width;
        const rh = r.height;
        const qx = cx < rx ? rx : cx > rx + rw ? rx + rw : cx;
        const qy = cy < ry ? ry : cy > ry + rh ? ry + rh : cy;
        const dx = cx - qx;
        const dy = cy - qy;
        const dSq = dx * dx + dy * dy;
        if (dSq < prSq) {
          if (dSq > 1e-9) {
            const d = Math.sqrt(dSq);
            cx = qx + (dx / d) * pr;
            cy = qy + (dy / d) * pr;
          } else {
            const dl = cx - rx;
            const dr = rx + rw - cx;
            const dt = cy - ry;
            const db = ry + rh - cy;
            const m = Math.min(dl, dr, dt, db);
            if (m === dl) cx = rx - pr;
            else if (m === dr) cx = rx + rw + pr;
            else if (m === dt) cy = ry - pr;
            else cy = ry + rh + pr;
          }
        }
      }
    }
    return { x: cx, y: cy };
  }

  function distToBlockers(x, y, pr, areaBounds, blockRects) {
    let best = Infinity;
    if (areaBounds) {
      const d1 = x - areaBounds.minX;
      const d2 = areaBounds.maxX - x;
      const d3 = y - areaBounds.minY;
      const d4 = areaBounds.maxY - y;
      best = d1 < d2 ? d1 : d2;
      if (d3 < best) best = d3;
      if (d4 < best) best = d4;
    }
    for (let i = 0; i < blockRects.length; i++) {
      const r = blockRects[i];
      const dx = x < r.x ? r.x - x : x > r.x + r.width ? x - (r.x + r.width) : 0;
      const dy = y < r.y ? r.y - y : y > r.y + r.height ? y - (r.y + r.height) : 0;
      const d = Math.sqrt(dx * dx + dy * dy) - pr;
      if (d < best) best = d;
    }
    return best;
  }

  function enemyStaticClearanceIdx(px, py, pr, frameOff, i) {
    const idx = frameOff + i;
    const dx = px - simX[idx];
    const dy = py - simY[idx];
    const r = simR[i];
    if (!simSq[i]) {
      return Math.sqrt(dx * dx + dy * dy) - (pr + r);
    }
    const c = simSqCos[i];
    const s = simSqSin[i];
    const rx = Math.abs(dx * c - dy * s) - r;
    const ry = Math.abs(dx * s + dy * c) - r;
    const ox = rx > 0 ? rx : 0;
    const oy = ry > 0 ? ry : 0;
    const m = rx > ry ? rx : ry;
    return Math.sqrt(ox * ox + oy * oy) + (m < 0 ? m : 0) - pr;
  }

  function segmentEnemiesClearanceFrame(px0, py0, px1, py1, pr, frame0Off, frame1Off, count, maxSenseClr) {
    let minClear = Infinity;
    const pmx = (px0 + px1) * 0.5;
    const pmy = (py0 + py1) * 0.5;

    for (let i = 0; i < count; i++) {
      const idx0 = frame0Off + i;
      const idx1 = frame1Off + i;
      const a0 = simAlive[idx0];
      const a1 = simAlive[idx1];
      if (!a0 && !a1) continue;

      const r = simR[i];
      const isSq = simSq[i];
      const rad = pr + r;
      const e0x = simX[idx0];
      const e0y = simY[idx0];
      const e1x = simX[idx1];
      const e1y = simY[idx1];

      const rx0 = px0 - e0x;
      const ry0 = py0 - e0y;
      const rx1 = px1 - e1x;
      const ry1 = py1 - e1y;
      const quickLim = rad + maxSenseClr + (isSq ? r * 0.45 : 0);

      if (
        (rx0 > quickLim && rx1 > quickLim) ||
        (rx0 < -quickLim && rx1 < -quickLim) ||
        (ry0 > quickLim && ry1 > quickLim) ||
        (ry0 < -quickLim && ry1 < -quickLim)
      ) {
        continue;
      }

      if (isSq) {
        const c = simSqCos[i];
        const s = simSqSin[i];
        let mc = Infinity;
        if (a0) {
          const ax = Math.abs(rx0 * c - ry0 * s) - r;
          const ay = Math.abs(rx0 * s + ry0 * c) - r;
          const ox = ax > 0 ? ax : 0;
          const oy = ay > 0 ? ay : 0;
          const m = ax > ay ? ax : ay;
          const d0 = Math.sqrt(ox * ox + oy * oy) + (m < 0 ? m : 0) - pr;
          if (d0 < mc) mc = d0;
        }
        if (a1) {
          const ax = Math.abs(rx1 * c - ry1 * s) - r;
          const ay = Math.abs(rx1 * s + ry1 * c) - r;
          const ox = ax > 0 ? ax : 0;
          const oy = ay > 0 ? ay : 0;
          const m = ax > ay ? ax : ay;
          const d1 = Math.sqrt(ox * ox + oy * oy) + (m < 0 ? m : 0) - pr;
          if (d1 < mc) mc = d1;
        }
        if (a0 && a1) {
          const rmx = pmx - (e0x + e1x) * 0.5;
          const rmy = pmy - (e0y + e1y) * 0.5;
          const ax = Math.abs(rmx * c - rmy * s) - r;
          const ay = Math.abs(rmx * s + rmy * c) - r;
          const ox = ax > 0 ? ax : 0;
          const oy = ay > 0 ? ay : 0;
          const m = ax > ay ? ax : ay;
          const dm = Math.sqrt(ox * ox + oy * oy) + (m < 0 ? m : 0) - pr;
          if (dm < mc) mc = dm;
        }
        if (mc < minClear) minClear = mc;
        continue;
      }

      const dvx = rx1 - rx0;
      const dvy = ry1 - ry0;
      const lenSq = dvx * dvx + dvy * dvy;
      let t = 0;
      if (lenSq > 1e-6) {
        t = -(rx0 * dvx + ry0 * dvy) / lenSq;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
      }
      const cx = rx0 + dvx * t;
      const cy = ry0 + dvy * t;
      const clr = Math.sqrt(cx * cx + cy * cy) - rad;
      if (clr < minClear) minClear = clr;
    }
    return minClear;
  }

  function buildSimFrames(enemies, count, dt, area, innerWalls) {
    const hasArea = Boolean(area && Number.isFinite(area.x) && Number.isFinite(area.y) && area.width > 0 && area.height > 0);
    const ax = hasArea ? area.x : 0;
    const ay = hasArea ? area.y : 0;
    const ax2 = hasArea ? area.x + area.width : 0;
    const ay2 = hasArea ? area.y + area.height : 0;
    const wallCount = innerWalls.length;

    for (let i = 0; i < count; i++) {
      const e = enemies[i];
      simX[i] = e.x;
      simY[i] = e.y;
      simAlive[i] = 1;
      simR[i] = e.r;
      simSq[i] = e.square ? 1 : 0;
      simSqCos[i] = e.square ? Math.cos(-e.sqAngle) : 1;
      simSqSin[i] = e.square ? Math.sin(-e.sqAngle) : 0;
      simIsProj[i] = e.isProj ? 1 : 0;
      simVx[i] = e.vx;
      simVy[i] = e.vy;
    }

    for (let k = 0; k < N_SIM_STEPS; k++) {
      const prevOff = k * MAX_SIM_ENEMIES;
      const nextOff = (k + 1) * MAX_SIM_ENEMIES;
      for (let i = 0; i < count; i++) {
        const pIdx = prevOff + i;
        const nIdx = nextOff + i;
        if (!simAlive[pIdx]) {
          simX[nIdx] = simX[pIdx];
          simY[nIdx] = simY[pIdx];
          simAlive[nIdx] = 0;
          continue;
        }

        const r = simR[i];
        const rSq = r * r;
        let vx = simVx[i];
        let vy = simVy[i];
        let nx = simX[pIdx] + vx * dt;
        let ny = simY[pIdx] + vy * dt;

        if (simIsProj[i]) {
          let dead = false;
          if (hasArea && (nx < ax || nx > ax2 || ny < ay || ny > ay2)) {
            dead = true;
          } else {
            for (let w = 0; w < wallCount; w++) {
              const wr = innerWalls[w];
              const qx = nx < wr.x ? wr.x : nx > wr.x + wr.width ? wr.x + wr.width : nx;
              const qy = ny < wr.y ? wr.y : ny > wr.y + wr.height ? wr.y + wr.height : ny;
              const dx = nx - qx;
              const dy = ny - qy;
              if (dx * dx + dy * dy < rSq) {
                dead = true;
                break;
              }
            }
          }
          simX[nIdx] = nx;
          simY[nIdx] = ny;
          simAlive[nIdx] = dead ? 0 : 1;
          continue;
        }

        if (hasArea) {
          const minX = ax + r;
          const maxX = ax2 - r;
          const minY = ay + r;
          const maxY = ay2 - r;
          if (maxX > minX) {
            if (nx < minX) {
              nx = minX + (minX - nx);
              vx = vx < 0 ? -vx : vx;
            } else if (nx > maxX) {
              nx = maxX - (nx - maxX);
              vx = vx > 0 ? -vx : vx;
            }
          }
          if (maxY > minY) {
            if (ny < minY) {
              ny = minY + (minY - ny);
              vy = vy < 0 ? -vy : vy;
            } else if (ny > maxY) {
              ny = maxY - (ny - maxY);
              vy = vy > 0 ? -vy : vy;
            }
          }
        }

        for (let w = 0; w < wallCount; w++) {
          const wr = innerWalls[w];
          const qx = nx < wr.x ? wr.x : nx > wr.x + wr.width ? wr.x + wr.width : nx;
          const qy = ny < wr.y ? wr.y : ny > wr.y + wr.height ? wr.y + wr.height : ny;
          const dx = nx - qx;
          const dy = ny - qy;
          const dSq = dx * dx + dy * dy;
          if (dSq < rSq && dSq > 1e-8) {
            const d = Math.sqrt(dSq);
            const unx = dx / d;
            const uny = dy / d;
            nx = qx + unx * r;
            ny = qy + uny * r;
            const dot = vx * unx + vy * uny;
            if (dot < 0) {
              vx -= 2 * dot * unx;
              vy -= 2 * dot * uny;
            }
          }
        }

        simX[nIdx] = nx;
        simY[nIdx] = ny;
        simAlive[nIdx] = 1;
        simVx[i] = vx;
        simVy[i] = vy;
      }
    }
  }

  function reactiveSteerAngleFrame(x, y, curAngle, frameOff, count, pr, margin, areaBounds, blockRects) {
    const fdx = Math.cos(curAngle);
    const fdy = Math.sin(curAngle);
    let sx = fdx * 2.8;
    let sy = fdy * 2.8;
    const senseR = pr + (margin > 44 ? margin : 44);

    for (let i = 0; i < count; i++) {
      const idx = frameOff + i;
      if (!simAlive[idx]) continue;
      const dx = x - simX[idx];
      const dy = y - simY[idx];
      const er = simR[i];
      const maxR = senseR + er;
      const dSq = dx * dx + dy * dy;
      if (dSq > maxR * maxR || dSq <= 1e-8) continue;
      const d = Math.sqrt(dSq);
      const clr = d - (pr + er);
      const ux = dx / d;
      const uy = dy / d;
      const forwardDot = ux * fdx + uy * fdy;
      const backScale = forwardDot < -0.25 && clr > 4 ? 0.22 : 1.0;
      const w = (clr <= 3 ? 13 : 34 / (clr > 5 ? clr : 5)) * backScale;
      sx += ux * w;
      sy += uy * w;
    }

    const wallClr = distToBlockers(x, y, pr, areaBounds, blockRects);
    if (wallClr < 18) {
      let wx = 0;
      let wy = 0;
      if (areaBounds) {
        if (x - areaBounds.minX < 18) wx += 1;
        if (areaBounds.maxX - x < 18) wx -= 1;
        if (y - areaBounds.minY < 18) wy += 1;
        if (areaBounds.maxY - y < 18) wy -= 1;
      }
      for (let i = 0; i < blockRects.length; i++) {
        const r = blockRects[i];
        const qx = x < r.x ? r.x : x > r.x + r.width ? r.x + r.width : x;
        const qy = y < r.y ? r.y : y > r.y + r.height ? r.y + r.height : y;
        const dx = x - qx;
        const dy = y - qy;
        const dSq = dx * dx + dy * dy;
        if (dSq > 1e-8) {
          const d = Math.sqrt(dSq);
          if (d - pr < 18) {
            wx += dx / d;
            wy += dy / d;
          }
        }
      }
      const wLenSq = wx * wx + wy * wy;
      if (wLenSq > 1e-8) {
        const wMag = (18 - wallClr) * 0.24 / Math.sqrt(wLenSq);
        sx += wx * wMag;
        sy += wy * wMag;
      }
    }

    if (sx * sx + sy * sy < 1e-6) return curAngle;
    return Math.atan2(sy, sx);
  }

  function computeEndOpennessFrame(x, y, pr, endOff, count, areaBounds, blockRects) {
    let open = 0;
    const probe = pr * 1.9 + 14;
    const prSq = pr * pr;
    const hasBlocks = blockRects.length > 0;

    for (let i = 0; i < 8; i++) {
      const px = x + PROBE_COS[i] * probe;
      const py = y + PROBE_SIN[i] * probe;
      if (areaBounds) {
        if (px < areaBounds.minX || px > areaBounds.maxX || py < areaBounds.minY || py > areaBounds.maxY) continue;
      }
      let blocked = false;
      if (hasBlocks) {
        for (let j = 0; j < blockRects.length; j++) {
          const r = blockRects[j];
          const qx = px < r.x ? r.x : px > r.x + r.width ? r.x + r.width : px;
          const qy = py < r.y ? r.y : py > r.y + r.height ? r.y + r.height : py;
          const dx = px - qx;
          const dy = py - qy;
          if (dx * dx + dy * dy < prSq) {
            blocked = true;
            break;
          }
        }
      }
      if (blocked) continue;
      for (let j = 0; j < count; j++) {
        if (!simAlive[endOff + j]) continue;
        const rad = pr + simR[j] + 2.5;
        const dx = px - simX[endOff + j];
        const dy = py - simY[endOff + j];
        if (Math.abs(dx) > rad + (simSq[j] ? simR[j] * 0.45 : 0) || Math.abs(dy) > rad + (simSq[j] ? simR[j] * 0.45 : 0)) {
          continue;
        }
        if (enemyStaticClearanceIdx(px, py, pr, endOff, j) <= 2.5) {
          blocked = true;
          break;
        }
      }
      if (!blocked) open++;
    }
    return open * 0.125;
  }

  function evaluateDodgeRollout(
    startX,
    startY,
    initVx,
    initVy,
    pr,
    maxSpeed,
    tps,
    frictionFactor,
    initAngle,
    initSpeedMult,
    turnOffsetRad,
    turnHoldOnly,
    straightFixed,
    dt,
    leadFrac,
    enemyCount,
    areaBounds,
    blockRects,
    margin,
    normManual,
    lastAngle,
    lastSpeedMult,
    buildPath
  ) {
    const SAFE_SKIN = 0.25;
    let x = startX;
    let y = startY;
    let vx = initVx;
    let vy = initVy;
    let curAngle = initAngle;
    const decay = frictionFactor > 0 ? Math.pow(frictionFactor, dt * tps) : 0;
    const hasBlocks = blockRects.length > 0;
    const prSq = pr * pr;
    const senseCap = margin + 45;

    let minClr = Infinity;
    let sumClr = 0;
    let minWallClr = distToBlockers(x, y, pr, areaBounds, blockRects);
    let ttc = Infinity;
    let maxPen = 0;
    const path = buildPath ? [] : null;

    // Зазор в t = 0
    for (let i = 0; i < enemyCount; i++) {
      const c = enemyStaticClearanceIdx(x, y, pr, 0, i);
      if (c < minClr) minClr = c;
    }
    if (minClr <= SAFE_SKIN) {
      ttc = 0;
      maxPen = SAFE_SKIN - minClr;
    }

    for (let k = 0; k < N_SIM_STEPS; k++) {
      let stepAngle = curAngle;
      let speedMult = initSpeedMult;

      if (k >= 2 && !straightFixed) {
        if (turnHoldOnly && k < 6) {
          speedMult = 0;
        } else if (turnOffsetRad !== 0 && k < 6) {
          stepAngle = initAngle + turnOffsetRad;
          speedMult = 1;
        } else {
          stepAngle = reactiveSteerAngleFrame(
            x,
            y,
            curAngle,
            k * MAX_SIM_ENEMIES,
            enemyCount,
            pr,
            margin,
            areaBounds,
            blockRects
          );
          speedMult = 1;
        }
      }
      curAngle = stepAngle;

      const capSpeed = maxSpeed * speedMult;
      const desVx = speedMult > 0 ? Math.cos(stepAngle) * capSpeed : 0;
      const desVy = speedMult > 0 ? Math.sin(stepAngle) * capSpeed : 0;

      // Учёт сетевой задержки (пинга) на первом шаге: пока команда летит до сервера, игрок движется по старой скорости
      let effVx = desVx;
      let effVy = desVy;
      if (k === 0 && leadFrac > 0.02) {
        const keep = leadFrac > 0.95 ? 0.95 : leadFrac;
        effVx = initVx * keep + desVx * (1 - keep);
        effVy = initVy * keep + desVy * (1 - keep);
      }

      if (decay > 0) {
        let nvx = effVx * (1 - decay) + vx * decay;
        let nvy = effVy * (1 - decay) + vy * decay;
        const clampLim = speedMult > 0 ? capSpeed : maxSpeed;
        const vSq = nvx * nvx + nvy * nvy;
        if (vSq > clampLim * clampLim) {
          const inv = clampLim / Math.sqrt(vSq);
          nvx *= inv;
          nvy *= inv;
        }
        vx = nvx;
        vy = nvy;
      } else {
        vx = effVx;
        vy = effVy;
      }

      const rawNx = x + vx * dt;
      const rawNy = y + vy * dt;
      let cx = rawNx;
      let cy = rawNy;

      if (areaBounds) {
        if (cx < areaBounds.minX) cx = areaBounds.minX;
        else if (cx > areaBounds.maxX) cx = areaBounds.maxX;
        if (cy < areaBounds.minY) cy = areaBounds.minY;
        else if (cy > areaBounds.maxY) cy = areaBounds.maxY;
      }
      if (hasBlocks) {
        for (let b = 0; b < blockRects.length; b++) {
          const r = blockRects[b];
          const qx = cx < r.x ? r.x : cx > r.x + r.width ? r.x + r.width : cx;
          const qy = cy < r.y ? r.y : cy > r.y + r.height ? r.y + r.height : cy;
          const dx = cx - qx;
          const dy = cy - qy;
          const dSq = dx * dx + dy * dy;
          if (dSq < prSq && dSq > 1e-9) {
            const d = Math.sqrt(dSq);
            cx = qx + (dx / d) * pr;
            cy = qy + (dy / d) * pr;
          }
        }
        if (areaBounds) {
          if (cx < areaBounds.minX) cx = areaBounds.minX;
          else if (cx > areaBounds.maxX) cx = areaBounds.maxX;
          if (cy < areaBounds.minY) cy = areaBounds.minY;
          else if (cy > areaBounds.maxY) cy = areaBounds.maxY;
        }
      }

      const segClr = segmentEnemiesClearanceFrame(
        x,
        y,
        cx,
        cy,
        pr,
        k * MAX_SIM_ENEMIES,
        (k + 1) * MAX_SIM_ENEMIES,
        enemyCount,
        senseCap
      );
      x = cx;
      y = cy;
      if (cx !== rawNx) vx = 0;
      if (cy !== rawNy) vy = 0;

      if (path && (k === 1 || k === 3 || k === 6 || k === N_SIM_STEPS - 1)) {
        path.push({ x, y });
      }

      if (segClr < minClr) minClr = segClr;
      const capMax = margin + 20;
      sumClr += segClr < capMax ? segClr : capMax;

      if (segClr <= SAFE_SKIN) {
        const hitTime = (k + 0.5) * dt;
        if (hitTime < ttc) ttc = hitTime;
        const pen = SAFE_SKIN - segClr;
        if (pen > maxPen) maxPen = pen;
      }

      const wClr = hasBlocks
        ? distToBlockers(x, y, pr, areaBounds, blockRects)
        : areaBounds
        ? Math.min(x - areaBounds.minX, areaBounds.maxX - x, y - areaBounds.minY, areaBounds.maxY - y)
        : Infinity;
      if (wClr < minWallClr) minWallClr = wClr;
    }

    const avgClr = sumClr / N_SIM_STEPS;
    const survived = ttc === Infinity;

    // Теперь проверка открытости конца траектории (защита от тупиков) работает ВСЕГДА для выживших веток
    const endOpen = survived
      ? computeEndOpennessFrame(x, y, pr, N_SIM_STEPS * MAX_SIM_ENEMIES, enemyCount, areaBounds, blockRects)
      : 0;

    let score = 0;
    if (survived) {
      score = 1_000_000;
      const c = Math.max(0, minClr - SAFE_SKIN);
      score += Math.min(c, 6) * 1100;
      score += Math.max(0, Math.min(c, margin) - 6) * 120;
      score += Math.max(0, c - margin) * 4;
      score += Math.min(avgClr, margin + 6) * 28;

      // Весомый бонус за свободное пространство в конце горизонта + жёсткий штраф за глухой карман
      score += endOpen * 1600;
      if (endOpen <= 0.125) score -= 2400;

      if (minWallClr < 16) {
        score -= (16 - Math.max(0, minWallClr)) * 22;
      }

      if (initSpeedMult > 0) {
        if (normManual && minClr >= margin * 0.75) {
          const align = Math.cos(initAngle) * normManual.x + Math.sin(initAngle) * normManual.y;
          score += align * 180;
        }
        if (lastAngle !== null) {
          // Плавный полный гистерезис по углу (0 при 0°, 1 при 90°, 2 при 180°)
          const turnCost = 1 - Math.cos(initAngle - lastAngle);
          const hysWeight = minClr >= 6 ? 850 : 280;
          score -= turnCost * hysWeight;
        }
      } else {
        // Гистерезис состояния STOP <-> MOVE
        score += lastSpeedMult === 0 ? 140 : -220;
      }
    } else {
      score = ttc * 20000 - maxPen * 160 + Math.max(-30, minClr) * 45;
      if (initSpeedMult > 0 && lastAngle !== null) {
        score -= (1 - Math.cos(initAngle - lastAngle)) * 120;
      }
    }

    return {
      angle: initAngle,
      speedMult: initSpeedMult,
      turnOffsetRad,
      turnHoldOnly,
      straightFixed,
      score,
      survived,
      minClr,
      endOpen,
      ttc,
      path,
      endX: x,
      endY: y
    };
  }

  function computeWindGhostDodge(player, state, manualDir = null, forceActive = false) {
    if ((!cfg.combat.autoDodge && !forceActive) || !player || !state?.entities) {
      dodgeState.lastAngle = null;
      dodgeState.lastSpeedMult = 1;
      dodgeState.wasActive = false;
      dodgeState.holdUntil = 0;
      dodgeState.lastPush = null;
      return null;
    }
    if (isEntityDowned(player) || player.isInvulnerable || player.isDeparted || player.isClinging) {
      dodgeState.lastAngle = null;
      dodgeState.lastSpeedMult = 1;
      dodgeState.wasActive = false;
      dodgeState.holdUntil = 0;
      dodgeState.lastPush = null;
      return null;
    }

    const pPos = getRenderXY(player);
    if (!Number.isFinite(pPos.x) || !Number.isFinite(pPos.y)) return null;

    const pr = Number.isFinite(player.radius) ? player.radius : 15;
    const zoneData = collectDodgeZoneData(state, pPos.x, pPos.y, pr);
    if (zoneData.inSafeZone) {
      dodgeState.lastAngle = null;
      dodgeState.lastSpeedMult = 1;
      dodgeState.wasActive = false;
      dodgeState.holdUntil = 0;
      dodgeState.lastPush = null;
      return null;
    }

    const now = performance.now();
    const tps = Number.isFinite(state.serverTickRate) && state.serverTickRate > 0 ? state.serverTickRate : 60;
    const maxSpeed =
      Number.isFinite(player.totalSpeed) && player.totalSpeed > 0
        ? player.totalSpeed
        : Number.isFinite(player.speed) && player.speed > 0
        ? player.speed
        : 150;

    // Нормализуем manualDir (исправляет диагональ √2)
    let normManual = null;
    if (manualDir && Number.isFinite(manualDir.x) && Number.isFinite(manualDir.y)) {
      const mLen = Math.hypot(manualDir.x, manualDir.y);
      if (mLen > 1e-4) {
        normManual = { x: manualDir.x / mLen, y: manualDir.y / mLen };
      }
    }

    // Сглаженная оценка собственной скорости игрока (меньше шума от рендер-интерполяции)
    if (dodgeState.selfPrev) {
      const pDt = (now - dodgeState.selfPrev.t) / 1000;
      if (pDt >= 0.008 && pDt <= 0.25) {
        const vxObs = (pPos.x - dodgeState.selfPrev.x) / pDt;
        const vyObs = (pPos.y - dodgeState.selfPrev.y) / pDt;
        if (vxObs * vxObs + vyObs * vyObs <= 1200 * 1200) {
          dodgeState.smoothPvx = dodgeState.smoothPvx * 0.45 + vxObs * 0.55;
          dodgeState.smoothPvy = dodgeState.smoothPvy * 0.45 + vyObs * 0.55;
        }
      } else if (pDt > 0.25) {
        dodgeState.smoothPvx = 0;
        dodgeState.smoothPvy = 0;
      }
    }
    dodgeState.selfPrev = { x: pPos.x, y: pPos.y, t: now };
    const pvx = dodgeState.smoothPvx;
    const pvy = dodgeState.smoothPvy;

    const margin = Math.max(4, Math.min(110, Number(cfg.combat.autoDodgeMarginPx) || 38));
    const userLookaheadSec = Math.max(0, Math.min(0.35, (Number(cfg.combat.autoDodgeLookaheadMs) || 0) / 1000));
    const horizonSec = Math.max(0.48, Math.min(0.68, 0.40 + userLookaheadSec * 0.65));
    const dt = horizonSec / N_SIM_STEPS;

    const uVx = normManual ? normManual.x * maxSpeed : pvx;
    const uVy = normManual ? normManual.y * maxSpeed : pvy;

    const searchR = Math.max(280, pr + margin + maxSpeed * horizonSec + 160);
    const searchRSq = searchR * searchR;
    const seen = new Set();
    const rawEnemies = [];
    const innerWalls = [];
    const triggered = [];
    const windObstacles = [];

    const entitiesObj = state.entities;
    for (const entKey in entitiesObj) {
      const e = entitiesObj[entKey];
      if (!e) continue;
      if (e.wall) {
        const w = Number(e.width);
        const h = Number(e.height);
        if (
          Number.isFinite(w) &&
          Number.isFinite(h) &&
          w > 0 &&
          h > 0 &&
          !((e.texture === undefined || e.texture === null) && (w === 2000 || h === 2000))
        ) {
          const ex = Number(e.x);
          const ey = Number(e.y);
          if (Number.isFinite(ex) && Number.isFinite(ey)) {
            const qx = pPos.x < ex ? ex : pPos.x > ex + w ? ex + w : pPos.x;
            const qy = pPos.y < ey ? ey : pPos.y > ey + h ? ey + h : pPos.y;
            const wdx = pPos.x - qx;
            const wdy = pPos.y - qy;
            if (wdx * wdx + wdy * wdy < searchRSq) {
              innerWalls.push({ x: ex, y: ey, width: w, height: h });
            }
          }
        }
        continue;
      }

      if (!isHarmfulEnemyForDodge(e)) continue;
      const pos = getRenderXY(e);
      if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) continue;

      seen.add(e.id);
      const rReal = Number.isFinite(e.visualRadius) ? e.visualRadius : Number(e.radius);

      let predVx = 0;
      let predVy = 0;
      let hasPredVel = false;
      if (e._pred && Number.isFinite(e._pred.vx) && Number.isFinite(e._pred.vy)) {
        predVx = e._pred.vx * tps;
        predVy = e._pred.vy * tps;
        hasPredVel = true;
      } else if (Number.isFinite(e.velocityX) && Number.isFinite(e.velocityY)) {
        predVx = e.velocityX * tps;
        predVy = e.velocityY * tps;
        hasPredVel = true;
      }

      const prev = dodgeState.velById.get(e.id);
      let vx = predVx;
      let vy = predVy;
      if (!prev) {
        dodgeState.velById.set(e.id, { x: pos.x, y: pos.y, t: now, vx, vy });
      } else {
        const edt = (now - prev.t) / 1000;
        if (edt >= 0.014) {
          const rvx = (pos.x - prev.x) / edt;
          const rvy = (pos.y - prev.y) / edt;
          const obsValid = rvx * rvx + rvy * rvy <= 1400 * 1400;

          // Мгновенный сброс EMA при резком развороте (отскок от стены)
          const bounced = hasPredVel && prev.vx * predVx + prev.vy * predVy < -25;
          if (bounced) {
            prev.vx = predVx;
            prev.vy = predVy;
          } else if (obsValid) {
            if (
              !hasPredVel ||
              e.reduced ||
              (Number(e.lavaTimeLeft) || 0) > 0 ||
              (Number(e.poisonTimeLeft) || 0) > 0 ||
              (Number(e.vengeanceTimeLeft) || 0) > 0
            ) {
              const obsBounce = prev.vx * rvx + prev.vy * rvy < -25;
              prev.vx = obsBounce ? rvx : prev.vx * 0.25 + rvx * 0.75;
              prev.vy = obsBounce ? rvy : prev.vy * 0.25 + rvy * 0.75;
            } else {
              prev.vx = predVx * 0.72 + rvx * 0.28;
              prev.vy = predVy * 0.72 + rvy * 0.28;
            }
          } else if (hasPredVel) {
            prev.vx = predVx;
            prev.vy = predVy;
          }
          prev.x = pos.x;
          prev.y = pos.y;
          prev.t = now;
        }
        vx = prev.vx;
        vy = prev.vy;
      }

      const dx = pPos.x - pos.x;
      const dy = pPos.y - pos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speedE = Math.sqrt(vx * vx + vy * vy);
      if (dist > searchR + speedE * horizonSec + rReal) continue;

      // Динамическая оценка угрозы (минимальный зазор на сближении) — быстрые встречные шары не теряются!
      const isSq = Boolean(e.square);
      const sqAngle = Number.isFinite(e.squareAngle) ? e.squareAngle : 0;
      const clr0 = dist - (pr + rReal);
      const rvxRel = vx - uVx;
      const rvyRel = vy - uVy;
      const relSq = rvxRel * rvxRel + rvyRel * rvyRel;
      let tca = 0;
      if (relSq > 1e-4) {
        tca = (dx * rvxRel + dy * rvyRel) / relSq;
        if (tca < 0) tca = 0;
        else if (tca > horizonSec) tca = horizonSec;
      }
      const futDx = dx - rvxRel * tca;
      const futDy = dy - rvyRel * tca;
      const predMinClr = Math.sqrt(futDx * futDx + futDy * futDy) - (pr + rReal);
      const threatKey = predMinClr < clr0 ? predMinClr : clr0;

      rawEnemies.push({
        x: pos.x,
        y: pos.y,
        vx,
        vy,
        r: rReal,
        square: isSq,
        sqAngle,
        isProj: Boolean(e.isEnemyProjectile),
        clr0,
        threatKey
      });

      if (clr0 < margin + 4) {
        triggered.push({ x: pos.x, y: pos.y, radius: rReal + margin });
      }
      if (clr0 < margin) {
        windObstacles.push({ x: pos.x, y: pos.y, radius: rReal + margin });
      }
    }

    for (const id of dodgeState.velById.keys()) {
      if (!seen.has(id)) dodgeState.velById.delete(id);
    }

    if (rawEnemies.length === 0) {
      dodgeState.lastAngle = null;
      dodgeState.lastSpeedMult = 1;
      dodgeState.wasActive = false;
      dodgeState.holdUntil = 0;
      dodgeState.lastPush = null;
      return null;
    }

    // Берём до 24 самых ОПАСНЫХ (близких или быстро сближающихся) врагов
    if (rawEnemies.length > MAX_SIM_ENEMIES) {
      rawEnemies.sort((a, b) => a.threatKey - b.threatKey);
      rawEnemies.length = MAX_SIM_ENEMIES;
    } else {
      rawEnemies.sort((a, b) => a.threatKey - b.threatKey);
    }
    const enemyCount = rawEnemies.length;

    const area = state?.area;
    const areaBounds =
      area && Number.isFinite(area.x) && Number.isFinite(area.y) && area.width > 2 * pr && area.height > 2 * pr
        ? {
            minX: area.x + pr,
            maxX: area.x + area.width - pr,
            minY: area.y + pr,
            maxY: area.y + area.height - pr
          }
        : null;
    const blockRects = zoneData.removalRects.length > 0 ? innerWalls.concat(zoneData.removalRects) : innerWalls;

    // Заполняем плоские буферы кадров мира [0..N_SIM_STEPS]
    buildSimFrames(rawEnemies, enemyCount, dt, area, innerWalls);

    // Пинг и проверка необходимости вмешательства (с нормальным Schmitt-гистерезисом)
    const pingMs = typeof getAvgPingMs === "function" ? getAvgPingMs(state) : 0;
    const netLeadSec = Math.max(0.015, Math.min(0.09, (pingMs * 0.5 + 10) / 1000));
    const leadFrac = Math.min(0.9, netLeadSec / dt);
    const activeMargin = dodgeState.wasActive ? margin + 10 : margin;

    let minClr0 = Infinity;
    let maxVClose = 0;
    let danger = false;
    for (let i = 0; i < enemyCount; i++) {
      const se = rawEnemies[i];
      const c = enemyStaticClearanceIdx(pPos.x, pPos.y, pr, 0, i);
      if (c < minClr0) minClr0 = c;
      const dx = pPos.x - se.x;
      const dy = pPos.y - se.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const vClose = dist > 1e-4 ? (dx * (se.vx - uVx) + dy * (se.vy - uVy)) / dist : 0;
      if (vClose > maxVClose) maxVClose = vClose;
      const dynMargin = activeMargin + (vClose > 35 ? Math.min(52, vClose * (netLeadSec + userLookaheadSec * 0.55)) : 0);
      if (c < dynMargin) {
        danger = true;
      }
    }

    if (!danger) {
      const trigHorizon = Math.max(0.10, Math.min(0.22, userLookaheadSec > 0 ? userLookaheadSec : 0.12));
      const trigSteps = Math.max(1, Math.min(N_SIM_STEPS, Math.ceil(trigHorizon / dt)));
      let simUx = pPos.x;
      let simUy = pPos.y;
      for (let k = 0; k < trigSteps; k++) {
        const nextU = clampPlayerSim(simUx + uVx * dt, simUy + uVy * dt, pr, areaBounds, blockRects);
        const segC = segmentEnemiesClearanceFrame(
          simUx,
          simUy,
          nextU.x,
          nextU.y,
          pr,
          k * MAX_SIM_ENEMIES,
          (k + 1) * MAX_SIM_ENEMIES,
          enemyCount,
          activeMargin + 6
        );
        if (segC < activeMargin) {
          danger = true;
          break;
        }
        simUx = nextU.x;
        simUy = nextU.y;
      }
    }

    // Короткое удержание активности (70мс), чтобы не было дребезга на границе margin
    if (danger) {
      dodgeState.holdUntil = now + 70;
    } else if (dodgeState.wasActive && now < dodgeState.holdUntil && minClr0 < margin + 16) {
      danger = true;
    }

    if (!danger) {
      dodgeState.lastAngle = null;
      dodgeState.lastSpeedMult = 1;
      dodgeState.wasActive = false;
      dodgeState.holdUntil = 0;
      dodgeState.lastPush = null;
      return null;
    }
    dodgeState.wasActive = true;

    // Точный wind_ghost seed (передаём только действительно близкие стены, без лагов)
    let windAngle = null;
    if (windObstacles.length > 0 && windObstacles.length <= 5) {
      const nearWallLimitSq = (pr + margin + 28) * (pr + margin + 28);
      const nearWalls = [];
      for (let i = 0; i < blockRects.length; i++) {
        const r = blockRects[i];
        const qx = pPos.x < r.x ? r.x : pPos.x > r.x + r.width ? r.x + r.width : pPos.x;
        const qy = pPos.y < r.y ? r.y : pPos.y > r.y + r.height ? r.y + r.height : pPos.y;
        const dx = pPos.x - qx;
        const dy = pPos.y - qy;
        if (dx * dx + dy * dy < nearWallLimitSq) nearWalls.push(r);
      }
      if (area && Number.isFinite(area.x) && Number.isFinite(area.y) && area.width > 0 && area.height > 0) {
        const pad = 200;
        const edgeLim = pr + margin + 20;
        if (pPos.x - area.x < edgeLim) nearWalls.push({ x: area.x - pad, y: area.y - pad, width: pad, height: area.height + pad * 2 });
        if (area.x + area.width - pPos.x < edgeLim) nearWalls.push({ x: area.x + area.width, y: area.y - pad, width: pad, height: area.height + pad * 2 });
        if (pPos.y - area.y < edgeLim) nearWalls.push({ x: area.x - pad, y: area.y - pad, width: area.width + pad * 2, height: pad });
        if (area.y + area.height - pPos.y < edgeLim) nearWalls.push({ x: area.x - pad, y: area.y + area.height, width: area.width + pad * 2, height: pad });
      }
      const wgFull = solveWindGhostPushOut(pPos.x, pPos.y, pr, windObstacles.concat(nearWalls));
      if (wgFull) {
        const dx = wgFull.x - pPos.x;
        const dy = wgFull.y - pPos.y;
        if (dx * dx + dy * dy >= 0.25) windAngle = Math.atan2(dy, dx);
      }
    }

    // Кандидаты: STOP, прошлый угол + плавные подвороты ±8°/±16°, wind_ghost, ручной вектор, щели, 24 луча
    const candidates = [{ angle: dodgeState.lastAngle ?? 0, speedMult: 0, isPrev: dodgeState.lastSpeedMult === 0 }];
    const addCand = (ang, sm, isPrev = false, force = false) => {
      if (candidates.length >= 36) return;
      const wa = windWrapAngle(ang);
      if (!force) {
        for (let i = 0; i < candidates.length; i++) {
          const c = candidates[i];
          if (c.speedMult !== sm) continue;
          let diff = Math.abs(c.angle - wa);
          if (diff > Math.PI) diff = WIND_TWO_PI - diff;
          if (diff < 0.11) return;
        }
      }
      candidates.push({ angle: wa, speedMult: sm, isPrev });
    };

    if (dodgeState.lastAngle !== null) {
      addCand(dodgeState.lastAngle, 1, dodgeState.lastSpeedMult > 0, true);
      addCand(dodgeState.lastAngle + 0.14, 1);
      addCand(dodgeState.lastAngle - 0.14, 1);
      addCand(dodgeState.lastAngle + 0.28, 1);
      addCand(dodgeState.lastAngle - 0.28, 1);
    }
    if (windAngle !== null) {
      addCand(windAngle, 1);
    }
    if (normManual) {
      addCand(Math.atan2(normManual.y, normManual.x), 1);
    }

    // Щели между 7 ближайшими опасными шарами
    const nearCount = Math.min(7, enemyCount);
    const maxGapSpan = margin * 2.5 + pr * 4;
    for (let i = 0; i < nearCount; i++) {
      const a = rawEnemies[i];
      for (let j = i + 1; j < nearCount; j++) {
        const b = rawEnemies[j];
        const centerDist = Math.hypot(b.x - a.x, b.y - a.y);
        const surfGap = centerDist - a.r - b.r;
        if (surfGap >= pr * 1.35 && surfGap <= maxGapSpan && centerDist > 1e-4) {
          const axF = a.x + a.vx * 0.10;
          const ayF = a.y + a.vy * 0.10;
          const bxF = b.x + b.vx * 0.10;
          const byF = b.y + b.vy * 0.10;
          addCand(Math.atan2((ayF + byF) * 0.5 - pPos.y, (axF + bxF) * 0.5 - pPos.x), 1);
        }
      }
    }

    for (let i = 0; i < NUM_BASE_RAYS; i++) {
      addCand(BASE_RAY_ANGLES[i], 1);
    }

    // Этап 1: оценка прямых траекторий и STOP
    const stage1 = new Array(candidates.length);
    let prevBestPlan = null;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      const plan = evaluateDodgeRollout(
        pPos.x,
        pPos.y,
        pvx,
        pvy,
        pr,
        maxSpeed,
        tps,
        zoneData.frictionFactor,
        c.angle,
        c.speedMult,
        0,
        false,
        true,
        dt,
        leadFrac,
        enemyCount,
        areaBounds,
        blockRects,
        margin,
        normManual,
        dodgeState.lastAngle,
        dodgeState.lastSpeedMult,
        false
      );
      stage1[i] = plan;
      if (c.isPrev) prevBestPlan = plan;
    }
    stage1.sort((a, b) => b.score - a.score);

    let bestPlan = stage1[0];

    // Этап 2: реактивное руление на топ-6 + обязательно на прошлом курсе
    const reactList = [];
    for (let i = 0; i < stage1.length && reactList.length < 6; i++) {
      if (stage1[i].speedMult > 0) reactList.push(stage1[i]);
    }
    if (prevBestPlan && prevBestPlan.speedMult > 0 && !reactList.includes(prevBestPlan)) {
      reactList.push(prevBestPlan);
    }

    for (let i = 0; i < reactList.length; i++) {
      const base = reactList[i];
      const rPlan = evaluateDodgeRollout(
        pPos.x,
        pPos.y,
        pvx,
        pvy,
        pr,
        maxSpeed,
        tps,
        zoneData.frictionFactor,
        base.angle,
        base.speedMult,
        0,
        false,
        false,
        dt,
        leadFrac,
        enemyCount,
        areaBounds,
        blockRects,
        margin,
        normManual,
        dodgeState.lastAngle,
        dodgeState.lastSpeedMult,
        false
      );
      if (base === prevBestPlan && rPlan.score > prevBestPlan.score) prevBestPlan = rPlan;
      if (rPlan.score > bestPlan.score) bestPlan = rPlan;
    }

    // S-манёвры (±75°) и торможение после отхода — на топ-3 + прошлый курс
    const branchOffsets = [-1.30, 1.30];
    const dogCount = Math.min(3, reactList.length);
    for (let i = 0; i < dogCount; i++) {
      const base = reactList[i];
      for (let j = 0; j < branchOffsets.length; j++) {
        const plan = evaluateDodgeRollout(
          pPos.x,
          pPos.y,
          pvx,
          pvy,
          pr,
          maxSpeed,
          tps,
          zoneData.frictionFactor,
          base.angle,
          base.speedMult,
          branchOffsets[j],
          false,
          false,
          dt,
          leadFrac,
          enemyCount,
          areaBounds,
          blockRects,
          margin,
          normManual,
          dodgeState.lastAngle,
          dodgeState.lastSpeedMult,
          false
        );
        if (plan.score > bestPlan.score) bestPlan = plan;
      }
      const brakePlan = evaluateDodgeRollout(
        pPos.x,
        pPos.y,
        pvx,
        pvy,
        pr,
        maxSpeed,
        tps,
        zoneData.frictionFactor,
        base.angle,
        base.speedMult,
        0,
        true,
        false,
        dt,
        leadFrac,
        enemyCount,
        areaBounds,
        blockRects,
        margin,
        normManual,
        dodgeState.lastAngle,
        dodgeState.lastSpeedMult,
        false
      );
      if (brakePlan.score > bestPlan.score) bestPlan = brakePlan;
    }

    if (!bestPlan) {
      dodgeState.lastAngle = null;
      dodgeState.lastSpeedMult = 1;
      dodgeState.wasActive = false;
      dodgeState.lastPush = null;
      return null;
    }

    // Анти-джиттер (удержание плана): если прошлый курс всё ещё безопасен и не ведёт в тупик,
    // не прыгаем резко на большой угол ради микроскопической выгоды
    if (
      prevBestPlan &&
      prevBestPlan.survived &&
      prevBestPlan.minClr >= Math.min(margin * 0.55, 14) &&
      prevBestPlan.endOpen > 0.125 &&
      bestPlan !== prevBestPlan
    ) {
      const sameMode = (prevBestPlan.speedMult > 0) === (bestPlan.speedMult > 0);
      const da = sameMode && bestPlan.speedMult > 0 ? Math.abs(windAngleDiffSigned(bestPlan.angle, prevBestPlan.angle)) : Math.PI;
      if (da > 0.45 && bestPlan.score - prevBestPlan.score < 950) {
        bestPlan = prevBestPlan;
      }
    }

    // Верифицированное сглаживание поворота: сглаживаем ТОЛЬКО если сглаженный курс проверенно безопасен
    let outAngle = bestPlan.angle;
    let outSpeedMult = bestPlan.speedMult;
    if (outSpeedMult > 0 && dodgeState.lastAngle !== null && minClr0 > 5 && bestPlan.survived) {
      const da = windAngleDiffSigned(outAngle, dodgeState.lastAngle);
      const absDa = Math.abs(da);
      if (absDa > 0.04 && absDa < 1.15) {
        const blendFactor = maxVClose > 60 ? 0.65 : 0.45;
        const candAngle = windWrapAngle(dodgeState.lastAngle + da * blendFactor);
        const checkSmooth = evaluateDodgeRollout(
          pPos.x,
          pPos.y,
          pvx,
          pvy,
          pr,
          maxSpeed,
          tps,
          zoneData.frictionFactor,
          candAngle,
          outSpeedMult,
          bestPlan.turnOffsetRad,
          bestPlan.turnHoldOnly,
          bestPlan.straightFixed,
          dt,
          leadFrac,
          enemyCount,
          areaBounds,
          blockRects,
          margin,
          normManual,
          dodgeState.lastAngle,
          dodgeState.lastSpeedMult,
          cfg.combat.autoDodgeVisual
        );
        if (checkSmooth.survived && checkSmooth.minClr >= Math.min(bestPlan.minClr * 0.85, margin * 0.8)) {
          outAngle = candAngle;
          bestPlan = checkSmooth;
        }
      }
    }

    if (cfg.combat.autoDodgeVisual && !bestPlan.path) {
      bestPlan = evaluateDodgeRollout(
        pPos.x,
        pPos.y,
        pvx,
        pvy,
        pr,
        maxSpeed,
        tps,
        zoneData.frictionFactor,
        outAngle,
        outSpeedMult,
        bestPlan.turnOffsetRad,
        bestPlan.turnHoldOnly,
        bestPlan.straightFixed,
        dt,
        leadFrac,
        enemyCount,
        areaBounds,
        blockRects,
        margin,
        normManual,
        dodgeState.lastAngle,
        dodgeState.lastSpeedMult,
        true
      );
    }

    dodgeState.lastSpeedMult = outSpeedMult;
    if (outSpeedMult > 0) dodgeState.lastAngle = outAngle;

    if (triggered.length === 0) {
      for (let i = 0; i < nearCount && i < 4; i++) {
        triggered.push({ x: rawEnemies[i].x, y: rawEnemies[i].y, radius: rawEnemies[i].r + margin });
      }
    }

    const res = {
      px: pPos.x,
      py: pPos.y,
      x: bestPlan.endX,
      y: bestPlan.endY,
      angle: outAngle,
      speedMult: outSpeedMult,
      path: bestPlan.path,
      minClr: bestPlan.minClr,
      survived: bestPlan.survived,
      triggered
    };
    dodgeState.lastPush = res;
    return res;
  }

  function drawAutoDodgeOnCanvas(player, state, ctx, camera) {
    if (!cfg.combat.autoDodge || !cfg.combat.autoDodgeVisual || !ctx || !camera) return;
    const p = dodgeState.lastPush;
    if (!p) return;

    ctx.save();
    for (const d of p.triggered) {
      const ex = camera.getX(d.x);
      const ey = camera.getY(d.y);
      const er = Math.max(4, camera.toScale(d.radius));
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(157, 227, 198, 0.38)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const px = camera.getX(p.px);
    const py = camera.getY(p.py);

    if (p.speedMult === 0) {
      ctx.beginPath();
      ctx.arc(px, py, Math.max(8, camera.toScale(18)), 0, Math.PI * 2);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.2;
      ctx.stroke();
    } else if (Array.isArray(p.path) && p.path.length > 0) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let i = 0; i < p.path.length; i++) {
        ctx.lineTo(camera.getX(p.path[i].x), camera.getY(p.path[i].y));
      }
      ctx.strokeStyle = p.survived ? "#9de3c6" : "#fb7185";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      const lastPt = p.path[p.path.length - 1];
      ctx.beginPath();
      ctx.arc(camera.getX(lastPt.x), camera.getY(lastPt.y), Math.max(3.5, camera.toScale(5)), 0, Math.PI * 2);
      ctx.fillStyle = p.survived ? "#9de3c6" : "#fb7185";
      ctx.fill();
    }

    ctx.restore();
  }

  const followState = {
    targetId: null,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    vx: 0,
    vy: 0,
    areaKey: "",
    lastSeenPos: null,
    lastSeenAt: 0,
    portalTarget: null,
    lastDraw: null
  };

  function getAreaKey(state) {
    const a = state?.area;
    if (!a) return "";
    return `${a.regionName || ""}:${a.index ?? ""}:${a.name || ""}:${a.x ?? 0},${a.y ?? 0}`;
  }

  function findNearestPortalForFollow(state, refPos) {
    const rawZones = state?.area?.zones;
    const zones = rawZones ? (typeof rawZones.list === "function" ? rawZones.list() : rawZones) : null;
    if (!Array.isArray(zones) || !refPos) return null;

    let best = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (!z || (z.type !== 2 && z.type !== 5)) continue; // EXIT_ZONE = 2, TELEPORT_ZONE = 5
      const x = Number(z.x);
      const y = Number(z.y);
      const w = Number(z.width);
      const h = Number(z.height);
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)) continue;
      const qx = refPos.x < x ? x : refPos.x > x + w ? x + w : refPos.x;
      const qy = refPos.y < y ? y : refPos.y > y + h ? y + h : refPos.y;
      const dx = refPos.x - qx;
      const dy = refPos.y - qy;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = { x: x + w * 0.5, y: y + h * 0.5, distSq: dSq };
      }
    }
    if (!best || best.distSq > 340 * 340) return null;
    return best;
  }

  function findFollowTarget(localP, state) {
    const want = String(cfg.combat.autoFollowTarget || "").trim().toLowerCase();
    if (!want || !state?.entities) return null;
    let prefixMatch = null;
    const ents = state.entities;
    for (const k in ents) {
      const e = ents[k];
      if (!e || e === localP || e.isEnemy || typeof e.name !== "string") continue;
      if (!Number.isFinite(e.x) || !Number.isFinite(e.y)) continue;
      const nm = e.name.trim().toLowerCase();
      if (!nm) continue;
      if (nm === want) return e;
      if (!prefixMatch && nm.startsWith(want)) prefixMatch = e;
    }
    return prefixMatch;
  }

  function computeAutoFollowMove(localP, state) {
    if (!cfg.combat.autoFollow || !localP || !state?.entities) {
      followState.lastDraw = null;
      followState.portalTarget = null;
      followState.lastSeenPos = null;
      return null;
    }
    if (localP.isClinging || isEntityDowned(localP) || localP.isDeparted) {
      followState.lastDraw = null;
      return null;
    }

    const pPos = getRenderXY(localP);
    if (!Number.isFinite(pPos.x) || !Number.isFinite(pPos.y)) {
      followState.lastDraw = null;
      return null;
    }

    const now = performance.now();
    const curAreaKey = getAreaKey(state);
    if (followState.areaKey && curAreaKey && curAreaKey !== followState.areaKey) {
      // Перешли на новую арену/карту — сбрасываем старый портал и ждём цель здесь
      followState.portalTarget = null;
      followState.lastSeenPos = null;
      followState.lastSeenAt = 0;
      followState.targetId = null;
    }
    followState.areaKey = curAreaKey;

    const target = findFollowTarget(localP, state);
    if (!target) {
      // Если игрок исчез с текущей арены у портала/выхода — идём в этот портал за ним
      if (followState.lastSeenPos && now - followState.lastSeenAt < 10000) {
        if (!followState.portalTarget) {
          followState.portalTarget = findNearestPortalForFollow(state, followState.lastSeenPos);
        }
        const pt = followState.portalTarget;
        if (pt) {
          const dxp = pt.x - pPos.x;
          const dyp = pt.y - pPos.y;
          const dp = Math.hypot(dxp, dyp);
          const ang = Math.atan2(dyp, dxp);
          followState.lastDraw = { px: pPos.x, py: pPos.y, tx: pt.x, ty: pt.y, name: "PORTAL" };
          return {
            mouse: { x: Math.round(Math.cos(ang) * 1000), y: Math.round(Math.sin(ang) * 1000) },
            dir: dp > 1e-4 ? { x: dxp / dp, y: dyp / dp } : null,
            angle: ang
          };
        }
      }
      followState.lastDraw = null;
      return null;
    }

    const tPos = getRenderXY(target);
    if (!Number.isFinite(tPos.x) || !Number.isFinite(tPos.y)) {
      followState.lastDraw = null;
      return null;
    }

    followState.lastSeenPos = { x: tPos.x, y: tPos.y };
    followState.lastSeenAt = now;
    followState.portalTarget = null;
    const tps = Number.isFinite(state.serverTickRate) && state.serverTickRate > 0 ? state.serverTickRate : 60;
    const maxSpeed =
      Number.isFinite(localP.totalSpeed) && localP.totalSpeed > 0
        ? localP.totalSpeed
        : Number.isFinite(localP.speed) && localP.speed > 0
        ? localP.speed
        : 150;

    if (followState.targetId !== target.id) {
      followState.targetId = target.id;
      followState.lastX = tPos.x;
      followState.lastY = tPos.y;
      followState.lastT = now;
      followState.vx = Number.isFinite(target.velocityX) ? target.velocityX * tps : 0;
      followState.vy = Number.isFinite(target.velocityY) ? target.velocityY * tps : 0;
    } else {
      const dt = (now - followState.lastT) / 1000;
      if (dt >= 0.012 && dt <= 0.25) {
        const rvx = (tPos.x - followState.lastX) / dt;
        const rvy = (tPos.y - followState.lastY) / dt;
        if (rvx * rvx + rvy * rvy <= 1200 * 1200) {
          followState.vx = followState.vx * 0.35 + rvx * 0.65;
          followState.vy = followState.vy * 0.35 + rvy * 0.65;
        }
        followState.lastX = tPos.x;
        followState.lastY = tPos.y;
        followState.lastT = now;
      } else if (dt > 0.25) {
        followState.lastX = tPos.x;
        followState.lastY = tPos.y;
        followState.lastT = now;
        followState.vx = 0;
        followState.vy = 0;
      }
    }

    const pingMs = typeof getAvgPingMs === "function" ? getAvgPingMs(state) : 0;
    const leadSec = Math.min(0.08, (pingMs * 0.35 + 15) / 1000);
    const aimX = tPos.x + followState.vx * leadSec;
    const aimY = tPos.y + followState.vy * leadSec;

    const dx = aimX - pPos.x;
    const dy = aimY - pPos.y;
    const dist = Math.hypot(dx, dy);
    const stopDist = Math.max(0, Math.min(120, Number(cfg.combat.autoFollowDistPx) || 0));
    const gap = dist - stopDist;

    let mouse;
    let angle = 0;
    if (gap <= 2.5) {
      const tSpeed = Math.hypot(followState.vx, followState.vy);
      if (tSpeed > 18 && maxSpeed > 0) {
        angle = Math.atan2(followState.vy, followState.vx);
        const mag = Math.min(1000, Math.max(15, Math.round((tSpeed / maxSpeed) * 150)));
        mouse = { x: Math.round(Math.cos(angle) * mag), y: Math.round(Math.sin(angle) * mag) };
      } else {
        mouse = { x: 0, y: 0 };
      }
    } else {
      angle = Math.atan2(dy, dx);
      const mag = gap < 22 ? Math.max(14, Math.min(150, Math.round((gap / 22) * 150))) : 1000;
      mouse = { x: Math.round(Math.cos(angle) * mag), y: Math.round(Math.sin(angle) * mag) };
    }

    followState.lastDraw = {
      px: pPos.x,
      py: pPos.y,
      tx: tPos.x,
      ty: tPos.y,
      name: target.name
    };

    return {
      mouse,
      dir: dist > 1e-4 ? { x: dx / dist, y: dy / dist } : null,
      angle
    };
  }

  function drawAutoFollowOnCanvas(ctx, camera) {
    if (!cfg.combat.autoFollow || !cfg.combat.autoFollowVisual || !ctx || !camera) return;
    const f = followState.lastDraw;
    if (!f) return;

    const px = camera.getX(f.px);
    const py = camera.getY(f.py);
    const tx = camera.getX(f.tx);
    const ty = camera.getY(f.ty);

    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.moveTo(px, py);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(tx, ty, Math.max(7, camera.toScale(18)), 0, Math.PI * 2);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  const autoParryState = {
    prevPos: null,
    vx: 0,
    vy: 0
  };

  function isLeonoParryReady(player, state) {
    if (!player || isEntityDowned(player) || player.isInvulnerable || player.isDeparted || player.parryActivated) {
      return false;
    }
    const a1 = player.abilityOne || state?.heroInfoCard?.abilityOne;
    const isLeono = player.heroType === 16 || a1?.abilityType === 66 || a1?.name === "Parry";
    if (!isLeono || !a1 || a1.locked || a1.disabled || player.abilityRemoved) return false;
    if (Number(a1.cooldown) > 0) return false;
    if (Number.isFinite(a1.energyCost) && Number.isFinite(player.energy) && player.energy < a1.energyCost) {
      return false;
    }
    return true;
  }

  function pointToSquareDist(dx, dy, r, sqAngle) {
    const c = Math.cos(-sqAngle);
    const s = Math.sin(-sqAngle);
    const rx = Math.abs(dx * c - dy * s) - r;
    const ry = Math.abs(dx * s + dy * c) - r;
    const ox = rx > 0 ? rx : 0;
    const oy = ry > 0 ? ry : 0;
    const m = rx > ry ? rx : ry;
    return Math.sqrt(ox * ox + oy * oy) + (m < 0 ? m : 0);
  }

  function shouldTriggerAutoParry(player, state) {
    if (!isLeonoParryReady(player, state) || !state?.entities) return false;
    const px = Number.isFinite(player.x) ? player.x : getRenderXY(player).x;
    const py = Number.isFinite(player.y) ? player.y : getRenderXY(player).y;
    if (!Number.isFinite(px) || !Number.isFinite(py)) return false;

    const pr = Number.isFinite(player.radius) ? player.radius : 15;
    const zoneData = collectDodgeZoneData(state, px, py, pr);
    if (zoneData.inSafeZone) return false;

    const area = state.area;
    const rawZones = area?.zones;
    const areaZones = rawZones ? (typeof rawZones.list === "function" ? rawZones.list() : rawZones) : null;
    const safeZones = [];
    if (Array.isArray(areaZones)) {
      for (let i = 0; i < areaZones.length; i++) {
        const z = areaZones[i];
        if (z && z.type === 4) safeZones.push(z);
      }
    }
    const isInSafeZone = (x, y) => {
      for (let i = 0; i < safeZones.length; i++) {
        const z = safeZones[i];
        if (x >= z.x && x <= z.x + z.width && y >= z.y && y <= z.y + z.height) return true;
      }
      return false;
    };

    const tps = Number.isFinite(state.serverTickRate) && state.serverTickRate > 0 ? state.serverTickRate : 60;
    const maxSpeed =
      Number.isFinite(player.totalSpeed) && player.totalSpeed > 0
        ? player.totalSpeed
        : Number.isFinite(player.speed) && player.speed > 0
        ? player.speed
        : 150;

    let pvx = 0;
    let pvy = 0;
    if (Number.isFinite(player._pred?.vx) && Number.isFinite(player._pred?.vy)) {
      pvx = player._pred.vx * tps;
      pvy = player._pred.vy * tps;
    } else if (state.mouseDown && Number.isFinite(state.mouseDown.x) && Number.isFinite(state.mouseDown.y)) {
      const md = Math.hypot(state.mouseDown.x, state.mouseDown.y);
      if (md > 8) {
        const scale = Math.min(1, md / 150);
        pvx = (state.mouseDown.x / md) * maxSpeed * scale;
        pvy = (state.mouseDown.y / md) * maxSpeed * scale;
      }
    }

    const pingMs = typeof getAvgPingMs === "function" ? getAvgPingMs(state) : 0;
    const leadSec = Math.max(0.025, Math.min(0.095, (pingMs * 0.5 + 18) / 1000));
    const hitTol = cfg.combat.autoDodge ? 0.5 : 0.9;

    const ents = state.entities;
    for (const k in ents) {
      const e = ents[k];
      if (!isHarmfulEnemyForDodge(e)) continue;
      const ex = Number.isFinite(e.x) ? e.x : getRenderXY(e).x;
      const ey = Number.isFinite(e.y) ? e.y : getRenderXY(e).y;
      if (!Number.isFinite(ex) || !Number.isFinite(ey)) continue;
      const er = Number.isFinite(e.visualRadius) ? e.visualRadius : Number(e.radius);
      const rad = pr + er;

      const dx = px - ex;
      const dy = py - ey;
      if (Math.abs(dx) > rad + 120 || Math.abs(dy) > rad + 120) continue;

      const isSq = Boolean(e.square);
      const sqAngle = Number.isFinite(e.squareAngle) ? e.squareAngle : 0;

      const clr0 = isSq
        ? pointToSquareDist(dx, dy, er, sqAngle) - pr
        : Math.hypot(dx, dy) - rad;
      if (clr0 <= 0.8) return true;

      let evx = 0;
      let evy = 0;
      if (e._pred && Number.isFinite(e._pred.vx) && Number.isFinite(e._pred.vy)) {
        evx = e._pred.vx * tps;
        evy = e._pred.vy * tps;
      } else if (Number.isFinite(e.velocityX) && Number.isFinite(e.velocityY)) {
        evx = e.velocityX * tps;
        evy = e.velocityY * tps;
      } else {
        const tracked = dodgeState.velById.get(e.id);
        if (tracked) {
          evx = tracked.vx;
          evy = tracked.vy;
        }
      }

      const rvx = pvx - evx;
      const rvy = pvy - evy;
      const relSq = rvx * rvx + rvy * rvy;
      if (relSq <= 25) continue;

      // Обязательно проверяем, что сейчас идёт реальное сближение (dx*rvx + dy*rvy < 0)
      const approachDot = dx * rvx + dy * rvy;
      if (approachDot >= 0) continue;

      let tStar = -approachDot / relSq;
      if (tStar <= 0) continue;
      if (tStar > leadSec) tStar = leadSec;

      const futPx = px + pvx * tStar;
      const futPy = py + pvy * tStar;
      if (safeZones.length > 0 && isInSafeZone(futPx, futPy)) continue;

      const fdx = dx + rvx * tStar;
      const fdy = dy + rvy * tStar;
      const minClr = isSq
        ? pointToSquareDist(fdx, fdy, er, sqAngle) - pr
        : Math.hypot(fdx, fdy) - rad;
      if (minClr <= hitTol) return true;
    }
    return false;
  }

  const tasVictoryBot = (() => {
  const CONFIG = {
    enabled: false,
    panelVisible: true,
    drawDebug: true,
    safetyMarginPx: 11,
    lookaheadMs: 520,
    ply1Ticks: 5, // 1-й шаг: 5 тиков (~165 мс) точного выбора вектора
    ply2BranchCount: 12, // до 12 выживших в Ply-1 веток проверяют 9 манёвров отхода на шаге 2
    compensateLatency: true,
    maxLatencyCompTicks: 2.5,
    safeZoneGateMarginPx: 11,
    candidateAngles: 24,
    maxActiveThreats: 36,
    maxActiveAuras: 10,
    gridCellSize: 24,
    pathRefreshMs: 280,
    defaultPlayerSpeedPxPerSec: 210,
    defaultPlayerRadius: 15,
    tpSaturationDist: 150,
    collectPellets: true,
    pelletMaxSpeedStat: 510, // 510 / 30 = 17.0 в legacySpeedUnits
    pelletSearchRadius: 250,
    pelletMaxSideOffset: 160,
    autoCandy: true,
    autoSpeedAbilities: true,
    autoEmergencyShields: true,
    toggleKey: "F7",
    panelKey: "F6",
  };

  const ZONE_TYPES = {
    ACTIVE: 0,
    DUMMY: 1,
    EXIT: 2,
    REMOVAL: 3,
    SAFE: 4,
    TELEPORT: 5,
    VICTORY: 6,
  };

  const ENTITY_PELLET = 121;
  const ENTITY_SWEET_TOOTH_ITEM = 216;

  const ABILITY_TYPE = {
    DEPART: 15,
    FLOW: 29,
    HARDEN: 40,
    NIGHT: 61,
    PARRY: 66,
    SHIFT: 89,
    SUGAR_RUSH: 103,
    SWEET_TOOTH: 106,
  };

  const ABILITY_KEY = {
    ONE: 1,
    THREE: 2,
    TWO: 3,
  };

  const SLOW_AURA_MULT = {
    20: 0.15, // ENEMY_FREEZING_EFFECT
    30: 0.7, // ENEMY_SLOWING_EFFECT
    33: 0.8, // ENEMY_WITHERING_EFFECT
  };

  // Веса аур: заметно слабее смертельного столкновения (-12000+), но сильнее прогресса к цели,
  // чтобы бот не влезал в парализующие Freezing (0.15x) и смертельные лужи без острой нужды
  const HAZARD_AURA_WEIGHT = {
    20: 420,
    14: 340,
    22: 240,
    31: 220,
    30: 150,
    19: 140,
    25: 130,
    17: 120,
    29: 95,
    33: 90,
    16: 85,
  };

  const MOVE_KEY_SET = new Set([5, 6, 7, 9, 10, 11, 19, 20]);

  // Предвыделенные временные точки для Ply 1 (0..5 тиков) и Ply 2 (5..15.5 тиков)
  const PLY1_TICKS = [1, 2, 3.5, 5];
  const PLY2_TICKS = [7, 9.5, 12.5, 15.5];
  const ALL_TICKS = [0, 1, 2, 3.5, 5, 7, 9.5, 12.5, 15.5];
  const NUM_TIME_PTS = ALL_TICKS.length; // 9 точек = 8 интервалов непрерывного swept-поиска

  const runtime = {
    hookedProtos: new WeakSet(),
    hookedStates: new WeakSet(),
    hookedKeys: new WeakSet(),
    manualMouseByState: new WeakMap(),
    botMouseByState: new WeakMap(),
    suppressMoveKeysByState: new WeakMap(),
    abilityPulseByState: new WeakMap(),
    lastAbilityPulseMs: new Map(),
    justDroppedCandyUntilMs: 0,
    prevEntityPos: new Map(),
    lastPrunePkt: 0,
    prevPlayerPos: null,
    playerVel: { vx: 0, vy: 0 },
    lastCmdVel: { vx: 0, vy: 0 },
    curAreaKey: null,
    prevAreaKey: null,
    visitedAreaKeys: new Set(),
    cachedGrid: null,
    cachedPath: { sig: "", timeMs: 0, path: [] },
    cachedTarget: { sig: "", target: null },
    cachedCandidateTable: null,
    cachedCandidateAngles: 0,
    lastChosenAngle: null,
    lastSolveMs: 0,
    lastStatus: "OFF",
    lastAreaLabel: "--",
    lastGoalLabel: "--",
    lastGoalDist: Infinity,
    lastTotalEnemies: 0,
    lastThreatCount: 0,
    lastNearestClearance: Infinity,
    lastTtcMs: Infinity,
    lastDecision: null,
    lastActiveThreats: [],
    lastTargetPellet: null,
    lastTargetCandy: null,
    lastPelletCount: 0,
    lastSpeedDisplay: 0,
    lastCandyBuffSec: 0,
    lastPath: [],
    lastTargetRect: null,
    runStartMs: 0,
    stuckCheck: { x: 0, y: 0, sinceMs: 0, nudgeTicks: 0, nudgeAngle: 0 },
  };

  const MAX_BUF_THREATS = 64;
  const threatBuf = {
    count: 0,
    kind: new Uint8Array(MAX_BUF_THREATS), // 0 = circle, 1 = square, 2 = segment
    radius: new Float32Array(MAX_BUF_THREATS),
    padPerTick: new Float32Array(MAX_BUF_THREATS),
    activateTick: new Float32Array(MAX_BUF_THREATS),
    ax: new Float32Array(MAX_BUF_THREATS),
    ay: new Float32Array(MAX_BUF_THREATS),
    bx: new Float32Array(MAX_BUF_THREATS),
    by: new Float32Array(MAX_BUF_THREATS),
    px: new Float32Array(MAX_BUF_THREATS * NUM_TIME_PTS),
    py: new Float32Array(MAX_BUF_THREATS * NUM_TIME_PTS),
    ticks: new Float32Array(NUM_TIME_PTS),
  };

  const MAX_BUF_AURAS = 12;
  const auraBuf = {
    count: 0,
    radius: new Float32Array(MAX_BUF_AURAS),
    weight: new Float32Array(MAX_BUF_AURAS),
    slowMult: new Float32Array(MAX_BUF_AURAS),
    px: new Float32Array(MAX_BUF_AURAS * NUM_TIME_PTS),
    py: new Float32Array(MAX_BUF_AURAS * NUM_TIME_PTS),
  };

  // =========================================================================
  // 4. Зоны, арея, карта и выбор цели до Victory
  // =========================================================================
  function getActiveArea(gs) {
    return gs.predictedArea && gs.predictedAreaEntity ? gs.predictedAreaEntity : gs.area;
  }

  function getZoneList(area) {
    if (!area || !area.zones) return [];
    if (typeof area.zones.list === "function") return area.zones.list();
    return Array.isArray(area.zones) ? area.zones : [];
  }

  function getAreaKey(area) {
    if (!area) return null;
    const reg = area.regionName || area.region_name || "";
    const idPart =
      area.index !== undefined && area.index !== null
        ? `idx:${area.index}`
        : `pos:${Math.round(area.x || 0)},${Math.round(area.y || 0)}`;
    return `${reg}|${idPart}`;
  }

  function pointInRect(x, y, r) {
    return x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;
  }

  function circleIntersectsRect(cx, cy, radius, rect) {
    const nx = cx < rect.x ? rect.x : cx > rect.x + rect.width ? rect.x + rect.width : cx;
    const ny = cy < rect.y ? rect.y : cy > rect.y + rect.height ? rect.y + rect.height : cy;
    const dx = cx - nx;
    const dy = cy - ny;
    return dx * dx + dy * dy <= radius * radius;
  }

  function closestEntryPointInZone(zone, meX, meY, meRadius) {
    const insetX = Math.min(22, zone.width * 0.4);
    const insetY = Math.min(22, zone.height * 0.4);
    const minX = zone.x + insetX;
    const maxX = zone.x + zone.width - insetX;
    const minY = zone.y + Math.max(insetY, Math.min(meRadius + 2, zone.height * 0.35));
    const maxY = zone.y + zone.height - Math.max(insetY, Math.min(meRadius + 2, zone.height * 0.35));
    return {
      x: maxX >= minX ? Math.max(minX, Math.min(meX, maxX)) : zone.x + zone.width / 2,
      y: maxY >= minY ? Math.max(minY, Math.min(meY, maxY)) : zone.y + zone.height / 2,
    };
  }

  function isZoneAccessible(zone, gs, me) {
    const reqs = zone && zone.requirements;
    if (!reqs || !Array.isArray(reqs) || reqs.length === 0) return true;
    const hi = gs && gs.highestAreaAchieved;
    for (let i = 0; i < reqs.length; i++) {
      const r = reqs[i];
      if (!r) continue;
      if (r === "inaccessible" || r === "cybot_not_defeated" || r === "cybot_hard_mode_not_defeated") {
        return false;
      }
      if (r === "has_crystal" && (!me || !me.crystal)) return false;
      if (r === "has_amulet" && (!me || !me.ghost)) return false;
      if (r === "void_locked" && (!me || !me.voidLocked)) return false;
      if (r === "abyss_completed" && (!hi || (hi["Ancient Abyss"] || 0) < 40)) return false;
      if (r === "mansion_discovered" && (!hi || (hi["Haunted Halls"] || 0) < 16)) return false;
      if (r === "crystal_unlocked" && (!hi || (hi["Sparkling Shrine"] || 0) < 42)) return false;
      if (r === "amulet_unlocked" && (!hi || (hi["Ominous Occult"] || 0) < 18)) return false;
      if (r === "complete_research_lab" && (!hi || (hi["Lonely Laboratory"] || 0) < 41)) return false;
      if (r === "cyber_castle_defeated" && (!hi || (hi["Cyber Castle"] || 0) < 15)) return false;
      if (r.startsWith("highest_area_greater_than:")) {
        const parts = r.split(":");
        if (parts.length === 3) {
          const reqVal = parseInt(parts[2], 10);
          if (!hi || (hi[parts[1]] || 0) <= reqVal) return false;
        }
      }
    }
    return true;
  }

  function findMapAreaAt(mapAreas, x, y, currentArea) {
    if (!Array.isArray(mapAreas) || mapAreas.length === 0) return null;
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < mapAreas.length; i++) {
      const a = mapAreas[i];
      if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.width)) continue;
      if (
        currentArea &&
        ((a.index !== undefined && currentArea.index !== undefined && a.index === currentArea.index) ||
          (a.x === currentArea.x && a.y === currentArea.y))
      ) {
        continue;
      }
      const nx = Math.max(a.x, Math.min(x, a.x + a.width));
      const ny = Math.max(a.y, Math.min(y, a.y + a.height));
      const d = Math.hypot(x - nx, y - ny);
      if (d < bestDist) {
        bestDist = d;
        best = a;
        if (d === 0) break;
      }
    }
    return bestDist <= 200 ? best : null;
  }

  function selectTargetZone(gs, me, area, zones, meX, meY, meRadius = 15) {
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (z && z.type === ZONE_TYPES.VICTORY) {
        const pt = closestEntryPointInZone(z, meX, meY, meRadius);
        return {
          zone: z,
          kind: "VICTORY",
          goalX: pt.x,
          goalY: pt.y,
          inGoal: pointInRect(meX, meY, z),
        };
      }
    }

    const cachedSig = `${getAreaKey(area)}|${zones.length}`;
    if (runtime.cachedTarget.sig === cachedSig && runtime.cachedTarget.target) {
      const ct = runtime.cachedTarget.target;
      const pt = closestEntryPointInZone(ct.zone, meX, meY, meRadius);
      return {
        ...ct,
        goalX: pt.x,
        goalY: pt.y,
      };
    }

    const mapAreas = gs && gs.map && Array.isArray(gs.map.areas) ? gs.map.areas : null;
    const curIndex = Number.isFinite(area?.index) ? area.index : null;
    const curNumber = Number.isFinite(area?.number) ? area.number : null;
    const safeZones = zones.filter((z) => z && z.type === ZONE_TYPES.SAFE);
    const primarySafe = safeZones[0] || null;

    let bestExit = null;
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (!z || (z.type !== ZONE_TYPES.EXIT && z.type !== ZONE_TYPES.TELEPORT)) continue;
      if (!isZoneAccessible(z, gs, me)) continue;

      const zx = z.x + z.width / 2;
      const zy = z.y + z.height / 2;
      const tx = z.translate ? z.translate.x : z.translateX ?? 0;
      const ty = z.translate ? z.translate.y : z.translateY ?? 0;
      const destArea = findMapAreaAt(mapAreas, zx + tx, zy + ty, area);
      const destKey = destArea ? getAreaKey(destArea) : null;

      let priority = 0;
      if (destArea && curIndex !== null && Number.isFinite(destArea.index)) {
        if (destArea.index > curIndex) priority += 10000 + (destArea.index - curIndex) * 10;
        else if (destArea.index < curIndex) priority -= 10000;
      } else if (destArea && curNumber !== null && Number.isFinite(destArea.number)) {
        if (destArea.number > curNumber) priority += 9000;
        else if (destArea.number < curNumber) priority -= 9000;
      }

      if (destArea && destArea.victoryArea) priority += 5000;
      if (destKey && runtime.prevAreaKey && destKey === runtime.prevAreaKey) priority -= 20000;
      else if (destKey && runtime.visitedAreaKeys.has(destKey)) priority -= 2500;
      if (z.type === ZONE_TYPES.EXIT) priority += 500;
      if (tx > 0) priority += 120;
      else if (tx < 0) priority -= 120;

      if (primarySafe) {
        const sx = primarySafe.x + primarySafe.width / 2;
        const sy = primarySafe.y + primarySafe.height / 2;
        priority += Math.min(400, Math.hypot(zx - sx, zy - sy) * 0.15);
      }
      if (area && Number.isFinite(area.x) && Number.isFinite(area.width)) {
        priority += ((zx - area.x) / Math.max(1, area.width)) * 80;
      }

      if (!bestExit || priority > bestExit.priority) {
        const pt = closestEntryPointInZone(z, meX, meY, meRadius);
        bestExit = {
          zone: z,
          priority,
          kind: z.type === ZONE_TYPES.TELEPORT ? "TELEPORT" : "EXIT",
          goalX: pt.x,
          goalY: pt.y,
          inGoal: false,
        };
      }
    }

    if (bestExit) {
      runtime.cachedTarget = { sig: cachedSig, target: bestExit };
      return bestExit;
    }

    const activeZ = zones.find((z) => z && z.type === ZONE_TYPES.ACTIVE);
    if (activeZ) {
      const fb = {
        zone: activeZ,
        kind: "ACTIVE_EDGE",
        goalX: activeZ.x + activeZ.width - 30,
        goalY: activeZ.y + activeZ.height / 2,
        inGoal: false,
      };
      runtime.cachedTarget = { sig: cachedSig, target: fb };
      return fb;
    }

    return null;
  }

  // =========================================================================
  // 5. Скорость, трение и кэшированный 2D Grid A*
  // =========================================================================
  function getZonePhysicsAt(zones, x, y) {
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (z && x >= z.x && x <= z.x + z.width && y >= z.y && y <= z.y + z.height) {
        return {
          frictionFactor: Number.isFinite(z.friction) ? Math.max(0, Math.min(0.98, 1 - z.friction)) : 0,
          minSpeed: Number.isFinite(z.minimumSpeed) ? z.minimumSpeed : null,
          maxSpeed: Number.isFinite(z.maximumSpeed) ? z.maximumSpeed : null,
        };
      }
    }
    return { frictionFactor: 0, minSpeed: null, maxSpeed: null };
  }

  function hasActiveEffect(me, nameLower) {
    const eff = me && me.effects && typeof me.effects.list === "function" ? me.effects.list() : null;
    if (!Array.isArray(eff)) return false;
    for (let i = 0; i < eff.length; i++) {
      const e = eff[i];
      if (e && typeof e.name === "string" && e.name.toLowerCase() === nameLower) return true;
    }
    return false;
  }

  function estimateEffectiveSpeed(me, zonePhys) {
    let base = Number.isFinite(me.speed) ? me.speed : CONFIG.defaultPlayerSpeedPxPerSec;

    if (Number.isFinite(zonePhys.minSpeed)) base = Math.max(base, zonePhys.minSpeed);
    else if (Number.isFinite(zonePhys.maxSpeed)) base = Math.min(base, zonePhys.maxSpeed);

    let mult = 1;
    if (me.isBurning && me.isBurningTime > 0) mult *= 0.05;
    if (me.underDabotEffect) mult *= 0.5;
    if (me.isBandaging && me.bandagingTimeLeft > 0) mult *= 0.5;
    if (me.isUmbreled && me.umbreledTime > 0) mult *= 0.2;
    if (me.inStreamPath) mult = 1;
    if (me.isPoisoned && me.poisonedTimeLeft > 0) mult *= 3;

    let flat = 0;
    if (me.sweetToothConsumed && (me.sweetToothConsumedTime ?? 0) > 0 && Number.isFinite(me.sweetToothStatBoost)) {
      flat = Math.max(flat, me.sweetToothStatBoost);
    }
    if (me.nightActivated && (me.nightTime ?? 0) > 0 && me.abilityOne && me.abilityOne.abilityType === ABILITY_TYPE.NIGHT) {
      const lvl = Math.max(1, me.abilityOne.level || 1);
      flat = Math.max(flat, (lvl - 1) * 37.5);
    }
    if (hasActiveEffect(me, "flow") && me.abilityOne && me.abilityOne.abilityType === ABILITY_TYPE.FLOW) {
      const lvl = Math.max(1, me.abilityOne.level || 1);
      flat = Math.max(flat, 30 + lvl * 30);
    }
    if (me.mutatiorbBuffSpeedBoost) {
      flat = Math.max(flat, me.heroType === 19 ? 90 : 60);
    }
    if (me.streamPathSpeedBoost > 0) flat = Math.max(flat, me.streamPathSpeedBoost);
    if (me.sourCandyConsumed && (me.sourCandyConsumedTime ?? 0) > 0 && Number.isFinite(me.sourCandyStatReduction)) {
      flat -= 30 * me.sourCandyStatReduction;
    }

    const total = Number.isFinite(me.totalSpeed) && me.totalSpeed > 0 ? me.totalSpeed : base * mult + flat;
    return Number.isFinite(total) && total > 0 ? total : 0;
  }

  function buildOrGetGrid(areaKey, bounds, walls, inflateRadius) {
    if (!bounds || bounds.width <= 0 || bounds.height <= 0) return null;
    const cell = CONFIG.gridCellSize;
    const cols = Math.max(2, Math.min(260, Math.ceil(bounds.width / cell)));
    const rows = Math.max(2, Math.min(180, Math.ceil(bounds.height / cell)));
    const cacheSig = `${areaKey}|${walls.length}|${Math.round(inflateRadius)}`;

    if (runtime.cachedGrid && runtime.cachedGrid.sig === cacheSig) {
      return runtime.cachedGrid;
    }

    const blocked = new Uint8Array(cols * rows);
    const pad = Math.max(2, inflateRadius);

    for (let wIdx = 0; wIdx < walls.length; wIdx++) {
      const w = walls[wIdx];
      const c0 = Math.max(0, Math.floor((w.x - pad - bounds.x) / cell));
      const c1 = Math.min(cols - 1, Math.floor((w.x + w.width + pad - bounds.x) / cell));
      const r0 = Math.max(0, Math.floor((w.y - pad - bounds.y) / cell));
      const r1 = Math.min(rows - 1, Math.floor((w.y + w.height + pad - bounds.y) / cell));
      for (let r = r0; r <= r1; r++) {
        const rowBase = r * cols;
        for (let c = c0; c <= c1; c++) {
          blocked[rowBase + c] = 1;
        }
      }
    }

    const grid = {
      sig: cacheSig,
      originX: bounds.x,
      originY: bounds.y,
      cell,
      cols,
      rows,
      blocked,
    };
    runtime.cachedGrid = grid;
    return grid;
  }

  function hasLineOfSight(x0, y0, x1, y1, walls, radius) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist <= 1) return true;
    const steps = Math.ceil(dist / 16);
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      for (let i = 0; i < walls.length; i++) {
        if (circleIntersectsRect(px, py, radius, walls[i])) return false;
      }
    }
    return true;
  }

  function findPathAStar(areaKey, bounds, walls, startX, startY, goalX, goalY, meRadius, nowMs) {
    if (!bounds || walls.length === 0) {
      return [{ x: goalX, y: goalY }];
    }
    if (hasLineOfSight(startX, startY, goalX, goalY, walls, meRadius + 1.5)) {
      return [{ x: goalX, y: goalY }];
    }

    const sig = `${areaKey}|${walls.length}|${Math.round(goalX / 40)}|${Math.round(goalY / 40)}`;
    const cp = runtime.cachedPath;
    if (
      cp.sig === sig &&
      cp.path.length > 0 &&
      nowMs !== undefined &&
      nowMs - cp.timeMs < CONFIG.pathRefreshMs &&
      hasLineOfSight(startX, startY, cp.path[0].x, cp.path[0].y, walls, meRadius + 1)
    ) {
      return cp.path;
    }

    let path = runGridAStar(areaKey, bounds, walls, startX, startY, goalX, goalY, meRadius + 18);
    if (!path) {
      path = runGridAStar(areaKey, bounds, walls, startX, startY, goalX, goalY, meRadius + 6);
    }
    if (!path) {
      path = runGridAStar(areaKey, bounds, walls, startX, startY, goalX, goalY, Math.max(2, meRadius * 0.45));
    }
    if (!path) {
      return [{ x: goalX, y: goalY }];
    }

    const simplified = [];
    let curX = startX;
    let curY = startY;
    let idx = 0;
    while (idx < path.length) {
      let furthest = idx;
      for (let j = path.length - 1; j > idx; j--) {
        if (hasLineOfSight(curX, curY, path[j].x, path[j].y, walls, meRadius + 1.5)) {
          furthest = j;
          break;
        }
      }
      const wp = path[furthest];
      simplified.push(wp);
      curX = wp.x;
      curY = wp.y;
      idx = furthest + 1;
    }

    const out = simplified.length > 0 ? simplified : [{ x: goalX, y: goalY }];
    runtime.cachedPath = { sig, timeMs: nowMs || 0, path: out };
    return out;
  }

  function runGridAStar(areaKey, bounds, walls, startX, startY, goalX, goalY, inflateRadius) {
    const grid = buildOrGetGrid(areaKey, bounds, walls, inflateRadius);
    if (!grid) return null;

    const { originX, originY, cell, cols, rows, blocked } = grid;
    const toCol = (x) => Math.max(0, Math.min(cols - 1, Math.floor((x - originX) / cell)));
    const toRow = (y) => Math.max(0, Math.min(rows - 1, Math.floor((y - originY) / cell)));

    const sc = toCol(startX);
    const sr = toRow(startY);
    const gc = toCol(goalX);
    const gr = toRow(goalY);
    const startIdx = sr * cols + sc;
    const goalIdx = gr * cols + gc;

    const total = cols * rows;
    const gScore = new Float32Array(total);
    const fScore = new Float32Array(total);
    const cameFrom = new Int32Array(total);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);
    gScore.fill(Infinity);
    fScore.fill(Infinity);
    cameFrom.fill(-1);

    const heap = [];
    const heapPush = (node) => {
      heap.push(node);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (fScore[heap[p]] <= fScore[heap[i]]) break;
        const tmp = heap[p];
        heap[p] = heap[i];
        heap[i] = tmp;
        i = p;
      }
    };
    const heapPop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length > 0) {
        heap[0] = last;
        let i = 0;
        while (true) {
          let smallest = i;
          const l = i * 2 + 1;
          const r = l + 1;
          if (l < heap.length && fScore[heap[l]] < fScore[heap[smallest]]) smallest = l;
          if (r < heap.length && fScore[heap[r]] < fScore[heap[smallest]]) smallest = r;
          if (smallest === i) break;
          const tmp = heap[i];
          heap[i] = heap[smallest];
          heap[smallest] = tmp;
          i = smallest;
        }
      }
      return top;
    };

    const octile = (c1, r1, c2, r2) => {
      const dx = Math.abs(c1 - c2);
      const dy = Math.abs(r1 - r2);
      return Math.max(dx, dy) + 0.41421356 * Math.min(dx, dy);
    };

    gScore[startIdx] = 0;
    fScore[startIdx] = octile(sc, sr, gc, gr);
    heapPush(startIdx);
    inOpen[startIdx] = 1;

    const dirs = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.41421356],
      [-1, 1, 1.41421356],
      [1, -1, 1.41421356],
      [-1, -1, 1.41421356],
    ];

    let iterations = 0;
    const maxIterations = Math.min(14000, total * 2);

    while (heap.length > 0 && iterations++ < maxIterations) {
      const cur = heapPop();
      if (cur === goalIdx) {
        const out = [];
        let trace = cur;
        while (trace !== -1 && trace !== startIdx) {
          const tc = trace % cols;
          const tr = (trace / cols) | 0;
          out.push({
            x: trace === goalIdx ? goalX : originX + (tc + 0.5) * cell,
            y: trace === goalIdx ? goalY : originY + (tr + 0.5) * cell,
          });
          trace = cameFrom[trace];
        }
        out.reverse();
        return out;
      }

      closed[cur] = 1;
      const cc = cur % cols;
      const cr = (cur / cols) | 0;

      for (let d = 0; d < 8; d++) {
        const dc = dirs[d][0];
        const dr = dirs[d][1];
        const nc = cc + dc;
        const nr = cr + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const nIdx = nr * cols + nc;
        if (closed[nIdx]) continue;
        if (nIdx !== goalIdx && blocked[nIdx]) continue;
        if (dc !== 0 && dr !== 0 && (blocked[cr * cols + nc] || blocked[nr * cols + cc])) continue;

        const tentativeG = gScore[cur] + dirs[d][2];
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = cur;
          gScore[nIdx] = tentativeG;
          fScore[nIdx] = tentativeG + octile(nc, nr, gc, gr);
          if (!inOpen[nIdx]) {
            heapPush(nIdx);
            inOpen[nIdx] = 1;
          }
        }
      }
    }

    return null;
  }

  // =========================================================================
  // 6. Свежая скорость, непрерывный Swept-Check и 2-Ply Escape MPC
  // =========================================================================
  function clampPlayerPosition(x, y, radius, bounds, walls) {
    let cx = x;
    let cy = y;
    let hitWall = false;

    if (bounds) {
      const minX = bounds.x + radius;
      const maxX = bounds.x + bounds.width - radius;
      const minY = bounds.y + radius;
      const maxY = bounds.y + bounds.height - radius;
      if (maxX > minX) {
        if (cx < minX) {
          cx = minX;
          hitWall = true;
        } else if (cx > maxX) {
          cx = maxX;
          hitWall = true;
        }
      }
      if (maxY > minY) {
        if (cy < minY) {
          cy = minY;
          hitWall = true;
        } else if (cy > maxY) {
          cy = maxY;
          hitWall = true;
        }
      }
    }

    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      const closestX = cx < w.x ? w.x : cx > w.x + w.width ? w.x + w.width : cx;
      const closestY = cy < w.y ? w.y : cy > w.y + w.height ? w.y + w.height : cy;
      const dx = cx - closestX;
      const dy = cy - closestY;
      const distSq = dx * dx + dy * dy;
      if (distSq < radius * radius) {
        hitWall = true;
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          cx += (dx / dist) * push;
          cy += (dy / dist) * push;
        } else {
          const leftPen = cx - w.x;
          const rightPen = w.x + w.width - cx;
          const topPen = cy - w.y;
          const bottomPen = w.y + w.height - cy;
          const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
          if (minPen === leftPen) cx = w.x - radius;
          else if (minPen === rightPen) cx = w.x + w.width + radius;
          else if (minPen === topPen) cy = w.y - radius;
          else cy = w.y + w.height + radius;
        }
      }
    }

    return { x: cx, y: cy, hitWall };
  }

  function isEnemyStunned(ent) {
    return Boolean(
      (ent.frozenTimeLeft && ent.frozenTimeLeft > 0) ||
        (ent.sugarRushTimeLeft && ent.sugarRushTimeLeft > 0) ||
        (ent.sparkTimeLeft && ent.sparkTimeLeft > 0) ||
        (ent.lightningTimeLeft && ent.lightningTimeLeft > 0) ||
        (ent.mortarTime && ent.mortarTime > 0) ||
        (ent.stompedStunTime && ent.stompedStunTime > 0) ||
        ent.petrified === true ||
        ent.vengeanceFrozen === true
    );
  }

  // Кэшируем скорость врага по server packet (pkt): не обнуляем её между кадрами с тем же packetNumber
  function resolveEntityVelocity(ent, packet) {
    const prev = runtime.prevEntityPos.get(ent.id);

    if (isEnemyStunned(ent)) {
      runtime.prevEntityPos.set(ent.id, { x: ent.x, y: ent.y, packet, vx: 0, vy: 0 });
      return { vx: 0, vy: 0 };
    }

    if (Number.isFinite(ent.velocityX) && Number.isFinite(ent.velocityY)) {
      runtime.prevEntityPos.set(ent.id, { x: ent.x, y: ent.y, packet, vx: ent.velocityX, vy: ent.velocityY });
      return { vx: ent.velocityX, vy: ent.velocityY };
    }

    if (prev) {
      if (packet > prev.packet && Number.isFinite(prev.x) && Number.isFinite(prev.y)) {
        const dp = packet - prev.packet;
        const vx = (ent.x - prev.x) / dp;
        const vy = (ent.y - prev.y) / dp;
        if (vx * vx + vy * vy < 6400) {
          runtime.prevEntityPos.set(ent.id, { x: ent.x, y: ent.y, packet, vx, vy });
          return { vx, vy };
        }
      } else if (packet === prev.packet && Number.isFinite(prev.vx) && Number.isFinite(prev.vy)) {
        return { vx: prev.vx, vy: prev.vy };
      }
    }

    const pred = ent._pred;
    if (pred && Number.isFinite(pred.vx) && Number.isFinite(pred.vy)) {
      const vx = (pred.stall ?? 0) >= 3 ? 0 : pred.vx;
      const vy = (pred.stall ?? 0) >= 3 ? 0 : pred.vy;
      runtime.prevEntityPos.set(ent.id, { x: ent.x, y: ent.y, packet, vx, vy });
      return { vx, vy };
    }

    runtime.prevEntityPos.set(ent.id, { x: ent.x, y: ent.y, packet, vx: 0, vy: 0 });
    return { vx: 0, vy: 0 };
  }

  function pointToSegmentDistSq(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq <= 1e-9) {
      const dx = px - ax;
      const dy = py - ay;
      return dx * dx + dy * dy;
    }
    let t = ((px - ax) * abx + (py - ay) * aby) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    const dx = px - cx;
    const dy = py - cy;
    return dx * dx + dy * dy;
  }

  function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
    const rbx = bx - ax;
    const rby = by - ay;
    const rdx = dx - cx;
    const rdy = dy - cy;
    const denom = rbx * rdy - rby * rdx;
    if (Math.abs(denom) <= 1e-9) return false;
    const qpx = cx - ax;
    const qpy = cy - ay;
    const t = (qpx * rdy - qpy * rdx) / denom;
    const u = (qpx * rby - qpy * rbx) / denom;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1;
  }

  function segmentToSegmentDistSq(p0x, p0y, p1x, p1y, ax, ay, bx, by) {
    if (segmentsIntersect(p0x, p0y, p1x, p1y, ax, ay, bx, by)) return 0;
    const d1 = pointToSegmentDistSq(p0x, p0y, ax, ay, bx, by);
    const d2 = pointToSegmentDistSq(p1x, p1y, ax, ay, bx, by);
    const d3 = pointToSegmentDistSq(ax, ay, p0x, p0y, p1x, p1y);
    const d4 = pointToSegmentDistSq(bx, by, p0x, p0y, p1x, p1y);
    return Math.min(d1, d2, d3, d4);
  }

  // Непрерывная минимальная дистанция на интервале [t0 -> t1] по относительной траектории (без туннелирования)
  function sweptMinDistSq(p0x, p0y, p1x, p1y, q0x, q0y, q1x, q1y) {
    const r0x = p0x - q0x;
    const r0y = p0y - q0y;
    const r1x = p1x - q1x;
    const r1y = p1y - q1y;
    const drx = r1x - r0x;
    const dry = r1y - r0y;
    const lenSq = drx * drx + dry * dry;
    if (lenSq <= 1e-9) return r0x * r0x + r0y * r0y;
    let u = -(r0x * drx + r0y * dry) / lenSq;
    if (u < 0) u = 0;
    else if (u > 1) u = 1;
    const cx = r0x + drx * u;
    const cy = r0y + dry * u;
    return cx * cx + cy * cy;
  }

  function reflectInBounds(val, minV, maxV) {
    const span = maxV - minV;
    if (span <= 0) return (minV + maxV) * 0.5;
    let rel = (val - minV) % (2 * span);
    if (rel < 0) rel += 2 * span;
    return rel <= span ? minV + rel : maxV - (rel - span);
  }

  function stepEntityWithWallBounces(state, dt, r, hasAz, minX, maxX, minY, maxY, walls, nWalls) {
    state.x += state.vx * dt;
    state.y += state.vy * dt;
    if (hasAz) {
      if (state.x < minX) {
        state.x = minX + (minX - state.x);
        state.vx = Math.abs(state.vx);
      } else if (state.x > maxX) {
        state.x = maxX - (state.x - maxX);
        state.vx = -Math.abs(state.vx);
      }
      if (state.y < minY) {
        state.y = minY + (minY - state.y);
        state.vy = Math.abs(state.vy);
      } else if (state.y > maxY) {
        state.y = maxY - (state.y - maxY);
        state.vy = -Math.abs(state.vy);
      }
    }
    for (let wIdx = 0; wIdx < nWalls; wIdx++) {
      const w = walls[wIdx];
      const cx = state.x < w.x ? w.x : state.x > w.x + w.width ? w.x + w.width : state.x;
      const cy = state.y < w.y ? w.y : state.y > w.y + w.height ? w.y + w.height : state.y;
      const dx = state.x - cx;
      const dy = state.y - cy;
      const dSq = dx * dx + dy * dy;
      if (dSq < r * r) {
        if (dSq > 1e-8) {
          const d = Math.sqrt(dSq);
          const nx = dx / d;
          const ny = dy / d;
          state.x += nx * (r - d);
          state.y += ny * (r - d);
          if (Math.abs(nx) >= Math.abs(ny)) {
            state.vx = -state.vx;
          } else {
            state.vy = -state.vy;
          }
        } else {
          state.vx = -state.vx;
          state.vy = -state.vy;
        }
      }
    }
  }

  function precomputeThreatBuffer(threats, auras, horizonScale, activeZone, localWalls, latencyTicks) {
    const count = Math.min(threats.length, MAX_BUF_THREATS);
    threatBuf.count = count;

    for (let s = 0; s < NUM_TIME_PTS; s++) {
      threatBuf.ticks[s] = ALL_TICKS[s] * horizonScale;
    }

    const hasAz = Boolean(activeZone);
    const azX = hasAz ? activeZone.x : 0;
    const azY = hasAz ? activeZone.y : 0;
    const azW = hasAz ? activeZone.width : 0;
    const azH = hasAz ? activeZone.height : 0;
    const nWalls = localWalls ? localWalls.length : 0;
    const simState = { x: 0, y: 0, vx: 0, vy: 0 };

    for (let i = 0; i < count; i++) {
      const th = threats[i];
      threatBuf.radius[i] = th.radius;
      threatBuf.padPerTick[i] = th.padPerTick || 0;
      threatBuf.activateTick[i] = Math.max(0, (th.activateTick || 0) - latencyTicks);
      if (th.kind === "segment") {
        threatBuf.kind[i] = 2;
        threatBuf.ax[i] = th.ax;
        threatBuf.ay[i] = th.ay;
        threatBuf.bx[i] = th.bx;
        threatBuf.by[i] = th.by;
        continue;
      }

      threatBuf.kind[i] = th.square ? 1 : 0;
      const r = th.radius;
      const minX = azX + r;
      const maxX = azX + azW - r;
      const minY = azY + r;
      const maxY = azY + azH - r;
      const bounceAz = !th.isProjectile && hasAz && maxX > minX && maxY > minY;
      const baseOffset = i * NUM_TIME_PTS;

      simState.x = th.x;
      simState.y = th.y;
      simState.vx = th.vx;
      simState.vy = th.vy;
      let nearInternalWall = false;
      if (!th.isProjectile && nWalls > 0) {
        const totT = threatBuf.ticks[NUM_TIME_PTS - 1] + latencyTicks;
        const endTx = th.x + th.vx * totT;
        const endTy = th.y + th.vy * totT;
        const bbMinX = (th.x < endTx ? th.x : endTx) - r - 2;
        const bbMaxX = (th.x > endTx ? th.x : endTx) + r + 2;
        const bbMinY = (th.y < endTy ? th.y : endTy) - r - 2;
        const bbMaxY = (th.y > endTy ? th.y : endTy) + r + 2;
        for (let wIdx = 0; wIdx < nWalls; wIdx++) {
          const w = localWalls[wIdx];
          if (bbMaxX >= w.x && bbMinX <= w.x + w.width && bbMaxY >= w.y && bbMinY <= w.y + w.height) {
            nearInternalWall = true;
            break;
          }
        }
      }
      if (latencyTicks > 0) {
        if (bounceAz && !nearInternalWall) {
          simState.x = reflectInBounds(th.x + th.vx * latencyTicks, minX, maxX);
          simState.y = reflectInBounds(th.y + th.vy * latencyTicks, minY, maxY);
        } else if (bounceAz || nearInternalWall) {
          stepEntityWithWallBounces(simState, latencyTicks, r, bounceAz, minX, maxX, minY, maxY, nearInternalWall ? localWalls : null, nearInternalWall ? nWalls : 0);
        } else {
          simState.x += simState.vx * latencyTicks;
          simState.y += simState.vy * latencyTicks;
        }
      }
      threatBuf.px[baseOffset] = simState.x;
      threatBuf.py[baseOffset] = simState.y;

      for (let s = 1; s < NUM_TIME_PTS; s++) {
        const dt = threatBuf.ticks[s] - threatBuf.ticks[s - 1];
        if (bounceAz && !nearInternalWall) {
          const t = threatBuf.ticks[s] + latencyTicks;
          threatBuf.px[baseOffset + s] = reflectInBounds(th.x + th.vx * t, minX, maxX);
          threatBuf.py[baseOffset + s] = reflectInBounds(th.y + th.vy * t, minY, maxY);
        } else if (bounceAz || nearInternalWall) {
          stepEntityWithWallBounces(simState, dt, r, bounceAz, minX, maxX, minY, maxY, nearInternalWall ? localWalls : null, nearInternalWall ? nWalls : 0);
          threatBuf.px[baseOffset + s] = simState.x;
          threatBuf.py[baseOffset + s] = simState.y;
        } else {
          simState.x += simState.vx * dt;
          simState.y += simState.vy * dt;
          threatBuf.px[baseOffset + s] = simState.x;
          threatBuf.py[baseOffset + s] = simState.y;
        }
      }
    }

    const aCount = auras ? Math.min(auras.length, MAX_BUF_AURAS) : 0;
    auraBuf.count = aCount;
    for (let i = 0; i < aCount; i++) {
      const au = auras[i];
      auraBuf.radius[i] = au.radius;
      auraBuf.weight[i] = au.weight;
      auraBuf.slowMult[i] = Number.isFinite(au.slowMult) ? au.slowMult : 1;
      const er = Number.isFinite(au.enemyRadius) ? au.enemyRadius : 18;
      const aMinX = azX + er;
      const aMaxX = azX + azW - er;
      const aMinY = azY + er;
      const aMaxY = azY + azH - er;
      const bounceAura = hasAz && aMaxX > aMinX && aMaxY > aMinY;
      const baseOffset = i * NUM_TIME_PTS;
      for (let s = 0; s < NUM_TIME_PTS; s++) {
        const t = threatBuf.ticks[s] + latencyTicks;
        let ax = au.x + au.vx * t;
        let ay = au.y + au.vy * t;
        if (bounceAura) {
          ax = reflectInBounds(ax, aMinX, aMaxX);
          ay = reflectInBounds(ay, aMinY, aMaxY);
        }
        auraBuf.px[baseOffset + s] = ax;
        auraBuf.py[baseOffset + s] = ay;
      }
    }
  }

  function getCandidateDirections(anglesCount) {
    if (runtime.cachedCandidateTable && runtime.cachedCandidateAngles === anglesCount) {
      return runtime.cachedCandidateTable;
    }
    const list = [{ dirX: 0, dirY: 0, speedScale: 0 }];
    for (let i = 0; i < anglesCount; i++) {
      const a = (i / anglesCount) * Math.PI * 2;
      list.push({ dirX: Math.cos(a), dirY: Math.sin(a), speedScale: 1 });
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      list.push({ dirX: Math.cos(a), dirY: Math.sin(a), speedScale: 0.55 });
    }
    runtime.cachedCandidateTable = list;
    runtime.cachedCandidateAngles = anglesCount;
    return list;
  }

  function stepPlayerClamped(px, py, vx, vy, desiredVx, desiredVy, dt, frictionFactor, playerSpeedPerTick, stepSpeed, meRadius, bounds, clampBoundsX, clampBoundsY, bMinX, bMaxX, bMinY, bMaxY, localWalls, nWalls, rSq) {
    let dvx = desiredVx;
    let dvy = desiredVy;
    if (frictionFactor > 0) {
      let combX = dvx + vx * frictionFactor;
      let combY = dvy + vy * frictionFactor;
      const mag = Math.hypot(combX, combY);
      const cap = playerSpeedPerTick > stepSpeed ? playerSpeedPerTick : stepSpeed;
      if (mag > cap && mag > 1e-6) {
        combX = (combX / mag) * cap;
        combY = (combY / mag) * cap;
      }
      dvx = combX;
      dvy = combY;
    }

    let nx = px + dvx * dt;
    let ny = py + dvy * dt;
    let hitWall = false;

    if (clampBoundsX) {
      if (nx < bMinX) {
        nx = bMinX;
        hitWall = true;
      } else if (nx > bMaxX) {
        nx = bMaxX;
        hitWall = true;
      }
    }
    if (clampBoundsY) {
      if (ny < bMinY) {
        ny = bMinY;
        hitWall = true;
      } else if (ny > bMaxY) {
        ny = bMaxY;
        hitWall = true;
      }
    }

    for (let wIdx = 0; wIdx < nWalls; wIdx++) {
      const w = localWalls[wIdx];
      const cx = nx < w.x ? w.x : nx > w.x + w.width ? w.x + w.width : nx;
      const cy = ny < w.y ? w.y : ny > w.y + w.height ? w.y + w.height : ny;
      const dx = nx - cx;
      const dy = ny - cy;
      const dSq = dx * dx + dy * dy;
      if (dSq < rSq) {
        hitWall = true;
        if (dSq > 1e-8) {
          const d = Math.sqrt(dSq);
          const push = meRadius - d;
          nx += (dx / d) * push;
          ny += (dy / d) * push;
        } else {
          const lp = nx - w.x;
          const rp = w.x + w.width - nx;
          const tp = ny - w.y;
          const bp = w.y + w.height - ny;
          const mp = Math.min(lp, rp, tp, bp);
          if (mp === lp) nx = w.x - meRadius;
          else if (mp === rp) nx = w.x + w.width + meRadius;
          else if (mp === tp) ny = w.y - meRadius;
          else ny = w.y + w.height + meRadius;
        }
      }
    }

    return {
      x: nx,
      y: ny,
      vx: (nx - px) / dt,
      vy: (ny - py) / dt,
      hitWall,
    };
  }

  // Непрерывная оценка интервала [s-1 -> s]
  function evalIntervalClearance(p0x, p0y, p1x, p1y, s, meRadius, safetyMargin, outStats) {
    const t0 = threatBuf.ticks[s - 1];
    const t1 = threatBuf.ticks[s];
    const timeWeight = 1 / (0.35 + t1 * 0.25);
    const nThreats = threatBuf.count;
    const nAuras = auraBuf.count;
    const reqPad = meRadius + safetyMargin;

    for (let i = 0; i < nThreats; i++) {
      if (t1 < threatBuf.activateTick[i]) continue;
      const kind = threatBuf.kind[i];
      const tr = threatBuf.radius[i] + threatBuf.padPerTick[i] * t1;
      let clr;

      if (kind === 2) {
        const dSq = segmentToSegmentDistSq(p0x, p0y, p1x, p1y, threatBuf.ax[i], threatBuf.ay[i], threatBuf.bx[i], threatBuf.by[i]);
        const sumR = reqPad + tr;
        const farLim = sumR + 68;
        if (dSq >= farLim * farLim) {
          outStats.riskSum += (timeWeight * 900) / dSq;
          continue;
        }
        clr = Math.sqrt(dSq) - sumR;
      } else {
        const idx0 = i * NUM_TIME_PTS + (s - 1);
        const idx1 = idx0 + 1;
        const q0x = threatBuf.px[idx0];
        const q0y = threatBuf.py[idx0];
        const q1x = threatBuf.px[idx1];
        const q1y = threatBuf.py[idx1];

        if (kind === 1) {
          // Проверка квадрата в конце интервала и в средней точке траектории (swept-защита от проскока)
          const sx1 = p1x < q1x - tr ? q1x - tr : p1x > q1x + tr ? q1x + tr : p1x;
          const sy1 = p1y < q1y - tr ? q1y - tr : p1y > q1y + tr ? q1y + tr : p1y;
          const dSq1 = (p1x - sx1) * (p1x - sx1) + (p1y - sy1) * (p1y - sy1);
          const pmx = (p0x + p1x) * 0.5;
          const pmy = (p0y + p1y) * 0.5;
          const qmx = (q0x + q1x) * 0.5;
          const qmy = (q0y + q1y) * 0.5;
          const sxm = pmx < qmx - tr ? qmx - tr : pmx > qmx + tr ? qmx + tr : pmx;
          const sym = pmy < qmy - tr ? qmy - tr : pmy > qmy + tr ? qmy + tr : pmy;
          const dSqM = (pmx - sxm) * (pmx - sxm) + (pmy - sym) * (pmy - sym);
          const dSq = dSq1 < dSqM ? dSq1 : dSqM;
          const farLim = reqPad + 68;
          if (dSq >= farLim * farLim) {
            outStats.riskSum += (timeWeight * 900) / dSq;
            continue;
          }
          clr = Math.sqrt(dSq) - reqPad;
        } else {
          const dSq = sweptMinDistSq(p0x, p0y, p1x, p1y, q0x, q0y, q1x, q1y);
          const sumR = reqPad + tr;
          const farLim = sumR + 70;
          if (dSq >= farLim * farLim) {
            const approxClr = dSq - sumR * sumR;
            outStats.riskSum += (timeWeight * 900) / (approxClr > 25 ? approxClr : 25);
            continue;
          }
          clr = Math.sqrt(dSq) - sumR;
        }
      }

      if (clr < outStats.minClearance) outStats.minClearance = clr;
      if (clr < 0 && t1 < outStats.firstCollisionTick) outStats.firstCollisionTick = t1;
      if (clr + safetyMargin <= 2.5 && t1 < outStats.firstContactTick) outStats.firstContactTick = t1;
      const safeDist = clr + safetyMargin > 3 ? clr + safetyMargin : 3;
      outStats.riskSum += (timeWeight * 900) / (safeDist * safeDist);
    }

    if (nAuras > 0) {
      let stepSlow = 1;
      for (let aIdx = 0; aIdx < nAuras; aIdx++) {
        const ar = auraBuf.radius[aIdx] + meRadius;
        const sm = auraBuf.slowMult[aIdx];
        const idx = aIdx * NUM_TIME_PTS + s;
        const dx = p1x - auraBuf.px[idx];
        const dy = p1y - auraBuf.py[idx];
        const dSq = dx * dx + dy * dy;
        if (dSq < ar * ar) {
          const pen = 1 - Math.sqrt(dSq) / ar;
          const intensity = 0.45 + pen * 0.55;
          outStats.auraPenalty += timeWeight * auraBuf.weight[aIdx] * intensity;
          if (pen > outStats.endAuraPen) outStats.endAuraPen = pen;
          if (sm < stepSlow) stepSlow = sm;
          if (sm <= 0.35) {
            outStats.touchedFreeze = true;
            if (t1 < outStats.firstFreezeTick) outStats.firstFreezeTick = t1;
          }
        }
      }
      outStats.stepSlowMult = stepSlow;
    } else {
      outStats.stepSlowMult = 1;
    }
    void t0;
  }

  function computePointAuraPenalty(px, py, meRadius, s) {
    const nAuras = auraBuf.count;
    let maxPen = 0;
    let slowMult = 1;
    for (let aIdx = 0; aIdx < nAuras; aIdx++) {
      const ar = auraBuf.radius[aIdx] + meRadius;
      const idx = aIdx * NUM_TIME_PTS + s;
      const dx = px - auraBuf.px[idx];
      const dy = py - auraBuf.py[idx];
      const dSq = dx * dx + dy * dy;
      if (dSq < ar * ar) {
        const pen = 1 - Math.sqrt(dSq) / ar;
        if (pen > maxPen) maxPen = pen;
        if (auraBuf.slowMult[aIdx] < slowMult) slowMult = auraBuf.slowMult[aIdx];
      }
    }
    return { maxPen, slowMult };
  }

  function computeWallClearance(px, py, meRadius, clampBoundsX, clampBoundsY, bMinX, bMaxX, bMinY, bMaxY, localWalls, nWalls) {
    let minClear = 40;
    if (clampBoundsX) {
      const dl = px - bMinX;
      const dr = bMaxX - px;
      if (dl < minClear) minClear = dl;
      if (dr < minClear) minClear = dr;
    }
    if (clampBoundsY) {
      const dt = py - bMinY;
      const db = bMaxY - py;
      if (dt < minClear) minClear = dt;
      if (db < minClear) minClear = db;
    }
    for (let i = 0; i < nWalls; i++) {
      const w = localWalls[i];
      const cx = px < w.x ? w.x : px > w.x + w.width ? w.x + w.width : px;
      const cy = py < w.y ? w.y : py > w.y + w.height ? w.y + w.height : py;
      const d = Math.hypot(px - cx, py - cy) - meRadius;
      if (d < minClear) minClear = d;
    }
    return minClear;
  }

  // Ply-2 проверка свободы отхода: 0 (стоп), угол Ply-1, ±22.5°, ±60°, ±105°, 180° (9 веток)
  const PLY2_REL_ANGLES = [
    0,
    0.3926991,
    -0.3926991,
    1.0471976,
    -1.0471976,
    1.8325957,
    -1.8325957,
    Math.PI,
  ];

  function computePly2EscapeFreedom(startX, startY, startVx, startVy, ply1DirX, ply1DirY, frictionFactor, playerSpeedPerTick, unSlowedSpeedPerTick, inStreamPath, meRadius, safetyMargin, bounds, clampBoundsX, clampBoundsY, bMinX, bMaxX, bMinY, bMaxY, localWalls, nWalls, rSq) {
    let safeLanes = 0;
    let bestLaneClr = -Infinity;
    const stats = { minClearance: Infinity, firstCollisionTick: Infinity, firstContactTick: Infinity, firstFreezeTick: Infinity, riskSum: 0, auraPenalty: 0, endAuraPen: 0, stepSlowMult: 1, touchedFreeze: false };
    const initAura = auraBuf.count > 0 ? computePointAuraPenalty(startX, startY, meRadius, 4) : { slowMult: 1 };
    const baseAngle = ply1DirX === 0 && ply1DirY === 0 ? 0 : Math.atan2(ply1DirY, ply1DirX);
    const nRel = PLY2_REL_ANGLES.length;

    for (let d = 0; d <= nRel; d++) {
      let dirX = 0;
      let dirY = 0;
      if (d > 0) {
        const a = baseAngle + PLY2_REL_ANGLES[d - 1];
        dirX = Math.cos(a);
        dirY = Math.sin(a);
      }
      let px = startX;
      let py = startY;
      let vx = startVx;
      let vy = startVy;
      let curSlow = initAura.slowMult;
      stats.minClearance = Infinity;
      stats.firstCollisionTick = Infinity;
      stats.firstContactTick = Infinity;
      stats.riskSum = 0;
      stats.auraPenalty = 0;
      stats.endAuraPen = 0;
      stats.stepSlowMult = curSlow;
      stats.touchedFreeze = false;

      for (let s = 5; s < NUM_TIME_PTS; s++) {
        const dt = threatBuf.ticks[s] - threatBuf.ticks[s - 1];
        const effSpd =
          inStreamPath || curSlow >= 1
            ? playerSpeedPerTick
            : Math.min(playerSpeedPerTick, unSlowedSpeedPerTick * Math.max(0.15, curSlow));
        const st = stepPlayerClamped(
          px, py, vx, vy,
          dirX * effSpd,
          dirY * effSpd,
          dt, frictionFactor, effSpd, effSpd,
          meRadius, bounds, clampBoundsX, clampBoundsY, bMinX, bMaxX, bMinY, bMaxY, localWalls, nWalls, rSq
        );
        evalIntervalClearance(px, py, st.x, st.y, s, meRadius, safetyMargin, stats);
        curSlow = stats.stepSlowMult;
        px = st.x;
        py = st.y;
        vx = st.vx;
        vy = st.vy;
        if (stats.minClearance < -8) break;
      }

      if (stats.minClearance >= 0) safeLanes++;
      if (stats.minClearance > bestLaneClr) bestLaneClr = stats.minClearance;
    }

    return { safeLanes, bestLaneClr };
  }

  function evaluateCandidate2Ply(params, outResult) {
    const {
      dirX,
      dirY,
      speedScale,
      startX,
      startY,
      startVx,
      startVy,
      frictionFactor,
      meRadius,
      playerSpeedPerTick,
      unSlowedSpeedPerTick,
      inStreamPath,
      safetyMargin,
      bounds,
      localWalls,
      safeZones,
      insideSafe,
      targetZone,
      safePellets,
      waypoint,
      lastAngle,
    } = params;

    let px = startX;
    let py = startY;
    let vx = startVx;
    let vy = startVy;
    const stepSpeed = playerSpeedPerTick * speedScale;
    const startGoalDist = waypoint ? Math.hypot(waypoint.x - startX, waypoint.y - startY) : 0;
    let minGoalDist = startGoalDist;

    const nWalls = localWalls.length;
    const nSafe = safeZones.length;
    const nPellets = safePellets ? Math.min(safePellets.length, 16) : 0;
    const hasBounds = Boolean(bounds);
    const bMinX = hasBounds ? bounds.x + meRadius : 0;
    const bMaxX = hasBounds ? bounds.x + bounds.width - meRadius : 0;
    const bMinY = hasBounds ? bounds.y + meRadius : 0;
    const bMaxY = hasBounds ? bounds.y + bounds.height - meRadius : 0;
    const clampBoundsX = hasBounds && bMaxX > bMinX;
    const clampBoundsY = hasBounds && bMaxY > bMinY;
    const rSq = meRadius * meRadius;

    const startAura = auraBuf.count > 0 ? computePointAuraPenalty(startX, startY, meRadius, 0) : { maxPen: 0, slowMult: 1 };
    const startedInFreeze = startAura.slowMult <= 0.35;
    let curSlowMult = startAura.slowMult;

    const stats = {
      minClearance: Infinity,
      firstCollisionTick: Infinity,
      firstContactTick: Infinity,
      firstFreezeTick: Infinity,
      riskSum: 0,
      auraPenalty: 0,
      endAuraPen: 0,
      stepSlowMult: curSlowMult,
      touchedFreeze: false,
    };
    let ply1Clearance = Infinity;
    let ply1X = startX;
    let ply1Y = startY;
    let ply1Vx = startVx;
    let ply1Vy = startVy;
    let safeReachTick = Infinity;
    let exitReachTick = Infinity;
    let wallHits = 0;
    let wallPenalty = 0;
    let pelletMask = 0;

    for (let s = 1; s < NUM_TIME_PTS; s++) {
      const t = threatBuf.ticks[s];
      const dt = t - threatBuf.ticks[s - 1];
      const dynBaseSpeed =
        inStreamPath || curSlowMult >= 1
          ? playerSpeedPerTick
          : Math.min(playerSpeedPerTick, unSlowedSpeedPerTick * Math.max(0.15, curSlowMult));
      const dynStepSpeed = dynBaseSpeed * speedScale;
      const st = stepPlayerClamped(
        px, py, vx, vy,
        dirX * dynStepSpeed, dirY * dynStepSpeed,
        dt, frictionFactor, dynBaseSpeed, dynStepSpeed,
        meRadius, bounds, clampBoundsX, clampBoundsY, bMinX, bMaxX, bMinY, bMaxY, localWalls, nWalls, rSq
      );

      stats.endAuraPen = 0;
      evalIntervalClearance(px, py, st.x, st.y, s, meRadius, safetyMargin, stats);
      curSlowMult = stats.stepSlowMult;
      px = st.x;
      py = st.y;
      vx = st.vx;
      vy = st.vy;
      if (st.hitWall) {
        wallHits++;
        wallPenalty += 0.35 / t;
      }

      if (s === 4) {
        ply1Clearance = stats.minClearance;
        ply1X = px;
        ply1Y = py;
        ply1Vx = vx;
        ply1Vy = vy;
      }

      if (waypoint) {
        const gd = Math.hypot(waypoint.x - px, waypoint.y - py);
        if (gd < minGoalDist) minGoalDist = gd;
      }
      if (exitReachTick === Infinity && targetZone && circleIntersectsRect(px, py, meRadius * 0.8, targetZone)) {
        exitReachTick = t;
      }
      if (!insideSafe && safeReachTick === Infinity && nSafe > 0) {
        for (let z = 0; z < nSafe; z++) {
          const sz = safeZones[z];
          const inset = Math.min(meRadius * 0.5, sz.width * 0.3, sz.height * 0.3);
          if (
            px >= sz.x + inset &&
            px <= sz.x + sz.width - inset &&
            py >= sz.y + inset &&
            py <= sz.y + sz.height - inset
          ) {
            safeReachTick = t;
            break;
          }
        }
      }
      if (nPellets > 0) {
        for (let pIdx = 0; pIdx < nPellets; pIdx++) {
          if (pelletMask & (1 << pIdx)) continue;
          const pel = safePellets[pIdx];
          const dx = px - pel.x;
          const dy = py - pel.y;
          const pr = meRadius + pel.radius;
          if (dx * dx + dy * dy <= pr * pr) pelletMask |= 1 << pIdx;
        }
      }
    }

    const reachedSafeFirst = safeReachTick < stats.firstCollisionTick;
    const reachedExitFirst = exitReachTick < stats.firstCollisionTick;
    const straightClr = stats.minClearance;
    const actualTotalMove = Math.hypot(px - startX, py - startY);
    const intendedTotalMove = stepSpeed * threatBuf.ticks[NUM_TIME_PTS - 1];
    const cleanMove = wallHits === 0 && actualTotalMove >= intendedTotalMove * 0.45;

    let score = 0;
    if (straightClr >= 0 || reachedSafeFirst || reachedExitFirst) {
      const effClr = reachedSafeFirst || reachedExitFirst ? Math.max(straightClr, 18) : straightClr;
      // Насыщаем бонус чистого просвета до 34px, чтобы бот не бежал назад в пустой угол от цели
      score += 24000 + Math.min(effClr, 34) * 5.5;
      if (reachedExitFirst) score += 3500 - exitReachTick * 60;
      if (speedScale >= 1 && cleanMove) score += 75;
    } else if (ply1Clearance >= 0) {
      score += 12000 + Math.min(ply1Clearance, 45) * 16 + stats.firstCollisionTick * 180 + straightClr * 4;
    } else {
      score += ply1Clearance * 45 + stats.firstCollisionTick * 280 + straightClr * 12;
      if (reachedSafeFirst) score += 1600;
    }

    score -= stats.riskSum + stats.auraPenalty;
    if (!startedInFreeze && stats.touchedFreeze) {
      // Тем сильнее штраф, чем раньше ветка заходит в паралич 0.15x Freezing
      score -= 3100 + Math.max(0, 12 - stats.firstFreezeTick) * 140;
    } else if (startedInFreeze) {
      score += (startAura.maxPen - stats.endAuraPen) * 1050;
    }

    score -= wallPenalty * 36;
    if (stepSpeed > 0.5 && intendedTotalMove > 8 && wallHits > 0) {
      const moveRatio = Math.min(1, actualTotalMove / intendedTotalMove);
      if (moveRatio < 0.8) {
        score -= (0.8 - moveRatio) * 520;
      }
    }
    if (straightClr >= 2) {
      const wallClr = computeWallClearance(px, py, meRadius, clampBoundsX, clampBoundsY, bMinX, bMaxX, bMinY, bMaxY, localWalls, nWalls);
      if (wallClr < 20) {
        score -= (20 - wallClr) * 5.5;
      }
    }
    if (!insideSafe && speedScale === 0) score -= 140;

    if (pelletMask !== 0 && straightClr >= 6) {
      let picked = 0;
      let m = pelletMask;
      while (m) {
        m &= m - 1;
        picked++;
      }
      score += picked * 150;
    }

    if (waypoint && startGoalDist > 1) {
      const distSaved = startGoalDist - minGoalDist;
      const tasWeight =
        straightClr >= 14 ? 11.0 : straightClr >= 5 ? 7.2 : straightClr >= 0 ? 4.4 : ply1Clearance >= 0 ? 1.2 : 0.0;
      score += distSaved * tasWeight;
    }

    if (lastAngle !== null && speedScale > 0) {
      score += Math.cos(Math.atan2(dirY, dirX) - lastAngle) * 10;
    }

    outResult.score = score;
    outResult.minClearance = straightClr;
    outResult.ply1Clearance = ply1Clearance;
    outResult.firstCollisionTick = stats.firstCollisionTick;
    outResult.firstContactTick = stats.firstContactTick;
    outResult.endX = px;
    outResult.endY = py;
    outResult.ply1X = ply1X;
    outResult.ply1Y = ply1Y;
    outResult.ply1Vx = ply1Vx;
    outResult.ply1Vy = ply1Vy;
    outResult.dirX = dirX;
    outResult.dirY = dirY;
    outResult.speedScale = speedScale;
    outResult.reachedSafeFirst = reachedSafeFirst;
  }

  function solveVictoryMove(input) {
    const {
      meX,
      meY,
      meVx,
      meVy,
      frictionFactor,
      meRadius,
      playerSpeedPerTick,
      unSlowedSpeedPerTick,
      inStreamPath,
      tps,
      bounds,
      walls,
      activeZone,
      safeZones,
      insideSafe,
      threats,
      auras,
      targetZone,
      safePellets,
      waypoint,
      inVictory,
      safetyMarginPx,
      lookaheadMs,
      safeZoneGateMarginPx,
      candidateAngles,
      lastChosenAngle,
      latencyTicks,
      lastCmdVel,
    } = input;

    if (inVictory) {
      return {
        action: "stop",
        status: "VICTORY!",
        dirX: 0,
        dirY: 0,
        speedScale: 0,
        minClearance: Infinity,
        ttcMs: Infinity,
        best: null,
      };
    }

    const latTicks = Number.isFinite(latencyTicks) && latencyTicks > 0 && !insideSafe ? latencyTicks : 0;
    const horizonScale = Math.max(0.55, Math.min(1.5, ((lookaheadMs / 1000) * tps) / ALL_TICKS[NUM_TIME_PTS - 1]));
    const horizonTicks = ALL_TICKS[NUM_TIME_PTS - 1] * horizonScale;

    let simStartX = meX;
    let simStartY = meY;
    let simStartVx = meVx;
    let simStartVy = meVy;
    const hasBounds = Boolean(bounds);
    const bMinX = hasBounds ? bounds.x + meRadius : 0;
    const bMaxX = hasBounds ? bounds.x + bounds.width - meRadius : 0;
    const bMinY = hasBounds ? bounds.y + meRadius : 0;
    const bMaxY = hasBounds ? bounds.y + bounds.height - meRadius : 0;
    const clampBoundsX = hasBounds && bMaxX > bMinX;
    const clampBoundsY = hasBounds && bMaxY > bMinY;
    const rSq = meRadius * meRadius;

    const maxReach = playerSpeedPerTick * (horizonTicks + latTicks) + meRadius + 16;
    const localWalls = [];
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      if (
        meX + maxReach >= w.x &&
        meX - maxReach <= w.x + w.width &&
        meY + maxReach >= w.y &&
        meY - maxReach <= w.y + w.height
      ) {
        localWalls.push(w);
      }
    }
    const nWalls = localWalls.length;

    if (latTicks > 0 && lastCmdVel) {
      const preSt = stepPlayerClamped(
        simStartX,
        simStartY,
        simStartVx,
        simStartVy,
        lastCmdVel.vx,
        lastCmdVel.vy,
        latTicks,
        frictionFactor,
        playerSpeedPerTick,
        playerSpeedPerTick,
        meRadius,
        bounds,
        clampBoundsX,
        clampBoundsY,
        bMinX,
        bMaxX,
        bMinY,
        bMaxY,
        localWalls,
        nWalls,
        rSq
      );
      simStartX = preSt.x;
      simStartY = preSt.y;
      simStartVx = preSt.vx;
      simStartVy = preSt.vy;
    }

    const wpDx = waypoint ? waypoint.x - simStartX : 0;
    const wpDy = waypoint ? waypoint.y - simStartY : 0;
    const wpDist = Math.hypot(wpDx, wpDy);
    const wpDirX = wpDist > 1e-4 ? wpDx / wpDist : 0;
    const wpDirY = wpDist > 1e-4 ? wpDy / wpDist : 0;

    if (threats.length === 0) {
      if (wpDist > 1) {
        return {
          action: "steer",
          status: "TAS RUN",
          dirX: wpDirX,
          dirY: wpDirY,
          speedScale: 1,
          minClearance: Infinity,
          ttcMs: Infinity,
          best: {
            endX: meX + wpDirX * playerSpeedPerTick * horizonTicks,
            endY: meY + wpDirY * playerSpeedPerTick * horizonTicks,
            dirX: wpDirX,
            dirY: wpDirY,
            speedScale: 1,
          },
        };
      }
      if (targetZone) {
        const cx = targetZone.x + targetZone.width * 0.5 - meX;
        const cy = targetZone.y + targetZone.height * 0.5 - meY;
        const cl = Math.hypot(cx, cy);
        if (cl > 0.5) {
          return {
            action: "steer",
            status: "ENTER EXIT",
            dirX: cx / cl,
            dirY: cy / cl,
            speedScale: 1,
            minClearance: Infinity,
            ttcMs: Infinity,
            best: null,
          };
        }
      }
      return {
        action: "stop",
        status: "AT_GOAL",
        dirX: 0,
        dirY: 0,
        speedScale: 0,
        minClearance: Infinity,
        ttcMs: Infinity,
        best: null,
      };
    }

    precomputeThreatBuffer(threats, auras, horizonScale, activeZone, localWalls, latTicks);

    const baseCandidates = getCandidateDirections(candidateAngles);
    const totalCandidates = wpDist > 1 ? baseCandidates.length + 1 : baseCandidates.length;

    const makeRes = () => ({
      score: -Infinity,
      minClearance: -Infinity,
      ply1Clearance: -Infinity,
      firstCollisionTick: Infinity,
      firstContactTick: Infinity,
      endX: simStartX,
      endY: simStartY,
      ply1X: simStartX,
      ply1Y: simStartY,
      ply1Vx: 0,
      ply1Vy: 0,
      dirX: 0,
      dirY: 0,
      speedScale: 0,
      reachedSafeFirst: false,
    });

    const evalParams = {
      dirX: 0,
      dirY: 0,
      speedScale: 0,
      startX: simStartX,
      startY: simStartY,
      startVx: simStartVx,
      startVy: simStartVy,
      frictionFactor,
      meRadius,
      playerSpeedPerTick,
      unSlowedSpeedPerTick: Number.isFinite(unSlowedSpeedPerTick) ? unSlowedSpeedPerTick : playerSpeedPerTick,
      inStreamPath: Boolean(inStreamPath),
      safetyMargin: safetyMarginPx,
      bounds,
      localWalls,
      safeZones,
      insideSafe,
      targetZone,
      safePellets,
      waypoint,
      lastAngle: lastChosenAngle,
    };

    const allResults = [];
    let stayMinClearance = -Infinity;
    let bestSafeForwardPly1Clearance = -Infinity;

    for (let i = 0; i < totalCandidates; i++) {
      if (i < baseCandidates.length) {
        const c = baseCandidates[i];
        evalParams.dirX = c.dirX;
        evalParams.dirY = c.dirY;
        evalParams.speedScale = c.speedScale;
      } else {
        evalParams.dirX = wpDirX;
        evalParams.dirY = wpDirY;
        evalParams.speedScale = 1;
      }

      const res = makeRes();
      evaluateCandidate2Ply(evalParams, res);
      allResults.push(res);

      if (evalParams.speedScale === 0) stayMinClearance = res.minClearance;
      if (evalParams.speedScale > 0 && evalParams.dirX * wpDirX + evalParams.dirY * wpDirY > 0.25) {
        if (res.ply1Clearance > bestSafeForwardPly1Clearance) {
          bestSafeForwardPly1Clearance = res.ply1Clearance;
        }
      }
    }

    // Сортируем кандидатов по 1-му проходу
    allResults.sort((a, b) => b.score - a.score);

    // 2-Ply Escape Check: приоритет кандидатам, выжившим в Ply-1 (ply1Clearance >= 0),
    // плюс топ-4 и стоп-ветка, чтобы манёвры с поворотом на t = 5 не отсеивались заранее.
    const effUnSlowed = Number.isFinite(unSlowedSpeedPerTick) ? unSlowedSpeedPerTick : playerSpeedPerTick;
    const effStream = Boolean(inStreamPath);

    const ply2Indices = [];
    const seenIdx = new Uint8Array(allResults.length);
    const maxPly2Checks = CONFIG.ply2BranchCount;
    for (let i = 0; i < allResults.length && ply2Indices.length < maxPly2Checks; i++) {
      if (allResults[i].ply1Clearance >= 0 && !allResults[i].reachedSafeFirst) {
        ply2Indices.push(i);
        seenIdx[i] = 1;
      }
    }
    for (let i = 0; i < allResults.length && ply2Indices.length < maxPly2Checks + 2; i++) {
      if (seenIdx[i]) continue;
      if (i < 4 || allResults[i].speedScale === 0) {
        ply2Indices.push(i);
        seenIdx[i] = 1;
      }
    }

    for (let k = 0; k < ply2Indices.length; k++) {
      const r = allResults[ply2Indices[k]];
      if (r.ply1Clearance < -4 || r.reachedSafeFirst) continue;
      const esc = computePly2EscapeFreedom(
        r.ply1X,
        r.ply1Y,
        r.ply1Vx,
        r.ply1Vy,
        r.dirX,
        r.dirY,
        frictionFactor,
        playerSpeedPerTick,
        effUnSlowed,
        effStream,
        meRadius,
        safetyMarginPx,
        bounds,
        clampBoundsX,
        clampBoundsY,
        bMinX,
        bMaxX,
        bMinY,
        bMaxY,
        localWalls,
        nWalls,
        rSq
      );
      if (esc.safeLanes === 0) {
        r.score -= 5500 - Math.max(-40, esc.bestLaneClr) * 40;
      } else {
        r.score += Math.min(4, esc.safeLanes) * 240 + Math.min(28, Math.max(0, esc.bestLaneClr)) * 6.5;
        if (r.minClearance < 0 && esc.bestLaneClr >= 0) {
          r.score += 6500;
        }
      }
    }

    let best = allResults[0];
    for (let i = 1; i < allResults.length; i++) {
      if (allResults[i].score > best.score) best = allResults[i];
    }

    if (
      insideSafe &&
      wpDist > 4 &&
      stayMinClearance >= 4 &&
      bestSafeForwardPly1Clearance < safeZoneGateMarginPx
    ) {
      return {
        action: "stop",
        status: "WAIT_SAFE",
        dirX: 0,
        dirY: 0,
        speedScale: 0,
        minClearance: bestSafeForwardPly1Clearance,
        ttcMs: Infinity,
        best: null,
      };
    }

    const ttcMs =
      best && best.firstCollisionTick < Infinity ? (best.firstCollisionTick / tps) * 1000 : Infinity;

    if (!best || best.speedScale === 0) {
      return {
        action: "stop",
        status: insideSafe ? "WAIT_SAFE" : "HOLD",
        dirX: 0,
        dirY: 0,
        speedScale: 0,
        minClearance: best ? best.minClearance : Infinity,
        ttcMs,
        best,
      };
    }

    return {
      action: "steer",
      status: best.minClearance < 16 ? "EVADING!" : "TAS RUN",
      dirX: best.dirX,
      dirY: best.dirY,
      speedScale: best.speedScale,
      minClearance: best.minClearance,
      ttcMs,
      best,
    };
  }

  // =========================================================================
  // 7. Способности героев, Candy и сбор пеллетов
  // =========================================================================
  function isAbilityReady(me, ab) {
    if (!ab || ab.locked || ab.disabled) return false;
    if (ab.level !== undefined && ab.level <= 0) return false;
    if ((ab.cooldown || 0) > 0) return false;
    const cost = Number.isFinite(ab.energyCost) ? ab.energyCost : 0;
    return (me.energy ?? 0) >= cost;
  }

  function queueAbilityPulse(gs, keyCode, nowMs) {
    const lastMs = runtime.lastAbilityPulseMs.get(keyCode);
    if (lastMs !== undefined && nowMs - lastMs < 200) return false;
    runtime.lastAbilityPulseMs.set(keyCode, nowMs);
    const list = runtime.abilityPulseByState.get(gs) || [];
    if (!list.includes(keyCode)) list.push(keyCode);
    runtime.abilityPulseByState.set(gs, list);
    return true;
  }

  function isPointSafeFromThreats(px, py, radius, threats, auras, activeZone, extraMargin) {
    if (auras && auras.length > 0) {
      for (let i = 0; i < auras.length; i++) {
        const au = auras[i];
        if (au.slowMult <= 0.35 || au.weight >= 140) {
          const ar = au.radius + radius + 12;
          const dx = px - au.x;
          const dy = py - au.y;
          if (dx * dx + dy * dy < ar * ar) return false;
        }
      }
    }
    const azMinX = activeZone ? activeZone.x : 0;
    const azMaxX = activeZone ? activeZone.x + activeZone.width : 0;
    const azMinY = activeZone ? activeZone.y : 0;
    const azMaxY = activeZone ? activeZone.y + activeZone.height : 0;
    for (let i = 0; i < threats.length; i++) {
      const th = threats[i];
      if (th.kind === "segment") {
        const d = Math.sqrt(pointToSegmentDistSq(px, py, th.ax, th.ay, th.bx, th.by));
        if (d < th.radius + radius + extraMargin) return false;
        continue;
      }
      const req = th.radius + radius + extraMargin;
      const reqSq = req * req;
      const bounce = Boolean(activeZone) && !th.isProjectile && azMaxX - azMinX > th.radius * 2 && azMaxY - azMinY > th.radius * 2;
      for (let st = 0; st <= 12; st += 4) {
        let ex = th.x + th.vx * st;
        let ey = th.y + th.vy * st;
        if (bounce) {
          ex = reflectInBounds(ex, azMinX + th.radius, azMaxX - th.radius);
          ey = reflectInBounds(ey, azMinY + th.radius, azMaxY - th.radius);
        }
        const dx = px - ex;
        const dy = py - ey;
        if (dx * dx + dy * dy < reqSq) return false;
      }
    }
    return true;
  }

  function triggerEmergencyShieldIfNeeded(gs, me, decision, insideSafe, safetyMarginPx, nowMs) {
    if (!CONFIG.autoEmergencyShields || insideSafe || !decision || !decision.best) return;
    const best = decision.best;
    const realContactImminent = best.firstContactTick <= 4.5;
    const ply1Blocked = best.ply1Clearance <= -Math.max(4, safetyMarginPx * 0.65);
    if (!realContactImminent && !ply1Blocked) return;
    const slots = [
      [me.abilityOne, ABILITY_KEY.ONE],
      [me.abilityTwo, ABILITY_KEY.TWO],
      [me.abilityThree, ABILITY_KEY.THREE],
    ];
    for (let i = 0; i < slots.length; i++) {
      const ab = slots[i][0];
      const key = slots[i][1];
      if (!isAbilityReady(me, ab)) continue;
      const t = ab.abilityType;
      if (
        t === ABILITY_TYPE.SUGAR_RUSH ||
        t === ABILITY_TYPE.HARDEN ||
        t === ABILITY_TYPE.PARRY ||
        t === ABILITY_TYPE.DEPART ||
        (t === ABILITY_TYPE.SHIFT && best.firstContactTick <= 2.6)
      ) {
        if (queueAbilityPulse(gs, key, nowMs)) return;
      }
    }
  }

  function processHeroAbilities(gs, me, meX, meY, meRadius, rawSpeed, threats, auras, activeZone, candies, insideSafe, inVictory, nowMs) {
    const ab1 = me.abilityOne;
    const ab2 = me.abilityTwo;

    const stTime =
      me.sweetToothConsumed && Number.isFinite(me.sweetToothConsumedTime) && me.sweetToothConsumedTime > 0
        ? me.sweetToothConsumedTime / 1000
        : 0;
    runtime.lastCandyBuffSec = stTime;

    if (inVictory) return { targetCandy: null, waitForSpawn: false };

    const hasSweetTooth = ab2 && ab2.abilityType === ABILITY_TYPE.SWEET_TOOTH;
    const hasSugarRush = ab1 && ab1.abilityType === ABILITY_TYPE.SUGAR_RUSH;

    if (CONFIG.autoCandy && (hasSweetTooth || hasSugarRush)) {
      let bestCandy = null;
      let bestCandyDist = Infinity;
      const needEnergy = Number.isFinite(me.maxEnergy) && me.maxEnergy > 0 && me.energy < me.maxEnergy * 0.65;
      const wantCandy = !me.sweetToothConsumed || (me.sweetToothConsumedTime ?? 0) < 4000 || needEnergy;

      if (wantCandy && candies.length > 0) {
        for (let i = 0; i < candies.length; i++) {
          const c = candies[i];
          const d = Math.hypot(c.x - meX, c.y - meY);
          if (d > 260) continue;
          if (isPointSafeFromThreats(c.x, c.y, meRadius, threats, auras, activeZone, 14) && d < bestCandyDist) {
            bestCandyDist = d;
            bestCandy = c;
          }
        }
      }

      const needDrop =
        hasSweetTooth &&
        candies.length === 0 &&
        (!me.sweetToothConsumed || (me.sweetToothConsumedTime ?? 0) < 2200 || (me.energy ?? 0) < (me.maxEnergy || 100) * 0.45);

      if (needDrop && isAbilityReady(me, ab2) && (insideSafe || runtime.lastNearestClearance >= 10)) {
        if (queueAbilityPulse(gs, ABILITY_KEY.TWO, nowMs)) {
          runtime.justDroppedCandyUntilMs = nowMs + 180;
        }
      }

      if (hasSugarRush && !insideSafe && !me.sugarRushActivated && isAbilityReady(me, ab1)) {
        const sugarRange = Math.max(95, Math.min(145, 95 + Math.max(0, rawSpeed - 210) * 0.08));
        let dangerNear = runtime.lastNearestClearance < 14;
        if (!dangerNear) {
          for (let i = 0; i < threats.length; i++) {
            const th = threats[i];
            if (th.kind !== "circle") continue;
            const ex = th.x + th.vx * 1.5;
            const ey = th.y + th.vy * 1.5;
            if (Math.hypot(ex - meX, ey - meY) <= sugarRange + th.radius * 0.6) {
              dangerNear = true;
              break;
            }
          }
        }
        if (dangerNear) {
          queueAbilityPulse(gs, ABILITY_KEY.ONE, nowMs);
        }
      }

      const waitForSpawn =
        candies.length === 0 &&
        nowMs < runtime.justDroppedCandyUntilMs &&
        (insideSafe || runtime.lastNearestClearance >= 18);

      return { targetCandy: bestCandy, waitForSpawn };
    }

    if (CONFIG.autoSpeedAbilities && !insideSafe && ab1 && isAbilityReady(me, ab1)) {
      if (ab1.abilityType === ABILITY_TYPE.NIGHT && !me.nightActivated) {
        queueAbilityPulse(gs, ABILITY_KEY.ONE, nowMs);
      } else if (
        ab1.abilityType === ABILITY_TYPE.FLOW &&
        !hasActiveEffect(me, "flow") &&
        (me.energy ?? 0) >= Math.max(20, (me.maxEnergy || 100) * 0.45)
      ) {
        queueAbilityPulse(gs, ABILITY_KEY.ONE, nowMs);
      }
    }

    return { targetCandy: null, waitForSpawn: false };
  }

  function filterSafeOnWayPellets(pellets, threats, auras, activeZone, walls, bounds, meX, meY, meRadius, wpX, wpY) {
    if (!pellets || pellets.length === 0) return { safePellets: [], bestPellet: null };
    const dxW = wpX - meX;
    const dyW = wpY - meY;
    const wLen = Math.hypot(dxW, dyW);
    const ux = wLen > 1e-4 ? dxW / wLen : 1;
    const uy = wLen > 1e-4 ? dyW / wLen : 0;
    const azMinX = activeZone ? activeZone.x : 0;
    const azMaxX = activeZone ? activeZone.x + activeZone.width : 0;
    const azMinY = activeZone ? activeZone.y : 0;
    const azMaxY = activeZone ? activeZone.y + activeZone.height : 0;

    const safe = [];
    let bestPellet = null;
    let bestScore = -Infinity;

    for (let i = 0; i < pellets.length; i++) {
      const p = pellets[i];
      if (bounds) {
        if (
          p.x < bounds.x + meRadius ||
          p.x > bounds.x + bounds.width - meRadius ||
          p.y < bounds.y + meRadius ||
          p.y > bounds.y + bounds.height - meRadius
        ) {
          continue;
        }
      }

      const pdx = p.x - meX;
      const pdy = p.y - meY;
      const dist = Math.hypot(pdx, pdy);
      if (dist > CONFIG.pelletSearchRadius) continue;

      const forwardProj = pdx * ux + pdy * uy;
      const perpDist = Math.abs(pdx * -uy + pdy * ux);
      if (dist > 80 && (forwardProj < -30 || perpDist > CONFIG.pelletMaxSideOffset)) continue;

      if (walls.length > 0 && !hasLineOfSight(meX, meY, p.x, p.y, walls, meRadius + 1)) continue;

      let insideHazardAura = false;
      if (auras && auras.length > 0) {
        for (let aIdx = 0; aIdx < auras.length; aIdx++) {
          const au = auras[aIdx];
          if (au.slowMult <= 0.35 || au.weight >= 140) {
            const ar = au.radius + meRadius + p.radius + 14;
            const dx = p.x - au.x;
            const dy = p.y - au.y;
            if (dx * dx + dy * dy < ar * ar) {
              insideHazardAura = true;
              break;
            }
          }
        }
      }
      if (insideHazardAura) continue;

      let isSafe = true;
      let minEnemyMargin = Infinity;
      for (let j = 0; j < threats.length; j++) {
        const th = threats[j];
        if (th.kind === "segment") {
          const d = Math.sqrt(pointToSegmentDistSq(p.x, p.y, th.ax, th.ay, th.bx, th.by));
          const clr = d - (th.radius + p.radius + meRadius + 16);
          if (clr < 0) {
            isSafe = false;
            break;
          }
          if (clr < minEnemyMargin) minEnemyMargin = clr;
          continue;
        }
        const safeRad = th.radius + p.radius + meRadius + 18;
        const safeRadSq = safeRad * safeRad;
        const bounce = Boolean(activeZone) && !th.isProjectile && azMaxX - azMinX > th.radius * 2 && azMaxY - azMinY > th.radius * 2;
        for (let st = 0; st <= 12; st += 4) {
          let ex = th.x + th.vx * st;
          let ey = th.y + th.vy * st;
          if (bounce) {
            ex = reflectInBounds(ex, azMinX + th.radius, azMaxX - th.radius);
            ey = reflectInBounds(ey, azMinY + th.radius, azMaxY - th.radius);
          }
          const dSq = (p.x - ex) * (p.x - ex) + (p.y - ey) * (p.y - ey);
          if (dSq < safeRadSq) {
            isSafe = false;
            break;
          }
          const margin = Math.sqrt(dSq) - safeRad;
          if (margin < minEnemyMargin) minEnemyMargin = margin;
        }
        if (!isSafe) break;
      }

      if (!isSafe) continue;
      safe.push(p);

      const pScore = forwardProj * 0.65 - dist * 1.15 - perpDist * 0.45 + Math.min(minEnemyMargin, 80) * 0.5;
      if (pScore > bestScore) {
        bestScore = pScore;
        bestPellet = p;
      }
    }

    if (safe.length > 16) {
      safe.sort((a, b) => Math.hypot(a.x - meX, a.y - meY) - Math.hypot(b.x - meX, b.y - meY));
      safe.length = 16;
    }

    return { safePellets: safe, bestPellet };
  }

  // =========================================================================
  // 8. Главный цикл тика бота
  // =========================================================================
  function updateTasBot(gs) {
    const t0 = performance.now();
    const me = gs.self && gs.self.entity;

    if (!CONFIG.enabled || !me || gs.spectating || gs.initial) {
      runtime.botMouseByState.set(gs, undefined);
      runtime.suppressMoveKeysByState.set(gs, false);
      runtime.lastStatus = CONFIG.enabled ? "WAITING" : "OFF";
      runtime.lastDecision = null;
      runtime.lastActiveThreats = [];
      runtime.lastPath = [];
      runtime.prevPlayerPos = null;
      return;
    }

    if (!runtime.runStartMs) runtime.runStartMs = t0;

    const isDead =
      me.deathTimer !== undefined && me.deathTimer !== -1 && !me.predictedRevived;
    const inVoid = me.voidTime !== undefined && me.voidTime > 0 && !me.predictedVoidPorted;
    if (isDead || inVoid) {
      runtime.botMouseByState.set(gs, undefined);
      runtime.suppressMoveKeysByState.set(gs, false);
      runtime.lastStatus = isDead ? "DOWNED" : "VOID";
      runtime.lastDecision = null;
      return;
    }

    // Используем свежую серверную позицию me.x, me.y (синхронизирована с пакетом врагов ent.x, ent.y!)
    const meX = me.x;
    const meY = me.y;
    if (!Number.isFinite(meX) || !Number.isFinite(meY)) {
      runtime.botMouseByState.set(gs, undefined);
      runtime.suppressMoveKeysByState.set(gs, false);
      runtime.lastStatus = "NO_POS";
      return;
    }

    const pkt = gs.packetNumber || 0;
    const prevP = runtime.prevPlayerPos;
    if (!prevP) {
      runtime.playerVel.vx = 0;
      runtime.playerVel.vy = 0;
      runtime.prevPlayerPos = { x: meX, y: meY, packet: pkt };
    } else if (pkt > prevP.packet) {
      const dp = pkt - prevP.packet;
      const vx = (meX - prevP.x) / dp;
      const vy = (meY - prevP.y) / dp;
      if (vx * vx + vy * vy < 6400) {
        runtime.playerVel.vx = vx;
        runtime.playerVel.vy = vy;
      } else {
        runtime.playerVel.vx = 0;
        runtime.playerVel.vy = 0;
      }
      runtime.prevPlayerPos = { x: meX, y: meY, packet: pkt };
    }

    const tps = Number.isFinite(gs.serverTickRate) && gs.serverTickRate > 0 ? gs.serverTickRate : 30;
    const tickMs = 1000 / tps;
    const meRadius = Number.isFinite(me.radius) ? me.radius : CONFIG.defaultPlayerRadius;

    let latencyTicks = 0;
    if (CONFIG.compensateLatency) {
      let rttMs = 0;
      const pStats = gs.performanceStats;
      if (pStats && Array.isArray(pStats.pingSamples) && pStats.pingSamples.length > 0) {
        rttMs = pStats.pingSamples[pStats.pingSamples.length - 1].value || 0;
      } else if (Number.isFinite(gs.rttMs)) {
        rttMs = gs.rttMs;
      } else if (Number.isFinite(gs.ping)) {
        rttMs = gs.ping;
      }
      if (rttMs > 0) {
        latencyTicks = Math.min(CONFIG.maxLatencyCompTicks, Math.max(0, (rttMs * 0.5) / tickMs + 0.5));
      }
    }

    const area = getActiveArea(gs);
    const areaKey = getAreaKey(area);
    if (areaKey && areaKey !== runtime.curAreaKey) {
      if (runtime.curAreaKey) runtime.prevAreaKey = runtime.curAreaKey;
      runtime.curAreaKey = areaKey;
      runtime.visitedAreaKeys.add(areaKey);
      runtime.cachedGrid = null;
      runtime.cachedPath = { sig: "", timeMs: 0, path: [] };
      runtime.cachedTarget = { sig: "", target: null };
      runtime.stuckCheck = { x: meX, y: meY, sinceMs: t0, nudgeTicks: 0, nudgeAngle: 0 };
    }
    runtime.lastAreaLabel = `${area?.regionName || "?"} #${area?.number ?? area?.index ?? "?"}`;

    const zones = getZoneList(area);
    const zonePhys = getZonePhysicsAt(zones, meX, meY);
    let rawSpeed = estimateEffectiveSpeed(me, zonePhys);
    const baseSpeedStat = Number.isFinite(me.speed) ? me.speed : 0;
    runtime.lastSpeedDisplay = Math.round((baseSpeedStat / 30) * 10) / 10;
    const needPellets =
      CONFIG.collectPellets &&
      Math.round(baseSpeedStat * 10) / 10 < CONFIG.pelletMaxSpeedStat;

    const horizonTicks = Math.max(8, Math.min(28, Math.round((CONFIG.lookaheadMs / 1000) * tps)));
    const maxPlayerReach = (rawSpeed / tps) * horizonTicks;
    const padRadius = meRadius + CONFIG.safetyMarginPx + 42;

    const walls = [];
    const threatCandidates = [];
    const auraCandidates = [];
    const rawPellets = [];
    const rawCandies = [];
    const ents = gs.entities || {};
    const meId = gs.self.id;
    let totalEnemyCount = 0;
    let activeSlowAuraMult = 1;

    for (const key in ents) {
      const ent = ents[key];
      if (!ent || ent.id === meId) continue;

      if (ent.wall) {
        const w = Number(ent.width);
        const h = Number(ent.height);
        if (
          Number.isFinite(w) &&
          Number.isFinite(h) &&
          w > 0 &&
          h > 0 &&
          !((ent.texture === undefined || ent.texture === null) && (w === 2000 || h === 2000))
        ) {
          const x = Number(ent.x);
          const y = Number(ent.y);
          if (Number.isFinite(x) && Number.isFinite(y)) {
            walls.push({ x, y, width: w, height: h });
          }
        }
        continue;
      }

      if (ent.removed || ent.isDestroyed || ent.inactive) continue;

      if (needPellets && ent.entityType === ENTITY_PELLET) {
        if (!ent.skipRender && Number.isFinite(ent.x) && Number.isFinite(ent.y)) {
          const pr = Number.isFinite(ent.radius) ? ent.radius : 6;
          if (Math.hypot(ent.x - meX, ent.y - meY) <= CONFIG.pelletSearchRadius + 40) {
            rawPellets.push({ x: ent.x, y: ent.y, radius: pr });
          }
        }
        continue;
      }

      if (ent.entityType === ENTITY_SWEET_TOOTH_ITEM) {
        if (Number.isFinite(ent.x) && Number.isFinite(ent.y)) {
          const cw = Number.isFinite(ent.width) ? ent.width : 20;
          const ch = Number.isFinite(ent.height) ? ent.height : 20;
          rawCandies.push({
            x: ent.x + cw * 0.5,
            y: ent.y + ch * 0.5,
            radius: Math.max(cw, ch) * 0.5,
          });
        }
        continue;
      }

      if (!ent.isEnemy && !ent.isEnemyProjectile) continue;
      totalEnemyCount++;

      const harmlessTimer = Math.min(
        Number.isFinite(ent.harmlessTime) ? ent.harmlessTime : Infinity,
        ent.switchedHarmless && Number.isFinite(ent.switchTime) ? ent.switchTime : Infinity,
        ent.grassHarmless && Number.isFinite(ent.grassTime) ? ent.grassTime : Infinity
      );
      const isHarmlessNow = Boolean(ent.isHarmless || ent.grassHarmless || ent.switchedHarmless);
      if (isHarmlessNow && harmlessTimer > CONFIG.lookaheadMs) {
        if (Number.isFinite(ent.x) && Number.isFinite(ent.y)) {
          resolveEntityVelocity(ent, pkt);
        }
        continue;
      }
      const activateTick = isHarmlessNow && Number.isFinite(harmlessTimer) ? Math.max(0, harmlessTimer / tickMs) : 0;

      if (Array.isArray(ent.beamRenderPoints) && ent.beamRenderPoints.length >= 2) {
        const thick = Number.isFinite(ent.beamThickness) ? ent.beamThickness : 6;
        const reach = maxPlayerReach + thick + padRadius;
        const reachSq = reach * reach;
        for (let i = 0; i < ent.beamRenderPoints.length - 1; i++) {
          const a = ent.beamRenderPoints[i];
          const b = ent.beamRenderPoints[i + 1];
          if (!a || !b || !Number.isFinite(a.x) || !Number.isFinite(b.x)) continue;
          const dSq = pointToSegmentDistSq(meX, meY, a.x, a.y, b.x, b.y);
          if (dSq <= reachSq) {
            threatCandidates.push({
              kind: "segment",
              ax: a.x,
              ay: a.y,
              bx: b.x,
              by: b.y,
              radius: thick,
              vx: 0,
              vy: 0,
              activateTick,
              isProjectile: false,
              square: false,
              priorityDist: Math.sqrt(dSq) - thick,
            });
          }
        }
        continue;
      }

      if (Array.isArray(ent.wallNodes) && ent.wallNodes.length > 0 && Number.isFinite(ent.x) && Number.isFinite(ent.y)) {
        const growthTotal = ent.crystalWallGrowthTotal || 0;
        const growthLeft = ent.crystalWallGrowthLeft || 0;
        const growthDur = ent.crystalWallGrowthDuration || 1;
        const elapsed = growthTotal - growthLeft;
        const positions = [];
        const radii = [];
        for (let i = 0; i < ent.wallNodes.length; i++) {
          const node = ent.wallNodes[i];
          const dt = elapsed - node.t;
          const u = dt > 0 ? Math.min(dt / growthDur, 1) : 0;
          const nr = node.r * u;
          let px = 0;
          let py = 0;
          if (i > 0 && node.parent >= 0 && positions[node.parent]) {
            const parentNode = ent.wallNodes[node.parent];
            const pr = positions[node.parent];
            const dx = node.x - parentNode.x;
            const dy = node.y - parentNode.y;
            const len = Math.hypot(dx, dy);
            const overlap = parentNode.r + node.r - len;
            const step = Math.max(0, (radii[node.parent] || 0) + nr - overlap);
            if (len > 0) {
              px = pr.x + (dx / len) * step;
              py = pr.y + (dy / len) * step;
            }
          }
          positions[i] = { x: px, y: py };
          radii[i] = nr;
          if (nr > 0.5) {
            const wx = ent.x + px;
            const wy = ent.y + py;
            const d = Math.hypot(wx - meX, wy - meY);
            if (d <= maxPlayerReach + nr + padRadius) {
              threatCandidates.push({
                kind: "circle",
                x: wx,
                y: wy,
                vx: 0,
                vy: 0,
                radius: nr,
                activateTick,
                isProjectile: false,
                square: false,
                priorityDist: d - nr,
              });
            }
          }
        }
        continue;
      }

      if (!Number.isFinite(ent.x) || !Number.isFinite(ent.y)) continue;
      const r = Math.max(
        Number.isFinite(ent.radius) ? ent.radius : 0,
        Number.isFinite(ent.visualRadius) ? ent.visualRadius : 0
      );
      if (r <= 0) continue;

      const { vx, vy } = resolveEntityVelocity(ent, pkt);

      const ex = ent.x;
      const ey = ent.y;

      if (ent.effects && typeof ent.effects.list === "function") {
        const effList = ent.effects.list();
        for (let eIdx = 0; eIdx < effList.length; eIdx++) {
          const ef = effList[eIdx];
          if (!ef) continue;
          const ar = Number.isFinite(ef.radius) ? ef.radius : 0;
          if (ar <= 0) continue;
          const slowMult = SLOW_AURA_MULT[ef.effectType];
          const dCenterSq = (meX - ex) * (meX - ex) + (meY - ey) * (meY - ey);
          const sumAR = ar + meRadius;
          if (slowMult !== undefined && dCenterSq < sumAR * sumAR) {
            activeSlowAuraMult *= slowMult;
          }
          const hw = HAZARD_AURA_WEIGHT[ef.effectType];
          if (hw !== undefined && dCenterSq <= (sumAR + maxPlayerReach + 40) * (sumAR + maxPlayerReach + 40)) {
            auraCandidates.push({
              x: ex,
              y: ey,
              vx,
              vy,
              radius: ar,
              enemyRadius: r,
              weight: hw,
              slowMult: slowMult !== undefined ? slowMult : 1,
              dist: Math.sqrt(dCenterSq) - ar,
            });
          }
        }
      }

      const nonlinear = Boolean(ent.provoked || ent.inFear || ent.beamHoming || Number.isFinite(ent.maximumSpeed));
      const padPerTick = (nonlinear ? 0.18 : 0) + (ent.growingTimeLeft > 0 ? 0.28 : 0);
      const maxPad = padPerTick * (horizonTicks + latencyTicks);

      // Радиальный фильтр с учётом отскоков от стен, чтобы не отсеять врага до отскока в игрока
      const maxEnemyTravel = Math.hypot(vx, vy) * (horizonTicks + latencyTicks);
      const curDistRaw = Math.hypot(ex - meX, ey - meY);
      const reachLim = maxPlayerReach + maxEnemyTravel + r + maxPad + padRadius;
      if (curDistRaw > reachLim) continue;

      const curDist = curDistRaw - r;
      const approachBonus = (meX - ex) * vx + (meY - ey) * vy > 0 ? 45 : 0;
      const endEx = ex + vx * horizonTicks;
      const endEy = ey + vy * horizonTicks;
      const segDistSq = pointToSegmentDistSq(meX, meY, ex, ey, endEx, endEy);
      threatCandidates.push({
        kind: "circle",
        x: ex,
        y: ey,
        vx,
        vy,
        radius: r,
        padPerTick,
        activateTick,
        isProjectile: Boolean(ent.isEnemyProjectile),
        square: Boolean(ent.square),
        priorityDist: Math.min(Math.sqrt(segDistSq), curDistRaw) - r - approachBonus + curDist * 0.25,
      });
    }

    const unSlowedSpeedPerTick = rawSpeed / tps;
    if (activeSlowAuraMult < 1 && !me.inStreamPath) {
      rawSpeed *= Math.max(0.15, activeSlowAuraMult);
    }
    const playerSpeedPerTick = rawSpeed / tps;

    if (pkt - runtime.lastPrunePkt >= 30) {
      runtime.lastPrunePkt = pkt;
      for (const [id, info] of runtime.prevEntityPos) {
        if (pkt - info.packet > 30) runtime.prevEntityPos.delete(id);
      }
    }
    runtime.lastTotalEnemies = totalEnemyCount;
    if (threatCandidates.length > CONFIG.maxActiveThreats) {
      threatCandidates.sort((a, b) => a.priorityDist - b.priorityDist);
      threatCandidates.length = CONFIG.maxActiveThreats;
    }
    const threats = threatCandidates;
    if (auraCandidates.length > CONFIG.maxActiveAuras) {
      auraCandidates.sort((a, b) => a.dist - b.dist);
      auraCandidates.length = CONFIG.maxActiveAuras;
    }
    const auras = auraCandidates;

    let insideSafe = false;
    let activeZone = null;
    const safeZones = [];
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (!z) continue;
      if (z.type === ZONE_TYPES.ACTIVE && !activeZone) activeZone = z;
      if (z.type === ZONE_TYPES.SAFE) {
        safeZones.push(z);
        if (pointInRect(meX, meY, z)) insideSafe = true;
      } else if (z.type === ZONE_TYPES.REMOVAL && !circleIntersectsRect(meX, meY, meRadius, z)) {
        walls.push({ x: z.x, y: z.y, width: z.width, height: z.height });
      }
    }

    let bounds = null;
    if (area && Number.isFinite(area.x) && Number.isFinite(area.width) && area.width > 0) {
      bounds = { x: area.x, y: area.y, width: area.width, height: area.height };
    } else if (activeZone) {
      bounds = {
        x: activeZone.x,
        y: activeZone.y,
        width: activeZone.width,
        height: activeZone.height,
      };
    }

    let carryTarget = null;
    if (cfg.combat.autoBotCarry) {
      let bestMate = null;
      for (const k in ents) {
        const mate = ents[k];
        if (!mate || !mate.isPlayer || mate.id === meId || mate.removed || mate.isDestroyed) continue;
        const mateDead = mate.deathTimer !== undefined && mate.deathTimer !== -1 && !mate.predictedRevived;
        if (!mateDead) continue;
        if (!Number.isFinite(mate.x) || !Number.isFinite(mate.y)) continue;
        const d = Math.hypot(mate.x - meX, mate.y - meY);
        const dt = Number.isFinite(mate.deathTimer) ? mate.deathTimer : 999999;
        if (!bestMate || dt < bestMate.dt - 1500 || (Math.abs(dt - bestMate.dt) <= 1500 && d < bestMate.d)) {
          bestMate = { x: mate.x, y: mate.y, dt, d };
        }
      }
      if (bestMate) {
        carryTarget = {
          zone: null,
          kind: "CARRY",
          goalX: bestMate.x,
          goalY: bestMate.y,
          inGoal: false,
        };
      }
    }
    const target = carryTarget || selectTargetZone(gs, me, area, zones, meX, meY, meRadius);
    runtime.lastTargetRect = target ? target.zone : null;
    runtime.lastGoalLabel = target ? target.kind : "NONE";
    runtime.lastGoalDist = target ? Math.hypot(target.goalX - meX, target.goalY - meY) : Infinity;

    const path = target
      ? findPathAStar(areaKey, bounds, walls, meX, meY, target.goalX, target.goalY, meRadius, t0)
      : [];
    runtime.lastPath = path;

    let waypoint = path.length > 0 ? path[0] : null;
    if (path.length > 1) {
      for (let i = path.length - 1; i >= 1; i--) {
        if (hasLineOfSight(meX, meY, path[i].x, path[i].y, walls, meRadius + 1)) {
          waypoint = path[i];
          break;
        }
      }
      if (waypoint === path[0] && Math.hypot(waypoint.x - meX, waypoint.y - meY) < 48) {
        waypoint = path[1];
      }
    }

    let safePellets = [];
    let bestPellet = null;
    if (
      needPellets &&
      rawPellets.length > 0 &&
      waypoint &&
      !(target && target.inGoal) &&
      runtime.lastNearestClearance >= 18
    ) {
      const pelRes = filterSafeOnWayPellets(
        rawPellets,
        threats,
        auras,
        activeZone,
        walls,
        bounds,
        meX,
        meY,
        meRadius,
        waypoint.x,
        waypoint.y
      );
      safePellets = pelRes.safePellets;
      bestPellet = pelRes.bestPellet;
    }
    runtime.lastPelletCount = safePellets.length;
    runtime.lastTargetPellet = bestPellet;

    const abilityState = processHeroAbilities(
      gs,
      me,
      meX,
      meY,
      meRadius,
      rawSpeed,
      threats,
      auras,
      activeZone,
      rawCandies,
      insideSafe,
      Boolean(target && target.inGoal),
      t0
    );
    runtime.lastTargetCandy = abilityState.targetCandy;

    let steerWaypoint = waypoint;
    if (abilityState.targetCandy && !(target && target.inGoal)) {
      steerWaypoint = abilityState.targetCandy;
    } else if (abilityState.waitForSpawn && !(target && target.inGoal)) {
      steerWaypoint = { x: meX, y: meY };
    } else if (bestPellet && !insideSafe && runtime.lastGoalDist > 110) {
      steerWaypoint = bestPellet;
    }

    const dynamicMargin =
      CONFIG.safetyMarginPx + Math.max(0, (rawSpeed - 420) * 0.012);

    const sc = runtime.stuckCheck;
    if (
      Math.hypot(meX - sc.x, meY - sc.y) > 16 ||
      runtime.lastStatus === "WAIT_SAFE" ||
      runtime.lastStatus === "HOLD" ||
      runtime.lastStatus === "VICTORY!"
    ) {
      sc.x = meX;
      sc.y = meY;
      sc.sinceMs = t0;
    } else if (t0 - sc.sinceMs > 2000) {
      sc.nudgeTicks = 12;
      sc.nudgeAngle = (sc.nudgeAngle + Math.PI * 0.65) % (Math.PI * 2);
      sc.sinceMs = t0;
    }
    if (sc.nudgeTicks > 0 && steerWaypoint) {
      sc.nudgeTicks--;
      steerWaypoint = {
        x: meX + Math.cos(sc.nudgeAngle) * 140,
        y: meY + Math.sin(sc.nudgeAngle) * 140,
      };
    }

    const decision = solveVictoryMove({
      meX,
      meY,
      meVx: runtime.playerVel.vx,
      meVy: runtime.playerVel.vy,
      frictionFactor: zonePhys.frictionFactor,
      meRadius,
      playerSpeedPerTick,
      unSlowedSpeedPerTick,
      inStreamPath: Boolean(me.inStreamPath),
      tps,
      bounds,
      walls,
      activeZone,
      safeZones,
      insideSafe,
      threats,
      auras,
      targetZone: target ? target.zone : null,
      safePellets,
      waypoint: steerWaypoint,
      inVictory: Boolean(target && target.inGoal),
      safetyMarginPx: dynamicMargin,
      lookaheadMs: CONFIG.lookaheadMs,
      safeZoneGateMarginPx: CONFIG.safeZoneGateMarginPx,
      candidateAngles: CONFIG.candidateAngles,
      lastChosenAngle: runtime.lastChosenAngle,
      latencyTicks,
      lastCmdVel: runtime.lastCmdVel,
    });

    triggerEmergencyShieldIfNeeded(gs, me, decision, insideSafe, dynamicMargin, t0);

    if (decision.action === "stop") {
      runtime.botMouseByState.set(gs, null);
      runtime.suppressMoveKeysByState.set(gs, true);
      runtime.lastChosenAngle = null;
      runtime.lastCmdVel.vx = 0;
      runtime.lastCmdVel.vy = 0;
    } else {
      const mag =
        decision.speedScale >= 1
          ? 220
          : Math.max(12, Math.round(CONFIG.tpSaturationDist * decision.speedScale));
      runtime.botMouseByState.set(gs, {
        x: Math.round(decision.dirX * mag),
        y: Math.round(decision.dirY * mag),
      });
      runtime.suppressMoveKeysByState.set(gs, true);
      runtime.lastChosenAngle = Math.atan2(decision.dirY, decision.dirX);
      const cmdSpd = playerSpeedPerTick * decision.speedScale;
      runtime.lastCmdVel.vx = decision.dirX * cmdSpd;
      runtime.lastCmdVel.vy = decision.dirY * cmdSpd;
    }

    runtime.lastStatus = decision.status;
    runtime.lastThreatCount = threats.length;
    runtime.lastNearestClearance = decision.minClearance;
    runtime.lastTtcMs = decision.ttcMs;
    runtime.lastDecision = decision;
    runtime.lastActiveThreats = threats;
    runtime.lastSolveMs = performance.now() - t0;
  }

  // =========================================================================
  // 9. Оверлей маршрута и угроз (drBefore)
  // =========================================================================
  function renderDebugOverlay(ctx, camera, me) {
    if (!CONFIG.enabled) return;
    const meX = Number.isFinite(me.predictedX) ? me.predictedX : me.x;
    const meY = Number.isFinite(me.predictedY) ? me.predictedY : me.y;
    if (!Number.isFinite(meX) || !Number.isFinite(meY)) return;

    ctx.save();

    if (runtime.lastTargetRect) {
      const r = runtime.lastTargetRect;
      ctx.strokeStyle = "#ffd700";
      ctx.lineWidth = Math.max(1.5, camera.toScale(2));
      ctx.strokeRect(camera.getX(r.x), camera.getY(r.y), camera.toScale(r.width), camera.toScale(r.height));
    }

    if (runtime.lastPath.length > 0) {
      ctx.beginPath();
      ctx.setLineDash([6, 4]);
      ctx.moveTo(camera.getX(meX), camera.getY(meY));
      for (let i = 0; i < runtime.lastPath.length; i++) {
        ctx.lineTo(camera.getX(runtime.lastPath[i].x), camera.getY(runtime.lastPath[i].y));
      }
      ctx.strokeStyle = "rgba(88, 166, 255, 0.85)";
      ctx.lineWidth = Math.max(1.5, camera.toScale(2));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (runtime.lastActiveThreats.length > 0) {
      ctx.beginPath();
      for (let i = 0; i < runtime.lastActiveThreats.length; i++) {
        const th = runtime.lastActiveThreats[i];
        if (th.kind !== "circle") continue;
        if (Math.abs(th.vx) < 0.05 && Math.abs(th.vy) < 0.05) continue;
        ctx.moveTo(camera.getX(th.x), camera.getY(th.y));
        ctx.lineTo(camera.getX(th.x + th.vx * 12), camera.getY(th.y + th.vy * 12));
      }
      ctx.lineWidth = Math.max(1, camera.toScale(1.2));
      ctx.strokeStyle = "rgba(255, 90, 90, 0.45)";
      ctx.stroke();
    }

    if (runtime.lastTargetPellet) {
      const pel = runtime.lastTargetPellet;
      ctx.beginPath();
      ctx.arc(camera.getX(pel.x), camera.getY(pel.y), Math.max(5, camera.toScale((pel.radius || 6) + 5)), 0, Math.PI * 2);
      ctx.strokeStyle = "#f778ba";
      ctx.lineWidth = Math.max(1.5, camera.toScale(2));
      ctx.stroke();
    }

    if (runtime.lastTargetCandy) {
      const cnd = runtime.lastTargetCandy;
      ctx.beginPath();
      ctx.arc(camera.getX(cnd.x), camera.getY(cnd.y), Math.max(7, camera.toScale((cnd.radius || 10) + 6)), 0, Math.PI * 2);
      ctx.strokeStyle = "#ff80bd";
      ctx.lineWidth = Math.max(2, camera.toScale(2.5));
      ctx.stroke();
    }

    const dec = runtime.lastDecision;
    if (dec && dec.best && dec.action === "steer") {
      const px = camera.getX(meX);
      const py = camera.getY(meY);
      const tx = camera.getX(dec.best.endX);
      const ty = camera.getY(dec.best.endY);

      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = dec.minClearance < 10 ? "#ff5555" : "#00ffaa";
      ctx.lineWidth = Math.max(2, camera.toScale(2.5));
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(tx, ty, Math.max(3, camera.toScale(4)), 0, Math.PI * 2);
      ctx.fillStyle = dec.minClearance < 10 ? "#ff5555" : "#00ffaa";
      ctx.fill();
    }

    ctx.restore();
  }

  // =========================================================================
    function step(gs) {
      CONFIG.enabled = Boolean(cfg.combat.autoBot);
      CONFIG.drawDebug = Boolean(cfg.combat.autoBotVisual);
      if (!CONFIG.enabled || !gs) {
        return null;
      }
      try {
        updateTasBot(gs);
      } catch (err) {
        console.error("[ZeroTix TASBot] tick error:", err);
        return null;
      }
      const botVal = runtime.botMouseByState.get(gs);
      const suppress = Boolean(runtime.suppressMoveKeysByState.get(gs));
      const pulses = runtime.abilityPulseByState.get(gs);
      const outPulses = Array.isArray(pulses) && pulses.length > 0 ? pulses.slice() : [];
      if (outPulses.length > 0) runtime.abilityPulseByState.set(gs, []);
      if (botVal === undefined && !suppress && outPulses.length === 0) {
        return null;
      }
      return {
        mouse: botVal === undefined || botVal === null ? null : { x: botVal.x, y: botVal.y },
        suppress,
        pulses: outPulses,
      };
    }

    function reset(gs) {
      CONFIG.enabled = false;
      if (gs) {
        runtime.botMouseByState.set(gs, undefined);
        runtime.suppressMoveKeysByState.set(gs, false);
        runtime.abilityPulseByState.set(gs, []);
      }
      runtime.lastDecision = null;
      runtime.lastActiveThreats = [];
      runtime.lastPath = [];
      runtime.prevPlayerPos = null;
    }

    return { step, renderDebugOverlay, reset };
  })();

  function ensureStateInputHooked(state) {
    if (!state || state.__aeroInputHooked) return;
    state.__aeroInputHooked = true;
    state.__aeroAntiAfkWasOn = false;
    state.__aeroMouseSettingSent = false;
    state.__aeroLastPacketAt = 0;
    state.__aeroReleaseAb1NextTick = false;
    state.__aeroReleaseActionNextTick = false;
    state.__aeroAutoClingSending = false;
    state.__aeroNecroShot = null;
    state.__aeroAutoDodgeKeys = null;
    state.__aeroAutoDodgeSavedMouse = null;
    state.__aeroAutoFollowKeys = null;
    state.__aeroAutoFollowSavedMouse = null;
    state.__aeroSuppressingKeys = false;

    if (state.keys && typeof state.keys.keyUp === "function" && !state.keys.__aeroKeyUpHooked) {
      state.keys.__aeroKeyUpHooked = true;
      const origKeyUp = state.keys.keyUp;
      state.keys.keyUp = function (k) {
        if (!state.__aeroSuppressingKeys) {
          if (state.__aeroNecroShot) {
            if (state.__aeroNecroShot.suppressedMoveKeys) {
              state.__aeroNecroShot.suppressedMoveKeys = state.__aeroNecroShot.suppressedMoveKeys.filter((x) => x !== k);
            }
            if (k === FOCUS_KEY_TYPE) {
              state.__aeroNecroShot.releaseFocus = false;
            }
          }
          if (Array.isArray(state.__aeroAutoDodgeKeys)) {
            state.__aeroAutoDodgeKeys = state.__aeroAutoDodgeKeys.filter((x) => x !== k);
          }
          if (Array.isArray(state.__aeroAutoFollowKeys)) {
            state.__aeroAutoFollowKeys = state.__aeroAutoFollowKeys.filter((x) => x !== k);
          }
        }
        return origKeyUp.apply(this, arguments);
      };
    }

    if (typeof state.updateSettings === "function") {
      const origUpdateSettings = state.updateSettings;
      state.updateSettings = function (s) {
        if (s && typeof s === "object") {
          state.__aeroLastSettings = { ...s };
        }
        return origUpdateSettings.apply(this, arguments);
      };
    }

    if (typeof state.sendInputs === "function") {
      const origSendInputs = state.sendInputs;
      state.sendInputs = function () {
        const now = performance.now();

        if (this.__aeroReleaseAb1NextTick) {
          this.__aeroReleaseAb1NextTick = false;
          if (this.keys && typeof this.keys.keyUp === "function") {
            this.keys.keyUp(ABILITY_ONE_KEY_TYPE);
          }
        }
        if (this.__aeroReleaseAb2NextTick) {
          this.__aeroReleaseAb2NextTick = false;
          if (this.keys && typeof this.keys.keyUp === "function") {
            this.keys.keyUp(ABILITY_TWO_KEY_TYPE);
          }
        }
        if (this.__aeroReleaseActionNextTick) {
          this.__aeroReleaseActionNextTick = false;
          if (this.keys && typeof this.keys.keyUp === "function") {
            this.keys.keyUp(4); // KeyType.ACTION_KEY = 4
          }
        }

        if (cfg.combat.chronoShadow && cfg.combat.chronoAutoBt && !chronoState.autoBtFiredForDeath) {
          const p = this.self?.entity || chronoState.lastLocalPlayer;
          if (p && isChronoPlayer(p) && isEntityDowned(p)) {
            const tracker = updateChronoTracker(p, this);
            const btCheck = getChronoBacktrackStatus(p);
            const pingMs = getAvgPingMs(this);
            const netMarginMs = Math.max(45, Math.round(pingMs * 0.5 + 30));
            const safeMaxMs = Math.max(200, BACKTRACK_MS - netMarginMs);
            const wantDelayMs = Math.min(Math.max(0, Number(cfg.combat.chronoAutoBtDelayMs) || 0), safeMaxMs);
            if (
              tracker &&
              btCheck.ok &&
              tracker.elapsedDeathMs >= wantDelayMs &&
              tracker.elapsedDeathMs <= safeMaxMs &&
              (!tracker.shadow || !tracker.shadow.downed)
            ) {
              chronoState.autoBtFiredForDeath = true;
              if (this.keys && typeof this.keys.keyDown === "function" && !this.keys.isKeyDown?.(ABILITY_ONE_KEY_TYPE)) {
                this.keys.keyDown(ABILITY_ONE_KEY_TYPE);
                this.__aeroReleaseAb1NextTick = true;
              }
            }
          }
        }

        let skipAntiAfkMouseThisTick = false;
        const localP = this.self?.entity || necroState.lastLocalPlayer || chronoState.lastLocalPlayer;

        // AutoParry (Leono): жмёт 1-ю способность (Parry) за мгновение до касания шара
        if (cfg.combat.autoParry && localP && now - (this.__aeroLastAutoParryAt || 0) >= 180) {
          if (shouldTriggerAutoParry(localP, this)) {
            if (this.keys && typeof this.keys.keyDown === "function" && !this.keys.isKeyDown?.(ABILITY_ONE_KEY_TYPE)) {
              this.keys.keyDown(ABILITY_ONE_KEY_TYPE);
              this.__aeroReleaseAb1NextTick = true;
              this.__aeroLastAutoParryAt = now;
            }
          }
        }

        // AutoCling на Глоба (KeyType.ACTION_KEY = 4): быстрый перезацеп при canCling с защитой от двойного клика
        if (cfg.combat.autoCling && localP) {
          const cs = (this.__aeroClingState ??= {
            cooldownUntil: 0,
            wasClinging: false,
            prevCanCling: false,
            lastActionAt: 0,
            manualUnclingUntil: 0
          });
          const manualActionPress = Boolean(
            !this.__aeroAutoClingSending &&
              this.keys?.isKeyDown?.(4) &&
              !this.previousKeys?.isKeyDown?.(4)
          );
          if (manualActionPress && localP.isClinging) {
            cs.manualUnclingUntil = now + 900;
          }
          if (!localP.canCling) {
            cs.manualUnclingUntil = 0;
          } else if (!cs.prevCanCling) {
            cs.cooldownUntil = 0;
          }
          cs.prevCanCling = Boolean(localP.canCling);

          if (localP.isClinging) {
            cs.wasClinging = true;
          } else {
            if (cs.wasClinging) {
              cs.wasClinging = false;
              if (now - cs.lastActionAt > 140) {
                cs.cooldownUntil = 0;
              }
            }
            if (
              localP.canCling &&
              !isEntityDowned(localP) &&
              now >= cs.cooldownUntil &&
              now >= cs.manualUnclingUntil &&
              this.keys &&
              typeof this.keys.keyDown === "function" &&
              !this.keys.isKeyDown?.(4)
            ) {
              this.__aeroAutoClingSending = true;
              try {
                this.keys.keyDown(4);
              } finally {
                this.__aeroAutoClingSending = false;
              }
              this.__aeroReleaseActionNextTick = true;
              cs.lastActionAt = now;
              const pingMs = typeof getAvgPingMs === "function" ? getAvgPingMs(this) : 50;
              cs.cooldownUntil = now + Math.max(115, Math.round(pingMs * 1.15 + 45));
            }
          }
        } else if (this.__aeroClingState) {
          this.__aeroClingState.wasClinging = Boolean(localP?.isClinging);
          this.__aeroClingState.prevCanCling = Boolean(localP?.canCling);
          this.__aeroClingState.cooldownUntil = 0;
          this.__aeroClingState.manualUnclingUntil = 0;
        }

        const suppressMoveKeysInto = (arr) => {
          if (!this.keys || typeof this.keys.isKeyDown !== "function" || typeof this.keys.keyUp !== "function") return;
          this.__aeroSuppressingKeys = true;
          try {
            for (const k of MOVE_KEY_TYPES) {
              if (this.keys.isKeyDown(k)) {
                this.keys.keyUp(k);
                if (!arr.includes(k)) arr.push(k);
              }
            }
          } finally {
            this.__aeroSuppressingKeys = false;
          }
        };

        // Фаза 2 (Fire) -> Фаза 3 (Restore) -> Фаза 1 (Pre-Aim)
        if (this.__aeroNecroShot) {
          const shot = this.__aeroNecroShot;
          if (shot.phase === "fire") {
            const targets = localP ? findNecroTargets(localP, this) : [];
            const liveAngle = localP ? computeNecroAimAngle(localP, targets) : null;
            const useAngle = liveAngle !== null ? liveAngle : shot.aimAngle;
            const useDist = targets[0]?.dist ?? shot.aimDist;
            const aimMouse = shot.movingMode
              ? { x: Math.round(Math.cos(useAngle) * 1000), y: Math.round(Math.sin(useAngle) * 1000) }
              : toMinimalAimMouse(useAngle, useDist);

            suppressMoveKeysInto(shot.suppressedMoveKeys);
            this.mouseDown = aimMouse;
            skipAntiAfkMouseThisTick = true;

            if (this.keys && typeof this.keys.keyDown === "function") {
              this.keys.keyDown(ABILITY_TWO_KEY_TYPE);
            }
            if (localP) {
              const pPos = getRenderXY(localP);
              necroState.lastCast = {
                at: now,
                ox: pPos.x,
                oy: pPos.y,
                count: Math.max(1, Math.min(5, Number(localP.abilityTwo?.level) || 1)),
                knownIds: snapshotExistingReanimateIds(this),
                tracked: new Map(),
                done: false
              };
            }
            shot.phase = "restore";
          } else if (shot.phase === "restore") {
            this.__aeroNecroShot = null;
            if (this.keys) {
              for (const k of shot.suppressedMoveKeys) {
                if (typeof this.keys.keyDown === "function") this.keys.keyDown(k);
              }
              if (shot.releaseFocus && typeof this.keys.keyUp === "function") {
                this.keys.keyUp(FOCUS_KEY_TYPE);
              }
              if (typeof this.keys.keyUp === "function") {
                this.keys.keyUp(ABILITY_TWO_KEY_TYPE);
              }
            }
            if (!cfg.combat.antiAfk) {
              this.mouseDown = shot.savedMouseDown;
            }
          }
        } else if (cfg.combat.necroAim && localP && isNecroPlayer(localP)) {
          const ab2ManualPress = Boolean(
            this.keys?.isKeyDown?.(ABILITY_TWO_KEY_TYPE) && !this.previousKeys?.isKeyDown?.(ABILITY_TWO_KEY_TYPE)
          );
          const necroStatus = getNecroReanimateStatus(localP);
          const canAuto =
            cfg.combat.necroAutoFire &&
            now >= necroState.pendingUntil &&
            !this.keys?.isKeyDown?.(ABILITY_TWO_KEY_TYPE);

          if ((ab2ManualPress || canAuto) && necroStatus.ok) {
            const targets = findNecroTargets(localP, this);
            const aimAngle = computeNecroAimAngle(localP, targets);
            if (aimAngle !== null) {
              const aimDist = targets[0]?.dist ?? 1280;
              if (this.__aeroLastSettings && !this.__aeroLastSettings.enableMouseMovement) {
                this.settingsInput = { ...this.__aeroLastSettings, enableMouseMovement: true };
                this.__aeroLastSettings.enableMouseMovement = true;
              }

              const savedMouse = this.mouseDown ? { x: this.mouseDown.x, y: this.mouseDown.y } : null;
              const suppressed = [];
              suppressMoveKeysInto(suppressed);

              // В движении используем полный вектор (1000) без Focus, чтобы инерция не сбивала прицел;
              // на месте и при AntiAFK — микро-вектор + Focus (<0.5 px сдвига)
              const movingMode =
                suppressed.length > 0 ||
                Boolean(savedMouse && Math.hypot(savedMouse.x, savedMouse.y) > 25) ||
                Math.hypot(necroState.selfVel.vx, necroState.selfVel.vy) > 25;

              const aimMouse = movingMode
                ? { x: Math.round(Math.cos(aimAngle) * 1000), y: Math.round(Math.sin(aimAngle) * 1000) }
                : toMinimalAimMouse(aimAngle, aimDist);

              let releaseFocus = false;
              if (!movingMode && this.keys && typeof this.keys.keyDown === "function" && !this.keys.isKeyDown?.(FOCUS_KEY_TYPE)) {
                this.keys.keyDown(FOCUS_KEY_TYPE);
                releaseFocus = true;
              }

              if (ab2ManualPress && this.keys && typeof this.keys.keyUp === "function") {
                this.__aeroSuppressingKeys = true;
                try {
                  this.keys.keyUp(ABILITY_TWO_KEY_TYPE);
                } finally {
                  this.__aeroSuppressingKeys = false;
                }
              }

              const pingMs = getAvgPingMs(this);
              necroState.pendingUntil = now + Math.max(600, pingMs * 2 + 280);

              this.__aeroNecroShot = {
                phase: "fire",
                aimAngle,
                aimDist,
                movingMode,
                suppressedMoveKeys: suppressed,
                releaseFocus,
                savedMouseDown: savedMouse
              };
              this.mouseDown = aimMouse;
              skipAntiAfkMouseThisTick = true;
            } else if (ab2ManualPress) {
              const pPos = getRenderXY(localP);
              necroState.lastCast = {
                at: now,
                ox: pPos.x,
                oy: pPos.y,
                count: Math.max(1, Math.min(5, Number(localP.abilityTwo?.level) || 1)),
                knownIds: snapshotExistingReanimateIds(this),
                tracked: new Map(),
                done: false
              };
            }
          } else if (ab2ManualPress && necroStatus.ok) {
            const pPos = getRenderXY(localP);
            necroState.lastCast = {
              at: now,
              ox: pPos.x,
              oy: pPos.y,
              count: Math.max(1, Math.min(5, Number(localP.abilityTwo?.level) || 1)),
              knownIds: snapshotExistingReanimateIds(this),
              tracked: new Map(),
              done: false
            };
          }
        }

        if (this.__aeroReleaseAb3NextTick) {
          this.__aeroReleaseAb3NextTick = false;
          if (this.keys && typeof this.keys.keyUp === "function") {
            this.keys.keyUp(2);
          }
        }

        const tasPlan =
          !this.__aeroNecroShot && cfg.combat.autoBot && localP
            ? tasVictoryBot.step(this)
            : null;
        if (!cfg.combat.autoBot) {
          tasVictoryBot.reset(this);
        }

        if (tasPlan && tasPlan.pulses.length > 0 && this.keys && typeof this.keys.keyDown === "function") {
          for (let pi = 0; pi < tasPlan.pulses.length; pi++) {
            const pk = tasPlan.pulses[pi];
            if (!this.keys.isKeyDown?.(pk)) {
              this.keys.keyDown(pk);
              if (pk === ABILITY_ONE_KEY_TYPE) this.__aeroReleaseAb1NextTick = true;
              else if (pk === ABILITY_TWO_KEY_TYPE) this.__aeroReleaseAb2NextTick = true;
              else if (pk === 2) this.__aeroReleaseAb3NextTick = true;
            }
          }
        }

        const followPlan =
          !this.__aeroNecroShot && !tasPlan && cfg.combat.autoFollow && localP
            ? computeAutoFollowMove(localP, this)
            : null;

        let dodgeActiveNow = false;

        // AutoDodge (wind_ghost + многошаговый обход зажимов) — активен когда выключен AutoBot и не занят выстрелом Necro
        if (!this.__aeroNecroShot && !tasPlan && cfg.combat.autoDodge && localP) {
          // Собираем ручное направление игрока (включая временно подавленные клавиши)
          let mx = 0;
          let my = 0;
          const keyHeld = (k) =>
            Boolean(this.keys?.isKeyDown?.(k) || (Array.isArray(this.__aeroAutoDodgeKeys) && this.__aeroAutoDodgeKeys.includes(k)));
          if (keyHeld(9) || keyHeld(5)) mx -= 1; // LEFT, A
          if (keyHeld(10) || keyHeld(7)) mx += 1; // RIGHT, D
          if (keyHeld(19) || keyHeld(20)) my -= 1; // UP, W
          if (keyHeld(6) || keyHeld(11)) my += 1; // DOWN, S
          if (mx === 0 && my === 0 && !Array.isArray(this.__aeroAutoDodgeKeys) && !Array.isArray(this.__aeroAutoFollowKeys) && this.mouseDown && !cfg.combat.antiAfk) {
            const md = Math.hypot(this.mouseDown.x, this.mouseDown.y);
            if (md > 5) {
              mx = this.mouseDown.x / md;
              my = this.mouseDown.y / md;
            }
          }
          const manualDir = mx !== 0 || my !== 0 ? { x: mx, y: my } : followPlan?.dir || null;

          const dodge = computeWindGhostDodge(localP, this, manualDir, false);
          if (dodge) {
            dodgeActiveNow = true;
            if (this.__aeroLastSettings && !this.__aeroLastSettings.enableMouseMovement) {
              this.settingsInput = { ...this.__aeroLastSettings, enableMouseMovement: true };
              this.__aeroLastSettings.enableMouseMovement = true;
            }
            if (!Array.isArray(this.__aeroAutoDodgeKeys)) {
              this.__aeroAutoDodgeKeys = [];
              this.__aeroAutoDodgeSavedMouse = this.mouseDown ? { x: this.mouseDown.x, y: this.mouseDown.y } : null;
            }
            suppressMoveKeysInto(this.__aeroAutoDodgeKeys);
            if (dodge.speedMult <= 0) {
              this.mouseDown = { x: 0, y: 0 };
            } else {
              const mag = dodge.speedMult >= 0.99 ? 1000 : Math.round(150 * dodge.speedMult);
              this.mouseDown = {
                x: Math.round(Math.cos(dodge.angle) * mag),
                y: Math.round(Math.sin(dodge.angle) * mag)
              };
            }
            skipAntiAfkMouseThisTick = true;
          } else if (Array.isArray(this.__aeroAutoDodgeKeys)) {
            const restoreKeys = this.__aeroAutoDodgeKeys;
            const savedM = this.__aeroAutoDodgeSavedMouse;
            this.__aeroAutoDodgeKeys = null;
            this.__aeroAutoDodgeSavedMouse = null;
            if (this.keys && typeof this.keys.keyDown === "function") {
              for (const k of restoreKeys) this.keys.keyDown(k);
            }
            if (!cfg.combat.antiAfk) {
              this.mouseDown = savedM;
            }
          }
        } else if (Array.isArray(this.__aeroAutoDodgeKeys) && !this.__aeroNecroShot) {
          const restoreKeys = this.__aeroAutoDodgeKeys;
          const savedM = this.__aeroAutoDodgeSavedMouse;
          this.__aeroAutoDodgeKeys = null;
          this.__aeroAutoDodgeSavedMouse = null;
          if (this.keys && typeof this.keys.keyDown === "function") {
            for (const k of restoreKeys) this.keys.keyDown(k);
          }
          if (!cfg.combat.antiAfk) {
            this.mouseDown = savedM;
          }
        }

        // TAS Victory AutoBot / AutoFollow — управляет движением по выбранной траектории
        const movePlan = tasPlan || followPlan;
        if (!this.__aeroNecroShot && !dodgeActiveNow && movePlan) {
          if (this.__aeroLastSettings && !this.__aeroLastSettings.enableMouseMovement) {
            this.settingsInput = { ...this.__aeroLastSettings, enableMouseMovement: true };
            this.__aeroLastSettings.enableMouseMovement = true;
          }
          if (!Array.isArray(this.__aeroAutoFollowKeys)) {
            this.__aeroAutoFollowKeys = [];
            this.__aeroAutoFollowSavedMouse = this.mouseDown ? { x: this.mouseDown.x, y: this.mouseDown.y } : null;
          }
          suppressMoveKeysInto(this.__aeroAutoFollowKeys);
          this.mouseDown = movePlan.mouse;
          skipAntiAfkMouseThisTick = true;
        } else if (Array.isArray(this.__aeroAutoFollowKeys) && !this.__aeroNecroShot && !dodgeActiveNow) {
          const restoreKeys = this.__aeroAutoFollowKeys;
          const savedM = this.__aeroAutoFollowSavedMouse;
          this.__aeroAutoFollowKeys = null;
          this.__aeroAutoFollowSavedMouse = null;
          if (this.keys && typeof this.keys.keyDown === "function") {
            for (const k of restoreKeys) this.keys.keyDown(k);
          }
          if (!cfg.combat.antiAfk) {
            this.mouseDown = savedM;
          }
        }

        if (cfg.combat.antiAfk) {
          this.__aeroAntiAfkWasOn = true;
          if (this.__aeroLastSettings && !this.__aeroLastSettings.enableMouseMovement && !this.__aeroMouseSettingSent) {
            this.settingsInput = { ...this.__aeroLastSettings, enableMouseMovement: true };
            this.__aeroLastSettings.enableMouseMovement = true;
            this.__aeroMouseSettingSent = true;
          }
          if (!skipAntiAfkMouseThisTick) {
            // Имитируем активный курсор строго в центре (0, 0): нулевое движение, но без AFK
            this.mouseDown = { x: 0, y: 0 };
          }
          this.__aeroLastPacketAt = Date.now();
        } else if (this.__aeroAntiAfkWasOn) {
          this.__aeroAntiAfkWasOn = false;
          this.__aeroMouseSettingSent = false;
          if (!skipAntiAfkMouseThisTick) {
            this.mouseDown = null;
          }
        }
        return origSendInputs.apply(this, arguments);
      };
    }
  }

  function drawNecroAimOnCanvas(player, state, ctx, camera) {
    if (!cfg.combat.necroAim || !player || !isNecroPlayer(player)) return;
    necroState.lastLocalPlayer = player;
    tryCalibrateNecroSpread(state);

    if (!cfg.combat.necroAimVisual || !ctx || !camera || isEntityDowned(player)) return;
    const targets = findNecroTargets(player, state);
    if (targets.length === 0) return;

    const primary = targets[0];
    const aimAngle = computeNecroAimAngle(player, targets);
    if (aimAngle === null) return;

    const pPos = getRenderXY(player);
    const px = camera.getX(pPos.x);
    const py = camera.getY(pPos.y);
    const tx = camera.getX(primary.tx);
    const ty = camera.getY(primary.ty);
    const tr = Math.max(4, camera.toScale(primary.r || 15));
    const status = getNecroReanimateStatus(player);
    const color = status.ok ? "#e879f9" : "#f59e0b";

    ctx.save();

    // Линия прицела и траектория пуль (1..5)
    const level = Math.max(1, Math.min(5, Number(player.abilityTwo?.level) || 1));
    const halfStep = (getNecroHalfOffsetDeg(level) * Math.PI) / 180;
    const stepRad = halfStep * 2;
    const offsets =
      level === 1
        ? [0]
        : level === 2
        ? [-halfStep, halfStep]
        : level === 3
        ? [-stepRad, 0, stepRad]
        : level === 4
        ? [-halfStep - stepRad, -halfStep, halfStep, halfStep + stepRad]
        : [-2 * stepRad, -stepRad, 0, stepRad, 2 * stepRad];

    const rayLen = Math.min(REANIMATE_RANGE, primary.dist + 80);
    for (const off of offsets) {
      const ang = aimAngle + off;
      const ex = camera.getX(pPos.x + Math.cos(ang) * rayLen);
      const ey = camera.getY(pPos.y + Math.sin(ang) * rayLen);
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(px, py);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = status.ok ? "rgba(232, 121, 249, 0.38)" : "rgba(245, 158, 11, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(tx, ty, tr + 5, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = "bold 11px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    const lbl = status.ok ? `NECRO AIM (${level}p)` : `NECRO: ${status.reason}`;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.85)";
    ctx.strokeText(lbl, tx, ty - tr - 10);
    ctx.fillStyle = color;
    ctx.fillText(lbl, tx, ty - tr - 10);

    ctx.restore();
  }

  function drawChronoShadowOnCanvas(player, state, ctx, camera) {
    const tracker = updateChronoTracker(player, state);
    if (!tracker || !ctx || !camera || !tracker.shadow) return;

    const pPos = getRenderXY(player);
    const px = camera.getX(pPos.x);
    const py = camera.getY(pPos.y);
    const sx = camera.getX(tracker.shadow.x);
    const sy = camera.getY(tracker.shadow.y);
    const sr = Math.max(4, camera.toScale(tracker.shadow.r || 15));

    const btStatus = getChronoBacktrackStatus(player);
    const pingMs = getAvgPingMs(state);
    const safeWindowMs = BACKTRACK_MS - Math.max(45, Math.round(pingMs * 0.5 + 30));
    const remWindowMs = Math.max(0, BACKTRACK_MS - tracker.elapsedDeathMs);
    const remSafeMs = Math.max(0, safeWindowMs - tracker.elapsedDeathMs);

    const canSelfRevive = tracker.downed
      ? tracker.elapsedDeathMs < BACKTRACK_MS && !tracker.shadow.downed && !player.ignoreRevivalAbilities
      : !tracker.shadow.downed;

    let accentHex = "#00e599";
    let fillRgba = "rgba(0, 229, 153, 0.24)";
    if (!canSelfRevive) {
      accentHex = "#ef4444";
      fillRgba = "rgba(239, 68, 68, 0.2)";
    } else if (!btStatus.ok) {
      accentHex = "#f59e0b";
      fillRgba = "rgba(245, 158, 11, 0.2)";
    }

    ctx.save();

    if (cfg.combat.chronoShadowLine && Number.isFinite(px) && Number.isFinite(py)) {
      ctx.beginPath();
      ctx.setLineDash([5, 5]);
      ctx.moveTo(px, py);
      ctx.lineTo(sx, sy);
      ctx.strokeStyle = canSelfRevive ? "rgba(0, 229, 153, 0.48)" : "rgba(239, 68, 68, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = fillRgba;
    ctx.fill();

    ctx.beginPath();
    ctx.setLineDash([4, 3]);
    ctx.arc(sx, sy, sr + 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    if (tracker.downed && canSelfRevive) {
      const frac = Math.max(0, Math.min(1, remWindowMs / BACKTRACK_MS));
      ctx.beginPath();
      ctx.arc(sx, sy, sr + 6.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.strokeStyle = remSafeMs > 0 ? "#00ffa3" : "#f59e0b";
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(2, sr * 0.22), 0, Math.PI * 2);
    ctx.fillStyle = accentHex;
    ctx.fill();

    ctx.font = "bold 11px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    let label =
      cfg.combat.chronoAutoBt && tracker.effectiveDelayMs > 0
        ? `Тень BT (-${(tracker.lookbackMs / 1000).toFixed(2)}с)`
        : "Тень BT";
    if (tracker.downed) {
      if (cfg.combat.chronoAutoBt && !chronoState.autoBtFiredForDeath && tracker.elapsedDeathMs < tracker.effectiveDelayMs) {
        label = `AutoBT ${((tracker.effectiveDelayMs - tracker.elapsedDeathMs) / 1000).toFixed(2)}с`;
      } else {
        label = canSelfRevive ? `РЕС ${(remWindowMs / 1000).toFixed(2)}с` : "ПОЗДНО (>2.24с)";
      }
    } else if (!tracker.shadow.ready) {
      label = `Буфер ${(tracker.shadow.warmupMs / 1000).toFixed(1)}с`;
    } else if (tracker.shadow.downed) {
      label = `Не реснет (${(tracker.safeUntilReviveMs / 1000).toFixed(2)}с)`;
    } else if (!btStatus.ok) {
      label = `Тень BT (${btStatus.reason})`;
    }

    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.85)";
    ctx.strokeText(label, sx, sy - sr - 10);
    ctx.fillStyle = accentHex;
    ctx.fillText(label, sx, sy - sr - 10);

    if (tracker.downed && Number.isFinite(px) && Number.isFinite(py)) {
      const pr = camera.toScale(player.radius || 15);
      const hudTxt =
        tracker.elapsedDeathMs < BACKTRACK_MS
          ? `BT: ${(remWindowMs / 1000).toFixed(2)}с (безоп. ${(remSafeMs / 1000).toFixed(2)}с)`
          : `BT истёк (>2.24с)`;
      ctx.font = "bold 12px monospace";
      ctx.strokeText(hudTxt, px, py + pr + 18);
      ctx.fillStyle = remSafeMs > 0 && canSelfRevive ? "#00ffa3" : canSelfRevive ? "#f59e0b" : "#ef4444";
      ctx.fillText(hudTxt, px, py + pr + 18);
    }

    ctx.restore();
  }

  function drawHiddenEnemiesOnCanvas(state, ctx, camera) {
    if (!cfg.combat.showHiddenEnemies || !state?.entities || !ctx || !camera) return;

    const ents = state.entities;
    let saved = false;

    for (const k in ents) {
      const e = ents[k];
      if (!e || !e.isEnemy || e.removed || e.skipRender || e.inactive) continue;

      const rWorld = Number.isFinite(e.visualRadius) ? e.visualRadius : Number(e.radius);
      if (!Number.isFinite(rWorld) || rWorld <= 0) continue;

      const alphaCur = Number.isFinite(e.currentTransparency) ? e.currentTransparency : 1;
      const bright = e.brightness;
      const starVis = Number(e.starVisibility);
      const lotus = Number(e.lotusBrightness);

      // Неактивные тыквы игнорируем
      if (
        (typeof e.imageName === "string" && e.imageName.startsWith("pumpkin")) ||
        e.pumpkinActivated !== undefined ||
        e.pumpkinActivationTimer !== undefined
      ) {
        const activating = e.pumpkinActivated || e.imageName === "pumpkin_on" || (Number.isFinite(e.pumpkinActivationTimer) && e.pumpkinActivationTimer > 0);
        if (!activating) continue;
      }

      const isEaten = Boolean(e.isDestroyed);
      const isHiddenOrFade =
        Boolean(e.hidden || e.fading) ||
        alphaCur < 0.78 ||
        (Number.isFinite(bright) && bright < 0.78) ||
        starVis > 0 ||
        (Number.isFinite(lotus) && lotus < 780);

      if (!isEaten && !isHiddenOrFade) continue;

      const pos = getRenderXY(e);
      if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) continue;

      if (!saved) {
        ctx.save();
        saved = true;
      }

      const cx = camera.getX(pos.x);
      const cy = camera.getY(pos.y);
      const cr = Math.max(2, camera.toScale(rWorld));
      const sqAng = e.square && Number.isFinite(e.squareAngle) ? e.squareAngle : 0;

      ctx.save();
      if (e.square) {
        ctx.translate(cx, cy);
        ctx.rotate(sqAng);
        ctx.beginPath();
        ctx.rect(-cr, -cr, cr * 2, cr * 2);
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      }

      if (isEaten) {
        // Съеденные Стеллой / уничтоженные шары
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = "rgba(232, 121, 249, 0.22)";
        ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = Math.max(1.5, camera.toScale(2));
        ctx.stroke();
      } else {
        // Пропадающие ghost, скрытые/тусклые шары
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = typeof e.color === "string" && e.color ? e.color : "#94a3b8";
        ctx.fill();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1.5, camera.toScale(2));
        ctx.stroke();
      }
      ctx.restore();
    }

    if (saved) ctx.restore();
  }

  const ghostEnemyTracker = {
    areaKey: "",
    byId: new Map()
  };

  function stepTrackedGhostEnemy(rec, dt, area, innerWalls) {
    let nx = rec.x + rec.vx * dt;
    let ny = rec.y + rec.vy * dt;
    let vx = rec.vx;
    let vy = rec.vy;
    const r = rec.r;

    if (area && Number.isFinite(area.x) && Number.isFinite(area.y) && area.width > 2 * r && area.height > 2 * r) {
      const minX = area.x + r;
      const maxX = area.x + area.width - r;
      const minY = area.y + r;
      const maxY = area.y + area.height - r;
      if (nx < minX) {
        nx = minX + (minX - nx);
        vx = Math.abs(vx);
      } else if (nx > maxX) {
        nx = maxX - (nx - maxX);
        vx = -Math.abs(vx);
      }
      if (ny < minY) {
        ny = minY + (minY - ny);
        vy = Math.abs(vy);
      } else if (ny > maxY) {
        ny = maxY - (ny - maxY);
        vy = -Math.abs(vy);
      }
    }

    const rSq = r * r;
    for (let i = 0; i < innerWalls.length; i++) {
      const w = innerWalls[i];
      const qx = nx < w.x ? w.x : nx > w.x + w.width ? w.x + w.width : nx;
      const qy = ny < w.y ? w.y : ny > w.y + w.height ? w.y + w.height : ny;
      const dx = nx - qx;
      const dy = ny - qy;
      const dSq = dx * dx + dy * dy;
      if (dSq < rSq && dSq > 1e-8) {
        const d = Math.sqrt(dSq);
        const unx = dx / d;
        const uny = dy / d;
        nx = qx + unx * r;
        ny = qy + uny * r;
        const dot = vx * unx + vy * uny;
        if (dot < 0) {
          vx -= 2 * dot * unx;
          vy -= 2 * dot * uny;
        }
      }
    }

    rec.x = nx;
    rec.y = ny;
    rec.vx = vx;
    rec.vy = vy;
  }

  function updateAndDrawGhostTracker(state, ctx, camera) {
    if (!cfg.combat.showHiddenEnemies || !state?.entities) {
      ghostEnemyTracker.byId.clear();
      return;
    }

    const curAreaKey = getAreaKey(state);
    if (curAreaKey !== ghostEnemyTracker.areaKey) {
      ghostEnemyTracker.areaKey = curAreaKey;
      ghostEnemyTracker.byId.clear();
    }

    const now = performance.now();
    const tps = Number.isFinite(state.serverTickRate) && state.serverTickRate > 0 ? state.serverTickRate : 60;
    const ents = state.entities;
    const presentIds = new Set();
    const innerWalls = [];

    for (const k in ents) {
      const e = ents[k];
      if (!e) continue;
      if (e.wall) {
        const w = Number(e.width);
        const h = Number(e.height);
        if (
          Number.isFinite(w) &&
          Number.isFinite(h) &&
          w > 0 &&
          h > 0 &&
          !((e.texture === undefined || e.texture === null) && (w === 2000 || h === 2000)) &&
          Number.isFinite(e.x) &&
          Number.isFinite(e.y)
        ) {
          innerWalls.push({ x: Number(e.x), y: Number(e.y), width: w, height: h });
        }
        continue;
      }

      if (!e.isEnemy || e.removed || e.skipRender || e.inactive || e.isEnemyProjectile) continue;
      const rWorld = Number.isFinite(e.visualRadius) ? e.visualRadius : Number(e.radius);
      if (!Number.isFinite(rWorld) || rWorld <= 0) continue;

      const pos = getRenderXY(e);
      if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) continue;

      presentIds.add(e.id);
      let vx = Number.isFinite(e._pred?.vx) ? e._pred.vx * tps : Number.isFinite(e.velocityX) ? e.velocityX * tps : 0;
      let vy = Number.isFinite(e._pred?.vy) ? e._pred.vy * tps : Number.isFinite(e.velocityY) ? e.velocityY * tps : 0;

      const prev = ghostEnemyTracker.byId.get(e.id);
      if (!prev) {
        ghostEnemyTracker.byId.set(e.id, {
          id: e.id,
          x: pos.x,
          y: pos.y,
          vx,
          vy,
          r: rWorld,
          color: typeof e.color === "string" && e.color ? e.color : "#94a3b8",
          square: Boolean(e.square),
          sqAngle: Number.isFinite(e.squareAngle) ? e.squareAngle : 0,
          wasDestroyed: Boolean(e.isDestroyed),
          lastSeenAt: now,
          lastStepAt: now,
          missingSince: 0
        });
      } else {
        const dt = (now - prev.lastSeenAt) / 1000;
        if (dt >= 0.014 && dt <= 0.35) {
          const rvx = (pos.x - prev.x) / dt;
          const rvy = (pos.y - prev.y) / dt;
          if (rvx * rvx + rvy * rvy <= 1400 * 1400) {
            if (vx === 0 && vy === 0) {
              vx = prev.vx * 0.25 + rvx * 0.75;
              vy = prev.vy * 0.25 + rvy * 0.75;
            } else {
              vx = vx * 0.75 + rvx * 0.25;
              vy = vy * 0.75 + rvy * 0.25;
            }
          }
        }
        prev.x = pos.x;
        prev.y = pos.y;
        prev.vx = vx;
        prev.vy = vy;
        prev.r = rWorld;
        prev.color = typeof e.color === "string" && e.color ? e.color : prev.color;
        prev.square = Boolean(e.square);
        prev.sqAngle = Number.isFinite(e.squareAngle) ? e.squareAngle : prev.sqAngle;
        prev.wasDestroyed = Boolean(e.isDestroyed);
        prev.lastSeenAt = now;
        prev.lastStepAt = now;
        prev.missingSince = 0;
      }
    }

    // Симулируем и рисуем шары, которые сервер временно убрал из state.entities при исчезновении
    let saved = false;
    const area = state.area;
    const rawZones = area?.zones;
    const areaZones = rawZones ? (typeof rawZones.list === "function" ? rawZones.list() : rawZones) : null;
    if (Array.isArray(areaZones)) {
      for (let i = 0; i < areaZones.length; i++) {
        const z = areaZones[i];
        if (!z) continue;
        if (z.type !== 2 && z.type !== 3 && z.type !== 4 && z.type !== 6) continue;
        const zx = Number(z.x);
        const zy = Number(z.y);
        const zw = Number(z.width);
        const zh = Number(z.height);
        if (Number.isFinite(zx) && Number.isFinite(zy) && Number.isFinite(zw) && Number.isFinite(zh) && zw > 0 && zh > 0) {
          innerWalls.push({ x: zx, y: zy, width: zw, height: zh });
        }
      }
    }
    for (const [id, rec] of ghostEnemyTracker.byId.entries()) {
      if (presentIds.has(id)) continue;
      if (rec.wasDestroyed) {
        ghostEnemyTracker.byId.delete(id);
        continue;
      }
      if (!rec.missingSince) rec.missingSince = now;
      if (now - rec.missingSince > 6500) {
        ghostEnemyTracker.byId.delete(id);
        continue;
      }

      const stepDt = Math.min(0.25, Math.max(0, (now - rec.lastStepAt) / 1000));
      rec.lastStepAt = now;
      if (stepDt > 0 && (rec.vx !== 0 || rec.vy !== 0)) {
        const sub = Math.max(1, Math.ceil(stepDt / 0.02));
        const sdt = stepDt / sub;
        for (let s = 0; s < sub; s++) {
          stepTrackedGhostEnemy(rec, sdt, area, innerWalls);
        }
      }

      if (!ctx || !camera) continue;
      if (!saved) {
        ctx.save();
        saved = true;
      }
      const cx = camera.getX(rec.x);
      const cy = camera.getY(rec.y);
      const cr = Math.max(2, camera.toScale(rec.r));

      ctx.save();
      if (rec.square) {
        ctx.translate(cx, cy);
        ctx.rotate(rec.sqAngle || 0);
        ctx.beginPath();
        ctx.rect(-cr, -cr, cr * 2, cr * 2);
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      }
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = rec.color;
      ctx.fill();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(1.5, camera.toScale(2));
      ctx.stroke();
      ctx.restore();
    }
    if (saved) ctx.restore();
  }

  function applyLightingSetting(state) {
    if (!state) return;
    const areas = [state.area, state.predictedAreaEntity];
    for (let i = 0; i < areas.length; i++) {
      const a = areas[i];
      if (!a || !Number.isFinite(a.lighting)) continue;
      if (a.__aeroOrigLighting === undefined && a.lighting < 1) {
        a.__aeroOrigLighting = a.lighting;
      }
      if (cfg.combat.disableDarkness) {
        a.lighting = 1;
      } else if (a.__aeroOrigLighting !== undefined) {
        a.lighting = a.__aeroOrigLighting;
      }
    }
  }

  function drawAbilityCooldownsOnCanvas(state, player, ctx, cardOverride) {
    const card = cardOverride || state?.heroInfoCard;
    const btns = card?.buttons || player?.buttons;
    if (!cfg.combat.abilityCooldownTimers || !ctx || !btns) return;
    const src = card || player;
    const slots = [
      { ab: src?.abilityOne || player?.abilityOne, btn: btns.useAbilityOne, isThird: false },
      { ab: src?.abilityTwo || player?.abilityTwo, btn: btns.useAbilityTwo, isThird: false },
      { ab: src?.abilityThree || player?.abilityThree, btn: btns.useAbilityThree, isThird: true }
    ];
    let saved = false;
    for (let i = 0; i < slots.length; i++) {
      const { ab, btn, isThird } = slots[i];
      if (!ab || !btn || ab.locked) continue;
      if (isThird && (ab.abilityType === undefined || src?.abilityRemoved || player?.abilityRemoved)) continue;
      if (!Number.isFinite(btn.x) || !Number.isFinite(btn.y) || !(btn.width > 0) || !(btn.height > 0)) continue;
      if (!Number.isFinite(ab.cooldown) || ab.cooldown <= 0) continue;

      if (!saved) {
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        saved = true;
      }
      const isMs = Number.isFinite(ab.totalCooldown) && ab.totalCooldown > 0 ? ab.totalCooldown > 120 : ab.cooldown > 120;
      const sec = Math.max(0, isMs ? ab.cooldown / 1000 : ab.cooldown);
      const label = sec >= 10 ? `${Math.ceil(sec)}с` : `${sec.toFixed(1)}с`;
      const fontSize = Math.max(11, Math.min(20, Math.round(btn.height * 0.34)));
      const cx = btn.x + btn.width * 0.5;
      const cy = btn.y + btn.height * 0.5;
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.92)";
      ctx.strokeText(label, cx, cy);
      ctx.fillStyle = sec <= 1.0 ? "#fde047" : "#ffffff";
      ctx.fillText(label, cx, cy);
    }
    if (saved) ctx.restore();
  }

  function resolveEnemyPatternTimer(e) {
    const predMs = Number.isFinite(e._pred?.ms) ? e._pred.ms : 0;
    const adjDown = (v) => Math.max(0, v - predMs);
    const adjUp = (elapsed, total) => Math.max(0, total - (elapsed + predMs));

    if (e.releaseReady === true) {
      return { ms: 0, color: "#ef4444" };
    }
    if (Number.isFinite(e.releaseTime) && (e.releaseTime > 0 || Number.isFinite(e.releaseInterval))) {
      const ms = adjDown(e.releaseTime);
      return { ms, color: ms <= 500 ? "#ef4444" : "#facc15" };
    }
    if (e.switchedHarmless !== undefined && Number.isFinite(e.switchTime) && e.switchTime > 0) {
      return { ms: adjDown(e.switchTime), color: e.switchedHarmless ? "#4ade80" : "#fb923c" };
    }
    if (Number.isFinite(e.slashTime) && e.slashTime > 0) {
      const ms = adjDown(e.slashTime);
      return { ms, color: ms <= 600 ? "#ef4444" : "#f87171" };
    }
    if (Number.isFinite(e.poweredTime) && e.poweredTime > 0 && Number.isFinite(e.poweredTimeInterval) && e.poweredTime < e.poweredTimeInterval) {
      return { ms: adjDown(e.poweredTime), color: "#fde047" };
    }
    if (e.dashSpeed !== undefined || e.timeSinceLastDash !== undefined) {
      if (Number.isFinite(e.timePreparing) && e.timePreparing > 0) {
        return { ms: adjUp(e.timePreparing, 750), color: "#f87171" };
      }
      if (Number.isFinite(e.timeDashing) && e.timeDashing > 0) {
        return { ms: adjUp(e.timeDashing, 3000), color: "#38bdf8" };
      }
      if (Number.isFinite(e.timeSinceLastDash) && e.timeSinceLastDash >= 0 && e.timeSinceLastDash < 750) {
        return { ms: adjUp(e.timeSinceLastDash, 750), color: "#93c5fd" };
      }
    }
    if (e.lungeTimer !== undefined || e.lungeCooldownTimer !== undefined) {
      if (Number.isFinite(e.timeDuringLunge) && e.timeDuringLunge > 0) {
        return { ms: adjUp(e.timeDuringLunge, 2000), color: "#38bdf8" };
      }
      if (Number.isFinite(e.lungeCooldownTimer) && e.lungeCooldownTimer > 0) {
        return { ms: adjUp(e.lungeCooldownTimer, 500), color: "#93c5fd" };
      }
      if (Number.isFinite(e.lungeTimer) && e.lungeTimer > 0) {
        return { ms: adjUp(e.lungeTimer, 1500), color: "#f87171" };
      }
    }
    if (Number.isFinite(e.pauseTime) && Number.isFinite(e.pauseInterval) && e.pauseInterval > 0) {
      if (e.pauseTime > 0 || e.teleportDistance !== undefined) {
        return { ms: adjUp(e.pauseTime, e.pauseInterval), color: "#c084fc" };
      }
    }
    if (Number.isFinite(e.treeTimeSinceShake) && Number.isFinite(e.treeShakeTime) && e.treeShakeTime > 0) {
      return { ms: adjUp(e.treeTimeSinceShake, e.treeShakeTime), color: "#a3e635" };
    }
    if (e.timePreparing !== undefined && e.timeLurching !== undefined) {
      if (Number.isFinite(e.timePreparing) && e.timePreparing > 0) {
        return { ms: adjUp(e.timePreparing, 300), color: "#f87171" };
      }
      if (Number.isFinite(e.timeLurching) && e.timeLurching > 0) {
        return { ms: adjUp(e.timeLurching, 650), color: "#38bdf8" };
      }
    }
    const extraFields = ["explodiorbTime", "growTimeLeft", "stallTimeLeft", "mortarTime", "shatterTime", "growingTimeLeft", "harmlessTime"];
    for (let i = 0; i < extraFields.length; i++) {
      const val = e[extraFields[i]];
      if (Number.isFinite(val) && val > 0) {
        return { ms: adjDown(val), color: extraFields[i] === "harmlessTime" ? "#4ade80" : "#38bdf8" };
      }
    }
    return null;
  }

  function drawEnemyPatternTimersOnCanvas(state, ctx, camera) {
    if (!cfg.combat.enemyPatternTimers || !state?.entities || !ctx || !camera) return;
    const ents = state.entities;
    const cw = ctx.canvas ? ctx.canvas.width : 4000;
    const ch = ctx.canvas ? ctx.canvas.height : 4000;
    let saved = false;

    for (const k in ents) {
      const e = ents[k];
      if (!e || !e.isEnemy || e.removed || e.isDestroyed || e.isEnemyProjectile || e.inactive || e.skipRender) continue;
      const info = resolveEnemyPatternTimer(e);
      if (!info) continue;

      const pos = getRenderXY(e);
      if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) continue;
      const cx = camera.getX(pos.x);
      const cy = camera.getY(pos.y);
      if (cx < -60 || cx > cw + 60 || cy < -60 || cy > ch + 60) continue;

      const rWorld = Number.isFinite(e.visualRadius) ? e.visualRadius : Number(e.radius) || 15;
      const cr = Math.max(4, camera.toScale(rWorld));
      if (!saved) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        saved = true;
      }
      const sec = Math.max(0, info.ms / 1000);
      const text = sec >= 10 ? `${Math.ceil(sec)}с` : `${sec.toFixed(1)}с`;
      const fontSize = Math.max(10, Math.min(15, Math.round(camera.toScale(12))));
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.9)";
      const ty = cy - cr - 4;
      ctx.strokeText(text, cx, ty);
      ctx.fillStyle = info.color;
      ctx.fillText(text, cx, ty);
    }
    if (saved) ctx.restore();
  }

  function renderAllCombatOverlays(player, state, ctx, camera) {
    drawHiddenEnemiesOnCanvas(state, ctx, camera);
    updateAndDrawGhostTracker(state, ctx, camera);
    drawEnemyPatternTimersOnCanvas(state, ctx, camera);
    drawChronoShadowOnCanvas(player, state, ctx, camera);
    drawNecroAimOnCanvas(player, state, ctx, camera);
    drawAutoFollowOnCanvas(ctx, camera);
    if (cfg.combat.autoBot && cfg.combat.autoBotVisual) tasVictoryBot.renderDebugOverlay(ctx, camera, player);
    drawAutoDodgeOnCanvas(player, state, ctx, camera);

    if (!cfg.combat.antiAfk || !cfg.combat.antiAfkIndicator || !ctx || !player) return;

    ctx.save();

    if (camera && Number.isFinite(player.x) && Number.isFinite(player.y)) {
      const pPos = getRenderXY(player);
      const px = camera.getX(pPos.x);
      const py = camera.getY(pPos.y);
      const ch = Math.max(4, camera.toScale(5));
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px - ch, py);
      ctx.lineTo(px + ch, py);
      ctx.moveTo(px, py - ch);
      ctx.lineTo(px, py + ch);
      ctx.stroke();
    }

    const bx = 12;
    const by = (ctx.canvas?.height || 720) - 38;
    ctx.fillStyle = "rgba(11, 13, 19, 0.8)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 1;
    ctx.fillRect(bx, by, 148, 26);
    ctx.strokeRect(bx, by, 148, 26);

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(bx + 12, by + 13, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "bold 12px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = "#f1f5f9";
    ctx.fillText("AntiAfk: (0, 0)", bx + 23, by + 17);

    ctx.restore();
  }

  function ensureClientRenderHooked(state) {
    const c = win.client;
    if (c) {
      if (typeof c.render === "function" && !c.__aeroRenderHooked) {
        c.__aeroRenderHooked = true;
        const origRender = c.render;
        c.render = function (st) {
          applyLightingSetting(st);
          return origRender.apply(this, arguments);
        };
      }
      if (typeof c.renderHUD === "function" && !c.__aeroHudHooked) {
        c.__aeroHudHooked = true;
        const origRenderHUD = c.renderHUD;
        c.renderHUD = function (st) {
          const player = st?.self?.entity || necroState.lastLocalPlayer || chronoState.lastLocalPlayer;
          if (player && this.context && this.camera) {
            renderAllCombatOverlays(player, st, this.context, this.camera);
          }
          const res = origRenderHUD.apply(this, arguments);
          if (this.context && !st?.heroInfoCard?.__aeroCardHooked) {
            drawAbilityCooldownsOnCanvas(st, player, this.context);
          }
          return res;
        };
      }
    }
    const card = state?.heroInfoCard || c?.state?.heroInfoCard;
    if (card && typeof card.render === "function" && !card.__aeroCardHooked) {
      card.__aeroCardHooked = true;
      const origCardRender = card.render;
      card.render = function (ctxArg, cameraArg, stateArg) {
        const res = origCardRender.apply(this, arguments);
        try {
          const st = stateArg || win.client?.state || state;
          drawAbilityCooldownsOnCanvas(st, st?.self?.entity, ctxArg, this);
        } catch (err) {
          console.error("[ZeroTix] card.render error:", err);
        }
        return res;
      };
    }
  }

  function applyAntiAfkAndDraw(player, ctx, camera) {
    const state = win.client?.state;
    ensureStateInputHooked(state);
    ensureClientRenderHooked(state);

    if (state) {
      applyLightingSetting(state);
      if (cfg.combat.antiAfk) {
        state.__aeroAntiAfkWasOn = true;
        if (!state.__aeroNecroShot && !state.__aeroAutoDodgeKeys && !state.__aeroAutoFollowKeys) {
          state.mouseDown = { x: 0, y: 0 };
        }
      } else if (state.__aeroAntiAfkWasOn) {
        state.__aeroAntiAfkWasOn = false;
        state.__aeroMouseSettingSent = false;
        if (!state.__aeroNecroShot && !state.__aeroAutoDodgeKeys && !state.__aeroAutoFollowKeys) {
          state.mouseDown = null;
        }
      }
    }

    if (!win.client?.__aeroHudHooked) {
      renderAllCombatOverlays(player, state, ctx, camera);
      if (!state?.heroInfoCard?.__aeroCardHooked) {
        drawAbilityCooldownsOnCanvas(state, player, ctx);
      }
    }
  }

  function resolveSpriteSrc(assetKey) {
    if (!assetKey) return null;
    if (previewCache.has(assetKey)) return previewCache.get(assetKey);

    const objMap = win.client?.imgs?.obj;
    if (!objMap) return null;
    const entry = objMap[assetKey];
    if (!entry) return null;

    let src = null;
    try {
      if (typeof entry.getPreviewImage === "function") {
        const prev = entry.getPreviewImage();
        if (prev && !prev.blank && prev.src) src = prev.src;
      }
      if (!src && typeof entry.getImage === "function") {
        const img = entry.getImage(false);
        if (img && img.src) src = img.src;
      }
      if (!src && entry.src && !entry.blank) {
        src = entry.src;
      }
    } catch {
      src = null;
    }

    if (src) previewCache.set(assetKey, src);
    return src;
  }

  const SVG_USER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`;
  const SVG_NONE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><line x1="6.3" y1="6.3" x2="17.7" y2="17.7"/></svg>`;
  const SVG_CHECK = `<svg viewBox="0 0 16 16" fill="none" stroke="#0b0d13" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/></svg>`;

  function createMenu() {
    if (overlayEl) return;

    const style = document.createElement("style");
    style.textContent = `
      #aero-mod-overlay {
        --aero-accent: #38bdf8;
        --aero-accent-glow: rgba(56, 189, 248, 0.35);
        --aero-bg-top: rgba(19, 24, 38, 0.96);
        --aero-bg-bot: rgba(7, 9, 15, 0.96);
        --aero-blur: 9px;
        --aero-radius: 16px;
        --aero-cols: 4;
        position: fixed;
        inset: 0;
        background: radial-gradient(circle at 50% 42%, rgba(20, 28, 48, 0.56), rgba(4, 5, 9, 0.82));
        backdrop-filter: blur(var(--aero-blur)) saturate(1.2);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 2147483647;
        font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        color: #e5e7eb;
        user-select: none;
        perspective: 1400px;
      }
      #aero-mod-overlay.open {
        display: flex;
      }
      @keyframes aeroPopIn {
        from { opacity: 0; transform: translateY(14px) scale(0.96) rotateX(3deg); }
        to { opacity: 1; transform: translateY(0) scale(1) rotateX(0deg); }
      }
      .aero-window {
        width: 1060px;
        max-width: calc(100vw - 28px);
        height: 670px;
        max-height: calc(100vh - 28px);
        background:
          radial-gradient(ellipse at top right, var(--aero-accent-glow), transparent 45%),
          radial-gradient(ellipse at bottom left, rgba(168, 85, 247, 0.06), transparent 45%),
          linear-gradient(165deg, var(--aero-bg-top) 0%, var(--aero-bg-bot) 100%);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: var(--aero-radius);
        box-shadow:
          0 35px 90px rgba(0, 0, 0, 0.88),
          0 0 0 1px rgba(0, 0, 0, 0.65),
          inset 0 1px 0 rgba(255, 255, 255, 0.12),
          inset 0 -1px 0 rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        animation: aeroPopIn 0.2s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .aero-topbar {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        padding: 0 18px;
        height: 56px;
        background: linear-gradient(180deg, rgba(28, 34, 52, 0.85) 0%, rgba(16, 19, 30, 0.92) 100%);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.45);
        cursor: grab;
        flex-shrink: 0;
      }
      .aero-topbar:active {
        cursor: grabbing;
      }
      .aero-main-tabs {
        grid-column: 2;
        justify-self: center;
        display: flex;
        gap: 10px;
        height: 100%;
        align-items: center;
      }
      .aero-main-tab {
        padding: 9px 24px;
        background: transparent;
        border: 1px solid transparent;
        border-radius: 10px;
        color: #7e87a0;
        font-size: 14.5px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.16s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .aero-main-tab:hover {
        color: #e2e8f0;
        background: rgba(255, 255, 255, 0.05);
      }
      .aero-main-tab.active {
        color: #ffffff;
        background: linear-gradient(180deg, #2a334d 0%, #1a2033 100%);
        border-color: rgba(255, 255, 255, 0.18);
        box-shadow:
          0 4px 12px rgba(0, 0, 0, 0.5),
          0 2px 0 rgba(0, 0, 0, 0.45),
          inset 0 1px 0 rgba(255, 255, 255, 0.18);
      }
      .aero-top-right {
        grid-column: 3;
        justify-self: end;
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .aero-esc-badge {
        font-size: 11px;
        font-weight: 700;
        color: #9ca3af;
        background: linear-gradient(180deg, #21273b 0%, #131724 100%);
        border: 1px solid #303852;
        box-shadow: 0 3px 0 #090b10, inset 0 1px 0 rgba(255, 255, 255, 0.1);
        padding: 3px 10px;
        border-radius: 6px;
      }
      .aero-subbar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 10px 16px;
        background: rgba(12, 15, 24, 0.9);
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        flex-shrink: 0;
      }
      .aero-subtab {
        padding: 7px 17px;
        border-radius: 8px;
        border: 1px solid transparent;
        background: transparent;
        color: #848ca2;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .aero-subtab:hover {
        color: #e5e7eb;
        background: rgba(255, 255, 255, 0.04);
      }
      .aero-subtab.active {
        color: #ffffff;
        background: linear-gradient(180deg, #222940 0%, #161b2b 100%);
        border-color: rgba(255, 255, 255, 0.15);
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }
      .aero-scroll {
        flex: 1;
        overflow-y: auto;
        padding: 14px 16px 18px;
        display: flex;
        flex-direction: column;
      }
      .aero-scroll.no-scroll-pad {
        overflow: hidden;
        padding: 14px 16px;
      }
      .aero-scroll::-webkit-scrollbar,
      .aero-skin-right::-webkit-scrollbar {
        width: 8px;
      }
      .aero-scroll::-webkit-scrollbar-thumb,
      .aero-skin-right::-webkit-scrollbar-thumb {
        background: #272e42;
        border-radius: 4px;
      }
      .aero-skin-right {
        overflow-y: auto;
        padding-right: 6px;
        min-height: 0;
      }
      .aero-section {
        margin-bottom: 16px;
      }
      .aero-sec-header {
        display: flex;
        align-items: center;
        gap: 7px;
        margin-bottom: 9px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.75px;
        color: #7c849b;
        text-transform: uppercase;
      }
      .aero-sec-count {
        font-size: 10px;
        font-weight: 700;
        color: #cbd5e1;
        background: linear-gradient(180deg, #22293e 0%, #151928 100%);
        border: 1px solid #2c354e;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
        padding: 1px 7px;
        border-radius: 5px;
      }
      .aero-grid {
        display: grid;
        grid-template-columns: repeat(var(--aero-cols, 4), minmax(0, 1fr));
        gap: 10px;
      }
      @media (max-width: 860px) {
        .aero-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      .aero-card {
        position: relative;
        background: linear-gradient(180deg, #161b2b 0%, #0e111b 100%);
        border: 1px solid #252c40;
        border-radius: 11px;
        padding: 14px 8px 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        cursor: pointer;
        min-height: 96px;
        transform-style: preserve-3d;
        box-shadow:
          0 6px 14px rgba(0, 0, 0, 0.45),
          0 2px 0 #090b12,
          inset 0 1px 0 rgba(255, 255, 255, 0.07);
        transition: transform 0.15s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      }
      .aero-card:hover {
        transform: translateY(-3px) rotateX(4deg);
        background: linear-gradient(180deg, #1d2438 0%, #121625 100%);
        border-color: #414c6d;
        box-shadow:
          0 14px 26px rgba(0, 0, 0, 0.62),
          0 3px 0 #090b12,
          inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }
      #aero-mod-overlay.no-3d-hover .aero-card:hover {
        transform: none;
      }
      .aero-card:active {
        transform: translateY(1px) scale(0.98);
      }
      .aero-card.selected {
        background: linear-gradient(180deg, #202840 0%, #131829 100%);
        border: 2px solid #ffffff;
        padding: 13px 7px 9px;
        box-shadow:
          0 12px 28px rgba(0, 0, 0, 0.68),
          0 0 20px rgba(255, 255, 255, 0.15),
          inset 0 1px 0 rgba(255, 255, 255, 0.2);
      }
      .aero-check {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: linear-gradient(180deg, #ffffff 0%, #dbeafe 100%);
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.5);
        display: none;
        align-items: center;
        justify-content: center;
      }
      .aero-card.selected .aero-check {
        display: flex;
      }
      .aero-check svg {
        width: 11px;
        height: 11px;
      }
      .aero-avatar {
        position: relative;
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 26%, #3c4768 0%, #1b2133 58%, #0c0f18 100%);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow:
          0 7px 14px rgba(0, 0, 0, 0.65),
          inset 0 2px 3px rgba(255, 255, 255, 0.22),
          inset 0 -3px 5px rgba(0, 0, 0, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #9ca3af;
      }
      .aero-avatar svg {
        width: 20px;
        height: 20px;
      }
      .aero-avatar img {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 64px;
        height: 64px;
        transform: translate(-50%, -50%);
        object-fit: contain;
        filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.65));
        pointer-events: none;
      }
      .aero-card-label {
        font-size: 11.5px;
        font-weight: 500;
        color: #d1d5db;
        text-align: center;
        line-height: 1.25;
        word-break: break-word;
      }
      .aero-card.selected .aero-card-label {
        color: #ffffff;
        font-weight: 600;
      }

      /* 2D/3D Studio layout for SkinChanger and Combat */
      .aero-studio {
        display: grid;
        grid-template-columns: 285px 1fr;
        gap: 14px;
        flex: 1;
        min-height: 0;
        height: 100%;
        align-items: stretch;
      }
      .aero-studio.preview-right {
        grid-template-columns: 1fr 285px;
      }
      .aero-studio.preview-right .aero-stage-card {
        order: 2;
      }
      .aero-studio.preview-hidden {
        grid-template-columns: 1fr;
      }
      .aero-studio.preview-hidden .aero-stage-card {
        display: none;
      }
      @media (max-width: 780px) {
        .aero-studio {
          grid-template-columns: 1fr;
          overflow-y: auto;
        }
      }
      .aero-stage-card {
        background:
          radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.14), transparent 64%),
          linear-gradient(180deg, #161c2d 0%, #0b0e17 100%);
        border: 1px solid #283047;
        border-radius: 14px;
        box-shadow:
          0 16px 34px rgba(0, 0, 0, 0.55),
          inset 0 1px 0 rgba(255, 255, 255, 0.09);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 16px;
        position: relative;
        overflow: hidden;
      }
      .aero-stage-title {
        position: absolute;
        top: 12px;
        left: 14px;
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.75px;
        color: #8b95b0;
        text-transform: uppercase;
      }
      .aero-stage-canvas {
        width: 245px;
        height: 245px;
      }
      .aero-stage-sub {
        margin-top: 4px;
        font-size: 11.5px;
        color: #8b94ab;
        text-align: center;
      }
      .aero-form-panel {
        background: linear-gradient(180deg, #141928 0%, #0d1019 100%);
        border: 1px solid #252c40;
        border-radius: 14px;
        padding: 16px;
        box-shadow:
          0 14px 30px rgba(0, 0, 0, 0.48),
          inset 0 1px 0 rgba(255, 255, 255, 0.08);
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .aero-control-card {
        background: linear-gradient(180deg, #192033 0%, #111522 100%);
        border: 1px solid #283047;
        border-radius: 11px;
        padding: 13px 15px;
        box-shadow:
          0 6px 14px rgba(0, 0, 0, 0.34),
          0 2px 0 #090b12,
          inset 0 1px 0 rgba(255, 255, 255, 0.07);
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .aero-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        font-size: 13px;
        color: #e2e8f0;
      }
      .aero-row-desc {
        display: none !important;
      }
      .aero-input-wrap {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .aero-text-input {
        flex: 1;
        padding: 8px 11px;
        border-radius: 8px;
        border: 1px solid #2d364e;
        background: #0a0d15;
        color: #ffffff;
        font-size: 13px;
        outline: none;
        box-shadow: inset 0 2px 7px rgba(0, 0, 0, 0.55);
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .aero-text-input:focus {
        border-color: #38bdf8;
        box-shadow: inset 0 2px 7px rgba(0, 0, 0, 0.55), 0 0 0 2px rgba(56, 189, 248, 0.22);
      }

      /* 3D Pill Switch */
      .aero-switch {
        position: relative;
        display: inline-block;
        width: 44px;
        height: 24px;
        flex-shrink: 0;
        cursor: pointer;
      }
      .aero-switch input {
        opacity: 0;
        width: 0;
        height: 0;
        position: absolute;
      }
      .aero-slider {
        position: absolute;
        inset: 0;
        border-radius: 999px;
        background: linear-gradient(180deg, #141926 0%, #1e2538 100%);
        border: 1px solid #303954;
        box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.65);
        transition: 0.18s ease;
      }
      .aero-slider::before {
        content: "";
        position: absolute;
        left: 2px;
        top: 2px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%);
        box-shadow: 0 3px 6px rgba(0, 0, 0, 0.6);
        transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .aero-switch input:checked + .aero-slider {
        background: linear-gradient(180deg, var(--aero-accent) 0%, #0284c7 100%);
        border-color: var(--aero-accent);
        box-shadow: 0 0 14px var(--aero-accent-glow), inset 0 1px 0 rgba(255, 255, 255, 0.35);
      }
      .aero-switch input:checked + .aero-slider::before {
        transform: translateX(20px);
        background: #ffffff;
      }

      .aero-swatches {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 9px;
      }
      .aero-swatch {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.18);
        box-shadow:
          0 5px 12px rgba(0, 0, 0, 0.52),
          inset 0 2px 5px rgba(255, 255, 255, 0.45),
          inset 0 -4px 6px rgba(0, 0, 0, 0.4);
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.12s ease;
      }
      .aero-swatch:hover {
        transform: translateY(-2px) scale(1.08);
      }
      .aero-swatch.active {
        border-color: #ffffff;
        box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.28), 0 7px 16px rgba(0, 0, 0, 0.6);
        transform: scale(1.12);
      }
      .aero-color-native {
        width: 36px;
        height: 28px;
        border-radius: 7px;
        border: 1px solid #35405c;
        background: #0e121c;
        padding: 2px;
        cursor: pointer;
      }

      .aero-combat-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .aero-combat-card {
        background: linear-gradient(180deg, #171d2e 0%, #0f131f 100%);
        border: 1px solid #262e44;
        border-radius: 11px;
        padding: 12px 14px;
        box-shadow:
          0 6px 14px rgba(0, 0, 0, 0.38),
          0 2px 0 #090b12,
          inset 0 1px 0 rgba(255, 255, 255, 0.07);
        display: flex;
        flex-direction: column;
        gap: 8px;
        transition: border-color 0.15s ease, transform 0.12s ease;
      }
      .aero-combat-card:hover {
        border-color: #3c4868;
        transform: translateY(-1px);
      }
      .aero-range {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        height: 20px;
        margin: 0;
        padding: 0;
        border: none;
        outline: none;
        background: transparent;
        box-shadow: none;
        cursor: pointer;
      }
      .aero-range::-webkit-slider-runnable-track {
        height: 6px;
        border-radius: 999px;
        background: linear-gradient(180deg, #0b0e17 0%, #1c2235 100%);
        border: 1px solid #2b344d;
      }
      .aero-range::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        margin-top: -6px;
        border-radius: 50%;
        background: linear-gradient(180deg, #7dd3fc 0%, #0ea5e9 100%);
        border: 2px solid #ffffff;
        box-shadow: 0 2px 8px rgba(56, 189, 248, 0.55);
        cursor: pointer;
      }
      .aero-range-controls {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .aero-mini-btn {
        padding: 2px 8px;
        border-radius: 6px;
        border: 1px solid #2e364d;
        background: #171d2e;
        color: #cbd5e1;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .aero-mini-btn:hover {
        background: #232b42;
        color: #ffffff;
      }
      .aero-pill-val {
        font-size: 11.5px;
        font-weight: 700;
        color: #38bdf8;
        background: rgba(56, 189, 248, 0.14);
        border: 1px solid rgba(56, 189, 248, 0.35);
        padding: 2px 9px;
        border-radius: 6px;
      }

      .aero-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 16px;
        background: linear-gradient(180deg, #111522 0%, #090b11 100%);
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        font-size: 12px;
        color: #8b93a7;
        flex-shrink: 0;
      }
      .aero-footer-summary {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .aero-footer-summary b {
        color: #f1f5f9;
        font-weight: 600;
      }
      .aero-btn {
        padding: 6px 13px;
        border-radius: 8px;
        border: 1px solid #323b54;
        background: linear-gradient(180deg, #22293e 0%, #141928 100%);
        box-shadow:
          0 3px 0 #090b10,
          0 5px 12px rgba(0, 0, 0, 0.4),
          inset 0 1px 0 rgba(255, 255, 255, 0.11);
        color: #f1f5f9;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.12s ease;
      }
      .aero-btn:hover {
        background: linear-gradient(180deg, #2a334e 0%, #1a2135 100%);
        border-color: #465378;
      }
      .aero-btn:active {
        transform: translateY(2px);
        box-shadow: 0 1px 0 #090b10, inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }
      .aero-seg {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .aero-seg-btn {
        padding: 5px 11px;
        border-radius: 7px;
        border: 1px solid #2b3348;
        background: #101420;
        color: #8b94ab;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.12s ease;
      }
      .aero-seg-btn.active {
        color: #ffffff;
        background: linear-gradient(180deg, var(--aero-accent) 0%, #0284c7 100%);
        border-color: rgba(255, 255, 255, 0.28);
        box-shadow: 0 2px 10px var(--aero-accent-glow);
      }
      .aero-edit-pill {
        display: none;
        align-items: center;
        gap: 6px;
        padding: 3px 9px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 700;
        color: #fde047;
        background: rgba(234, 179, 8, 0.14);
        border: 1px solid rgba(234, 179, 8, 0.45);
        cursor: pointer;
      }
      #aero-mod-overlay.edit-mode .aero-edit-pill {
        display: inline-flex;
      }
      #aero-mod-overlay.edit-mode [data-aero-id]:hover {
        outline: 1px dashed var(--aero-accent);
        outline-offset: 2px;
        cursor: move;
      }
      #aero-mod-overlay.edit-mode .aero-drag-over {
        outline: 2px solid #fde047 !important;
        outline-offset: 2px;
      }
      .aero-inline-edit {
        background: #090c14;
        color: #ffffff;
        border: 1px solid var(--aero-accent);
        border-radius: 5px;
        padding: 2px 6px;
        font: inherit;
        min-width: 60px;
        max-width: 180px;
        outline: none;
      }
      .aero-range {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 18px;
        margin: 0;
        padding: 0;
        border: none;
        outline: none;
        background: transparent;
        cursor: pointer;
      }
      .aero-range::-webkit-slider-runnable-track {
        height: 6px;
        border-radius: 999px;
        background: linear-gradient(180deg, #0b0e17 0%, #1c2235 100%);
        border: 1px solid #2b344d;
      }
      .aero-range::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 15px;
        height: 15px;
        margin-top: -5px;
        border-radius: 50%;
        background: var(--aero-accent);
        border: 2px solid #ffffff;
        box-shadow: 0 2px 8px var(--aero-accent-glow);
      }
      #aero-mod-overlay {
        color: var(--aero-text, #e5e7eb);
      }
      #aero-mod-overlay .aero-window {
        background: linear-gradient(180deg, var(--aero-bg-top) 0%, var(--aero-bg-bot) 100%);
        color: var(--aero-text, #f3f4f6);
        border-color: var(--aero-border, rgba(148, 163, 184, 0.22));
      }
      #aero-mod-overlay .aero-topbar,
      #aero-mod-overlay .aero-subbar,
      #aero-mod-overlay .aero-footer {
        background: var(--aero-surface, rgba(24, 24, 24, 0.96));
        border-color: var(--aero-border, rgba(148, 163, 184, 0.2));
      }
      #aero-mod-overlay .aero-stage-card,
      #aero-mod-overlay .aero-form-panel {
        background: var(--aero-surface-2, rgba(20, 20, 20, 0.94));
        background-image: none;
        border-color: var(--aero-border, rgba(148, 163, 184, 0.2));
      }
      #aero-mod-overlay .aero-card,
      #aero-mod-overlay .aero-control-card,
      #aero-mod-overlay .aero-combat-card,
      #aero-mod-overlay .aero-btn,
      #aero-mod-overlay .aero-esc-badge,
      #aero-mod-overlay .aero-seg {
        background: var(--aero-card, rgba(22, 28, 45, 0.92));
        border-color: var(--aero-border, rgba(148, 163, 184, 0.18));
        color: var(--aero-text, #e5e7eb);
      }
      #aero-mod-overlay .aero-card:hover,
      #aero-mod-overlay .aero-btn:hover {
        background: var(--aero-card-hover, rgba(31, 40, 64, 0.96));
        border-color: var(--aero-border-strong, rgba(148, 163, 184, 0.36));
      }
      #aero-mod-overlay .aero-card.selected {
        border-color: var(--aero-selected, #ffffff);
        box-shadow: 0 0 0 1px var(--aero-selected, #ffffff), 0 10px 24px var(--aero-selected-glow, rgba(255, 255, 255, 0.18));
      }
      #aero-mod-overlay .aero-check {
        background: var(--aero-selected, #ffffff);
        color: var(--aero-check-text, #0b0d14);
      }
      #aero-mod-overlay .aero-main-tab,
      #aero-mod-overlay .aero-subtab,
      #aero-mod-overlay .aero-seg-btn {
        color: var(--aero-muted, #94a3b8);
      }
      #aero-mod-overlay .aero-main-tab:hover,
      #aero-mod-overlay .aero-subtab:hover,
      #aero-mod-overlay .aero-seg-btn:hover {
        color: var(--aero-text, #e5e7eb);
      }
      #aero-mod-overlay .aero-main-tab.active,
      #aero-mod-overlay .aero-subtab.active,
      #aero-mod-overlay .aero-seg-btn.active {
        background: var(--aero-card-hover, rgba(30, 41, 59, 0.95));
        border-color: var(--aero-accent, #38bdf8);
        color: var(--aero-text, #ffffff);
        box-shadow: 0 0 14px var(--aero-accent-soft, rgba(56, 189, 248, 0.2));
      }
      #aero-mod-overlay .aero-sec-header,
      #aero-mod-overlay .aero-stage-title,
      #aero-mod-overlay .aero-stage-sub,
      #aero-mod-overlay .aero-row-desc,
      #aero-mod-overlay .aero-footer-summary {
        color: var(--aero-muted, #94a3b8);
      }
      #aero-mod-overlay .aero-sec-count {
        background: var(--aero-card, rgba(22, 28, 45, 0.92));
        border-color: var(--aero-border, rgba(148, 163, 184, 0.18));
        color: var(--aero-muted, #94a3b8);
      }
      #aero-mod-overlay .aero-card-label,
      #aero-mod-overlay .aero-row,
      #aero-mod-overlay .aero-footer-summary b {
        color: var(--aero-text, #e5e7eb);
      }
      #aero-mod-overlay .aero-text-input,
      #aero-mod-overlay .aero-inline-edit,
      #aero-mod-overlay .aero-range::-webkit-slider-runnable-track {
        background: var(--aero-input-bg, rgba(10, 12, 18, 0.88));
        border-color: var(--aero-border, rgba(148, 163, 184, 0.22));
        color: var(--aero-text, #e5e7eb);
      }
      #aero-mod-overlay .aero-text-input:focus,
      #aero-mod-overlay .aero-inline-edit:focus {
        border-color: var(--aero-accent, #38bdf8);
      }
      #aero-mod-overlay .aero-avatar {
        background: var(--aero-input-bg, rgba(10, 13, 22, 0.72));
        border-color: var(--aero-border, rgba(148, 163, 184, 0.16));
      }
      #aero-mod-overlay .aero-pill-val {
        background: var(--aero-accent-soft, rgba(56, 189, 248, 0.14));
        border-color: var(--aero-accent, #38bdf8);
        color: var(--aero-accent, #38bdf8);
      }
      #aero-mod-overlay .aero-slider {
        background: var(--aero-card, rgba(22, 28, 45, 0.92));
        border-color: var(--aero-border, rgba(148, 163, 184, 0.22));
      }
      #aero-mod-overlay .aero-settings-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(330px, 1fr));
        gap: 14px;
        align-items: start;
      }
      #aero-mod-overlay .aero-settings-col {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-width: 0;
      }
      #aero-mod-overlay .aero-theme-presets {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      #aero-mod-overlay .aero-theme-pill {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px 9px;
        border-radius: 10px;
        border: 1px solid var(--aero-border, rgba(148, 163, 184, 0.2));
        background: var(--aero-surface-2, rgba(15, 20, 34, 0.9));
        color: var(--aero-text, #e5e7eb);
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 140ms ease, background 140ms ease, transform 140ms ease;
      }
      #aero-mod-overlay .aero-theme-pill:hover {
        border-color: var(--aero-accent, #38bdf8);
        background: var(--aero-card-hover, rgba(31, 40, 64, 0.96));
        transform: translateY(-1px);
      }
      #aero-mod-overlay .aero-theme-dots {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        flex-shrink: 0;
      }
      #aero-mod-overlay .aero-theme-dots i {
        width: 9px;
        height: 9px;
        border-radius: 999px;
        display: block;
        border: 1px solid rgba(255, 255, 255, 0.28);
      }
      #aero-mod-overlay .aero-actions-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-top: 4px;
      }
      #aero-mod-overlay .aero-actions-grid .aero-btn {
        width: 100%;
        text-align: center;
        padding: 8px 10px;
        font-size: 12px;
      }
      #aero-mod-overlay .aero-combat-sub {
        margin-top: 6px;
        padding-top: 9px;
        padding-left: 11px;
        border-top: 1px solid var(--aero-border, rgba(148, 163, 184, 0.16));
        border-left: 2px solid var(--aero-accent, #2563eb);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      #aero-mod-overlay .aero-combat-sub.collapsed {
        display: none;
      }
      #aero-mod-overlay .aero-expand-btn {
        padding: 4px 10px;
        font-size: 11.5px;
        font-weight: 600;
        border-radius: 7px;
        line-height: 1.2;
      }
      .settings.aero-has-zerotix-root:not(.aero-zerotix-active) {
        width: min(680px, calc(100vw - 24px)) !important;
        max-width: calc(100vw - 24px) !important;
      }
      .settings-categories.aero-has-zerotix {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: stretch !important;
        gap: 3px 2px !important;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }
      .settings-categories.aero-has-zerotix > .settings-category {
        flex: 0 0 auto !important;
        white-space: nowrap !important;
        padding-left: 6px !important;
        padding-right: 6px !important;
        font-size: 12.5px !important;
        margin: 0 !important;
      }
      .settings.aero-zerotix-active {
        width: min(var(--aero-embed-w, 1060px), calc(100vw - 24px)) !important;
        height: min(var(--aero-embed-h, 670px), calc(100vh - 24px)) !important;
        max-width: calc(100vw - 24px) !important;
        max-height: calc(100vh - 24px) !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        z-index: 2147483640 !important;
        box-sizing: border-box !important;
      }
      .settings.aero-zerotix-active > .settings-title {
        align-self: flex-start !important;
        flex: 0 0 auto !important;
      }
      .settings.aero-zerotix-active > .settings-exit {
        position: absolute !important;
        top: 8px !important;
        right: 8px !important;
        width: auto !important;
        min-width: 0 !important;
        align-self: flex-end !important;
        flex: 0 0 auto !important;
        margin: 0 !important;
      }
      .settings.aero-zerotix-active > .settings-categories {
        flex: 0 0 auto !important;
      }
      .settings.aero-zerotix-active .settings-category:not(.aero-native-zerotix-tab) {
        background: transparent !important;
        opacity: 0.72 !important;
      }
      .settings.aero-zerotix-active .settings-category.aero-native-zerotix-tab.active {
        opacity: 1 !important;
      }
      .settings.aero-zerotix-active > .settings-container,
      .settings.aero-zerotix-active > .settings-disconnect,
      .settings.aero-zerotix-active > .settings-divider,
      .settings.aero-zerotix-active > .settings-action {
        display: none !important;
      }
      #aero-mod-overlay.aero-embedded {
        position: relative !important;
        inset: auto !important;
        display: block !important;
        flex: 1 1 0% !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        margin-top: 8px !important;
        background: transparent !important;
        backdrop-filter: none !important;
        z-index: auto !important;
        border-radius: calc(var(--aero-radius, 16px) * 0.75);
        overflow: hidden !important;
      }
      #aero-mod-overlay.aero-embedded .aero-window {
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        width: calc(100% / var(--aero-scale, 1)) !important;
        height: calc(100% / var(--aero-scale, 1)) !important;
        max-width: none !important;
        max-height: none !important;
        transform: scale(var(--aero-scale, 1)) !important;
        transform-origin: top left !important;
        animation: none !important;
        background: transparent !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
      #aero-mod-overlay.aero-embedded {
        --aero-accent: #ffffff !important;
        --aero-accent-glow: rgba(255, 255, 255, 0.16) !important;
        --aero-accent-soft: rgba(255, 255, 255, 0.12) !important;
        --aero-bg-top: transparent !important;
        --aero-bg-bot: transparent !important;
        --aero-surface: #181818 !important;
        --aero-surface-2: #141414 !important;
        --aero-card: #1d1d1d !important;
        --aero-card-hover: #262626 !important;
        --aero-input-bg: #121212 !important;
        --aero-border: #3c3c3c !important;
        --aero-border-strong: #737373 !important;
        --aero-text: #f3f4f6 !important;
        --aero-muted: rgba(243, 244, 246, 0.62) !important;
        --aero-selected: #ffffff !important;
        --aero-selected-glow: rgba(255, 255, 255, 0.16) !important;
        --aero-check-text: #111111 !important;
        --aero-radius: 2px !important;
        border-radius: 0 !important;
        margin-top: 4px !important;
      }
      #aero-mod-overlay.aero-embedded .aero-topbar {
        display: none !important;
      }
      #aero-mod-overlay.aero-embedded .aero-subbar {
        position: relative !important;
        padding: 6px 12px 10px !important;
        background: transparent !important;
        border-bottom: 1px solid #333333 !important;
      }
      #aero-mod-overlay.aero-embedded .aero-footer {
        background: transparent !important;
        border-top: 1px solid #333333 !important;
        padding: 8px 2px 2px !important;
      }
      #aero-mod-overlay.aero-embedded .aero-subtab,
      #aero-mod-overlay.aero-embedded .aero-card,
      #aero-mod-overlay.aero-embedded .aero-preview-card,
      #aero-mod-overlay.aero-embedded .aero-combat-card,
      #aero-mod-overlay.aero-embedded .aero-btn,
      #aero-mod-overlay.aero-embedded .aero-pill-val,
      #aero-mod-overlay.aero-embedded .aero-input {
        border-radius: 2px !important;
      }
      #aero-mod-overlay.aero-embedded .aero-subtab.active {
        background: #333333 !important;
        border-color: #ffffff !important;
        color: #ffffff !important;
        box-shadow: none !important;
      }
      #aero-mod-overlay.aero-embedded .aero-range {
        accent-color: #d4d4d8 !important;
      }
      #aero-mod-overlay.aero-embedded .aero-switch.on {
        background: #ffffff !important;
        border-color: #ffffff !important;
      }
      #aero-mod-overlay.aero-embedded .aero-switch.on::after {
        background: #111111 !important;
      }
      #aero-mod-overlay.aero-embedded .aero-btn-primary {
        background: #dcdcdc !important;
        color: #111111 !important;
        border: 1px solid #ffffff !important;
      }
    `;
    document.head.appendChild(style);

    overlayEl = document.createElement("div");
    overlayEl.id = "aero-mod-overlay";
    overlayEl.innerHTML = `
      <div class="aero-window" c-lock="">
        <div class="aero-topbar">
          <div class="aero-main-tabs" id="aero-main-tabs"></div>
          <div class="aero-top-right">
            <button type="button" class="aero-edit-pill" id="aero-edit-mode-pill" c-lock=""></button>
            <label class="aero-row" data-aero-id="master-switch" style="gap:8px;font-size:12px;color:#9ca3af;cursor:pointer;">
              <span data-aero-id="master-switch-label" data-aero-editable="1">SkinChanger</span>
              <span class="aero-switch">
                <input type="checkbox" id="aero-skin-master" c-lock="" />
                <span class="aero-slider"></span>
              </span>
            </label>
          </div>
        </div>
        <div class="aero-subbar" id="aero-subbar"></div>
        <div class="aero-scroll" id="aero-scroll"></div>
        <div class="aero-footer" id="aero-footer" data-aero-id="footer"></div>
      </div>
    `;
    document.body.appendChild(overlayEl);

    overlayEl.addEventListener("mousedown", (e) => {
      if (e.target === overlayEl && !overlayEl.classList.contains("aero-embedded")) setMenuOpen(false);
    });

    const editPill = overlayEl.querySelector("#aero-edit-mode-pill");
    editPill.addEventListener("click", () => {
      cfg.ui.dragMode = cfg.ui.dragMode === "free" ? "reorder" : "free";
      saveConfig();
      renderBody();
    });

    const masterChk = overlayEl.querySelector("#aero-skin-master");
    masterChk.checked = Boolean(cfg.skin.enabled);
    masterChk.addEventListener("change", () => {
      cfg.skin.enabled = masterChk.checked;
      saveConfig();
      syncPlayerImmediately();
      renderFooter();
    });

    installWindowDragAndEditHandlers();
    applyThemeVars();
    renderBody();
  }

  function hexToRgbTuple(hex) {
    const clean = String(hex || "").replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [11, 13, 20];
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  function applyThemeVars() {
    if (!overlayEl) return;
    const ui = cfg.ui;
    const [ar, ag, ab] = hexToRgbTuple(ui.accent || "#2563eb");
    const [br, bg, bb] = hexToRgbTuple(ui.bgColor || "#111111");
    const [sr, sg, sb] = hexToRgbTuple(ui.surfaceColor || "#181818");
    const [cr, cg, cb] = hexToRgbTuple(ui.cardColor || "#222222");
    const [bdrR, bdrG, bdrB] = hexToRgbTuple(ui.borderColor || "#3a3a3a");
    const [tr, tg, tb] = hexToRgbTuple(ui.textColor || "#f3f4f6");
    const [slR, slG, slB] = hexToRgbTuple(ui.selectedColor || "#e5e7eb");
    const op = Math.max(0.45, Math.min(1, Number(ui.bgOpacity) || 0.96));

    overlayEl.style.setProperty("--aero-accent", ui.accent || "#2563eb");
    overlayEl.style.setProperty("--aero-accent-rgb", `${ar}, ${ag}, ${ab}`);
    overlayEl.style.setProperty("--aero-accent-glow", `rgba(${ar}, ${ag}, ${ab}, 0.3)`);
    overlayEl.style.setProperty("--aero-accent-soft", `rgba(${ar}, ${ag}, ${ab}, 0.16)`);
    overlayEl.style.setProperty(
      "--aero-bg-top",
      `rgba(${Math.min(255, br + 6)}, ${Math.min(255, bg + 6)}, ${Math.min(255, bb + 6)}, ${op})`
    );
    overlayEl.style.setProperty("--aero-bg-bot", `rgba(${br}, ${bg}, ${bb}, ${op})`);
    overlayEl.style.setProperty(
      "--aero-surface",
      `rgba(${sr}, ${sg}, ${sb}, ${Math.min(1, op * 0.98)})`
    );
    overlayEl.style.setProperty(
      "--aero-surface-2",
      `rgba(${Math.max(0, sr - 4)}, ${Math.max(0, sg - 4)}, ${Math.max(0, sb - 4)}, ${Math.min(1, op * 0.94)})`
    );
    overlayEl.style.setProperty(
      "--aero-card",
      `rgba(${cr}, ${cg}, ${cb}, ${Math.min(1, op * 0.96)})`
    );
    overlayEl.style.setProperty(
      "--aero-card-hover",
      `rgba(${Math.min(255, cr + 16)}, ${Math.min(255, cg + 16)}, ${Math.min(255, cb + 16)}, ${Math.min(1, op * 0.99)})`
    );
    overlayEl.style.setProperty(
      "--aero-input-bg",
      `rgba(${Math.max(0, br - 3)}, ${Math.max(0, bg - 3)}, ${Math.max(0, bb - 3)}, 0.92)`
    );
    overlayEl.style.setProperty("--aero-border", `rgba(${bdrR}, ${bdrG}, ${bdrB}, 0.78)`);
    overlayEl.style.setProperty(
      "--aero-border-strong",
      `rgba(${Math.min(255, bdrR + 30)}, ${Math.min(255, bdrG + 30)}, ${Math.min(255, bdrB + 30)}, 0.94)`
    );
    overlayEl.style.setProperty("--aero-text", `rgb(${tr}, ${tg}, ${tb})`);
    overlayEl.style.setProperty("--aero-muted", `rgba(${tr}, ${tg}, ${tb}, 0.6)`);
    overlayEl.style.setProperty("--aero-selected", `rgb(${slR}, ${slG}, ${slB})`);
    overlayEl.style.setProperty("--aero-selected-glow", `rgba(${slR}, ${slG}, ${slB}, 0.28)`);
    overlayEl.style.setProperty(
      "--aero-check-text",
      0.299 * slR + 0.587 * slG + 0.114 * slB > 150 ? "#0b0d14" : "#ffffff"
    );
    overlayEl.style.setProperty("--aero-blur", `${Math.max(0, Math.min(20, Number(ui.blurPx) || 0))}px`);
    overlayEl.style.setProperty("--aero-radius", `${Math.max(0, Math.min(24, Number(ui.radiusPx) ?? 16))}px`);
    const sc = Math.max(0.8, Math.min(1.25, Number(ui.scale) || 1));
    overlayEl.style.setProperty("--aero-scale", String(sc));
    overlayEl.style.setProperty("--aero-cols", String(Math.max(2, Math.min(6, Number(ui.gridCols) || 4))));

    overlayEl.classList.toggle("edit-mode", Boolean(ui.editMode));
    overlayEl.classList.toggle("no-3d-hover", !ui.hover3d);

    const winEl = overlayEl.querySelector(".aero-window");
    const wPx = Math.max(680, Math.min(1360, Number(ui.winWidth) || 1060));
    const hPx = Math.max(440, Math.min(900, Number(ui.winHeight) || 670));
    const isEmb = overlayEl.classList.contains("aero-embedded");
    if (embeddedSettingsEl && embeddedSettingsEl.isConnected) {
      embeddedSettingsEl.style.setProperty("--aero-tab-accent", ui.accent || "#38bdf8");
      embeddedSettingsEl.style.setProperty("--aero-embed-w", `${wPx}px`);
      embeddedSettingsEl.style.setProperty("--aero-embed-h", `${hPx}px`);
    }
    if (winEl) {
      if (isEmb) {
        winEl.style.width = "";
        winEl.style.height = "";
        winEl.style.transform = "";
        winEl.style.position = "";
        winEl.style.left = "";
        winEl.style.top = "";
      } else {
        winEl.style.width = `${wPx}px`;
        winEl.style.height = `${hPx}px`;
        winEl.style.transform = sc === 1 ? "" : `scale(${sc})`;

        if (ui.winPos && Number.isFinite(ui.winPos.x) && Number.isFinite(ui.winPos.y)) {
          winEl.style.position = "fixed";
          winEl.style.left = `${ui.winPos.x}px`;
          winEl.style.top = `${ui.winPos.y}px`;
        } else {
          winEl.style.position = "";
          winEl.style.left = "";
          winEl.style.top = "";
        }
      }
    }

    const footerEl = overlayEl.querySelector("#aero-footer");
    if (footerEl) {
      footerEl.style.display = ui.showFooter ? "flex" : "none";
    }

    const pill = overlayEl.querySelector("#aero-edit-mode-pill");
    if (pill) {
      pill.textContent = ui.dragMode === "free" ? "EDIT: FREE DRAG" : "EDIT: REORDER";
    }
  }

  function sortByOrder(items, orderArr, getKey) {
    const idx = new Map();
    if (Array.isArray(orderArr)) {
      orderArr.forEach((k, i) => idx.set(k, i));
    }
    return [...items].sort((a, b) => {
      const ia = idx.has(getKey(a)) ? idx.get(getKey(a)) : 9999;
      const ib = idx.has(getKey(b)) ? idx.get(getKey(b)) : 9999;
      return ia - ib;
    });
  }

  function moveInOrder(groupKey, fromKey, toKey, allKeys) {
    if (!fromKey || !toKey || fromKey === toKey) return;
    const arr = mergeOrder(cfg.ui.orders[groupKey], allKeys);
    const fromIdx = arr.indexOf(fromKey);
    const toIdx = arr.indexOf(toKey);
    if (fromIdx === -1 || toIdx === -1) return;
    arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, fromKey);
    cfg.ui.orders[groupKey] = arr;
    saveConfig();
    renderBody(true);
  }

  function applyElementCustomizations(root) {
    if (!root) return;
    root.querySelectorAll("[data-aero-id]").forEach((el) => {
      const id = el.dataset.aeroId;
      if (id in cfg.ui.texts && el.dataset.aeroEditable === "1") {
        el.textContent = cfg.ui.texts[id];
      }
      const off = cfg.ui.offsets[id];
      if (off && Number.isFinite(off.x) && Number.isFinite(off.y) && (off.x !== 0 || off.y !== 0)) {
        el.style.translate = `${off.x}px ${off.y}px`;
      } else {
        el.style.translate = "";
      }
    });
  }

  function installWindowDragAndEditHandlers() {
    const winEl = overlayEl.querySelector(".aero-window");
    const topbar = overlayEl.querySelector(".aero-topbar");

    // Блокируем click сразу после перетаскивания
    overlayEl.addEventListener(
      "click",
      (e) => {
        if (Date.now() < suppressClickUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    // Перемещение всего окна за topbar
    topbar.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      if (overlayEl.classList.contains("aero-embedded")) return;
      if (cfg.ui.editMode && cfg.ui.dragMode === "free" && e.target.closest("[data-aero-id]")) return;
      if (e.target.closest("button, input, label, select")) return;

      const rect = winEl.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const baseLeft = rect.left;
      const baseTop = rect.top;
      let moved = false;

      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 3) return;
        moved = true;
        const nx = Math.max(0, Math.min(window.innerWidth - 120, Math.round(baseLeft + dx)));
        const ny = Math.max(0, Math.min(window.innerHeight - 60, Math.round(baseTop + dy)));
        cfg.ui.winPos = { x: nx, y: ny };
        winEl.style.position = "fixed";
        winEl.style.left = `${nx}px`;
        winEl.style.top = `${ny}px`;
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        if (moved) {
          suppressClickUntil = Date.now() + 80;
          saveConfig();
        }
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });

    // Свободное перетаскивание любого [data-aero-id] (иконки, вкладки, надписи, карточки)
    winEl.addEventListener("mousedown", (e) => {
      if (!cfg.ui.editMode || cfg.ui.dragMode !== "free" || e.button !== 0) return;
      if (e.target.closest(".aero-inline-edit, input[type='range'], input[type='color'], input[type='text']")) return;

      const target = e.target.closest("[data-aero-id]");
      if (!target) return;

      e.preventDefault();
      e.stopPropagation();

      const id = target.dataset.aeroId;
      const origOff = cfg.ui.offsets[id] || { x: 0, y: 0 };
      const startX = e.clientX;
      const startY = e.clientY;
      let moved = false;
      let curX = origOff.x;
      let curY = origOff.y;

      const onMove = (ev) => {
        const sc = Math.max(0.8, Math.min(1.25, Number(cfg.ui.scale) || 1));
        const dx = (ev.clientX - startX) / sc;
        const dy = (ev.clientY - startY) / sc;
        if (!moved && Math.hypot(dx, dy) < 3) return;
        moved = true;
        curX = Math.round(origOff.x + dx);
        curY = Math.round(origOff.y + dy);
        target.style.translate = `${curX}px ${curY}px`;
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        if (moved) {
          suppressClickUntil = Date.now() + 100;
          cfg.ui.offsets[id] = { x: curX, y: curY };
          saveConfig();
        }
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });

    // ПКМ в Edit Mode сбрасывает позицию элемента
    winEl.addEventListener("contextmenu", (e) => {
      if (!cfg.ui.editMode) return;
      const target = e.target.closest("[data-aero-id]");
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      const id = target.dataset.aeroId;
      delete cfg.ui.offsets[id];
      target.style.translate = "";
      saveConfig();
    });

    // Двойной клик в Edit Mode переименовывает любую надпись/вкладку/кнопку
    winEl.addEventListener("dblclick", (e) => {
      if (!cfg.ui.editMode) return;
      const target = e.target.closest("[data-aero-editable='1'][data-aero-id]");
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();

      const id = target.dataset.aeroId;
      const prevText = target.textContent;
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "aero-inline-edit";
      inp.value = prevText;
      inp.setAttribute("c-lock", "");

      let finished = false;
      const finish = (commit) => {
        if (finished) return;
        finished = true;
        if (commit) {
          const val = inp.value.trim();
          if (val) {
            cfg.ui.texts[id] = val;
          } else {
            delete cfg.ui.texts[id];
          }
          saveConfig();
        }
        renderBody(true);
      };

      inp.addEventListener("keydown", (ev) => {
        ev.stopPropagation();
        if (ev.key === "Enter") finish(true);
        if (ev.key === "Escape") finish(false);
      });
      inp.addEventListener("blur", () => finish(true));

      target.textContent = "";
      target.appendChild(inp);
      inp.focus();
      inp.select();
    });

    // Перестановка порядка (Reorder Mode) через HTML5 DnD
    let dragPayload = null;
    winEl.addEventListener("dragstart", (e) => {
      if (!cfg.ui.editMode || cfg.ui.dragMode !== "reorder") {
        e.preventDefault();
        return;
      }
      const el = e.target.closest("[data-reorder-group][data-reorder-key]");
      if (!el) return;
      dragPayload = {
        group: el.dataset.reorderGroup,
        key: el.dataset.reorderKey,
        allKeys: el.dataset.reorderAll ? el.dataset.reorderAll.split(",") : []
      };
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", el.dataset.reorderKey);
    });

    winEl.addEventListener("dragover", (e) => {
      if (!dragPayload || !cfg.ui.editMode || cfg.ui.dragMode !== "reorder") return;
      const el = e.target.closest("[data-reorder-group][data-reorder-key]");
      if (!el || el.dataset.reorderGroup !== dragPayload.group) return;
      e.preventDefault();
      el.classList.add("aero-drag-over");
    });

    winEl.addEventListener("dragleave", (e) => {
      const el = e.target.closest("[data-reorder-group]");
      if (el) el.classList.remove("aero-drag-over");
    });

    winEl.addEventListener("drop", (e) => {
      if (!dragPayload || !cfg.ui.editMode || cfg.ui.dragMode !== "reorder") return;
      const el = e.target.closest("[data-reorder-group][data-reorder-key]");
      winEl.querySelectorAll(".aero-drag-over").forEach((n) => n.classList.remove("aero-drag-over"));
      if (!el || el.dataset.reorderGroup !== dragPayload.group) {
        dragPayload = null;
        return;
      }
      e.preventDefault();
      const targetKey = el.dataset.reorderKey;
      const { group, key, allKeys } = dragPayload;
      dragPayload = null;
      moveInOrder(group, key, targetKey, allKeys);
    });

    winEl.addEventListener("dragend", () => {
      dragPayload = null;
      winEl.querySelectorAll(".aero-drag-over").forEach((n) => n.classList.remove("aero-drag-over"));
    });
  }

  function makeSwitch(checked, onChange) {
    const lbl = document.createElement("label");
    lbl.className = "aero-switch";
    const inp = document.createElement("input");
    inp.type = "checkbox";
    inp.checked = Boolean(checked);
    inp.setAttribute("c-lock", "");
    inp.addEventListener("change", () => onChange(inp.checked));
    const slider = document.createElement("span");
    slider.className = "aero-slider";
    lbl.appendChild(inp);
    lbl.appendChild(slider);
    return { el: lbl, input: inp };
  }

  function makeCard({ id, group, allKeys, label, selected, iconHtml, spriteKey, glow, ring, onClick }) {
    const card = document.createElement("div");
    card.className = "aero-card" + (selected ? " selected" : "");
    card.setAttribute("c-lock", "");
    if (id) {
      card.dataset.aeroId = `card:${id}`;
    }
    if (group && id) {
      card.dataset.reorderGroup = group;
      card.dataset.reorderKey = id;
      if (allKeys) card.dataset.reorderAll = allKeys.join(",");
      card.draggable = cfg.ui.editMode && cfg.ui.dragMode === "reorder";
    }

    const check = document.createElement("div");
    check.className = "aero-check";
    check.innerHTML = SVG_CHECK;
    if (id) check.dataset.aeroId = `card-check:${id}`;
    card.appendChild(check);

    const avatar = document.createElement("div");
    avatar.className = "aero-avatar";
    if (id) avatar.dataset.aeroId = `card-icon:${id}`;
    if (glow) {
      avatar.style.boxShadow = `0 0 20px 5px ${glow}, inset 0 2px 3px rgba(255,255,255,0.22)`;
    }
    if (ring) {
      avatar.style.boxShadow = `0 0 0 4px ${ring}, 0 7px 14px rgba(0,0,0,0.6)`;
    }

    const src = spriteKey ? resolveSpriteSrc(spriteKey) : null;
    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = label;
      avatar.appendChild(img);
    } else if (iconHtml) {
      avatar.innerHTML = iconHtml;
    }

    const title = document.createElement("div");
    title.className = "aero-card-label";
    title.textContent = label;
    if (id) {
      title.dataset.aeroId = `card-label:${id}`;
      title.dataset.aeroEditable = "1";
    }

    card.appendChild(avatar);
    card.appendChild(title);
    card.addEventListener("click", onClick);
    return card;
  }

  function makeSection(titleText, count, cards, groupKey = null, allGroupKeys = null) {
    const sec = document.createElement("div");
    sec.className = "aero-section";
    sec.dataset.aeroId = `sec:${titleText}`;
    if (groupKey) {
      sec.dataset.reorderGroup = groupKey;
      sec.dataset.reorderKey = titleText;
      if (allGroupKeys) sec.dataset.reorderAll = allGroupKeys.join(",");
      sec.draggable = cfg.ui.editMode && cfg.ui.dragMode === "reorder";
    }

    const head = document.createElement("div");
    head.className = "aero-sec-header";
    const spanTitle = document.createElement("span");
    spanTitle.textContent = titleText;
    spanTitle.dataset.aeroId = `sec-title:${titleText}`;
    spanTitle.dataset.aeroEditable = "1";
    const spanCnt = document.createElement("span");
    spanCnt.className = "aero-sec-count";
    spanCnt.textContent = String(count);
    spanCnt.dataset.aeroId = `sec-count:${titleText}`;
    head.appendChild(spanTitle);
    head.appendChild(spanCnt);

    const grid = document.createElement("div");
    grid.className = "aero-grid";
    for (const c of cards) grid.appendChild(c);

    sec.appendChild(head);
    sec.appendChild(grid);
    return sec;
  }

  function formatLabel(val, emptyText = "None") {
    if (!val) return emptyText;
    return ALL_ITEMS_BY_ID.get(val) || val;
  }

  function stopPreviewLoop() {
    if (previewAnimId !== null) {
      cancelAnimationFrame(previewAnimId);
      previewAnimId = null;
    }
  }

  function drawHero3DPreview(canvas) {
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const size = 245;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }

    const renderFrame = (t) => {
      if ((!isOpen && !embeddedActive) || !document.body.contains(canvas)) {
        previewAnimId = null;
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const orig = getOrigSnapshot();
      const cx = size / 2;
      const cy = size / 2 + 12 + Math.sin(t * 0.0025) * 3;
      const r = 35;

      // 3D pedestal shadow
      ctx.save();
      const shadowGrad = ctx.createRadialGradient(cx, 188, 4, cx, 188, 56);
      shadowGrad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
      shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, 188, 56, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const effBody =
        !cfg.skin.enabled || cfg.skin.body === "__original__"
          ? orig.bodyName
          : cfg.skin.body === "__none__"
          ? null
          : cfg.skin.body;
      const effHat =
        !cfg.skin.enabled || cfg.skin.hat === "__original__"
          ? orig.hatName
          : cfg.skin.hat === "__none__"
          ? null
          : cfg.skin.hat;
      const effGem =
        !cfg.skin.enabled || cfg.skin.gem === "__original__"
          ? orig.gemName
          : cfg.skin.gem === "off"
          ? null
          : cfg.skin.gem;
      const effColor =
        cfg.skin.enabled && cfg.skin.customColorEnabled
          ? cfg.skin.customColor
          : orig.color || "#38bdf8";
      const effNick =
        cfg.skin.enabled && cfg.skin.customName.trim()
          ? cfg.skin.customName.trim()
          : orig.name || "Player";

      if (effHat === "summer-olympics-wreath-3" || effHat === "winter-olympics-wreath-3") {
        ctx.save();
        const glowGrad = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r + 24);
        glowGrad.addColorStop(0, "rgba(255, 250, 200, 0.42)");
        glowGrad.addColorStop(1, "rgba(255, 250, 200, 0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (effBody === "sticky-coat") {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 199, 0, 0.55)";
        ctx.fill();
      } else if (effBody === "toxic-coat") {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(138, 43, 226, 0.62)";
        ctx.fill();
      }

      // 3D shaded sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      if (effBody === "doughnut") {
        ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2, true);
      }
      ctx.fillStyle = effColor;
      ctx.fill();

      const shade = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.12, cx, cy, r);
      shade.addColorStop(0, "rgba(255, 255, 255, 0.58)");
      shade.addColorStop(0.45, "rgba(255, 255, 255, 0.06)");
      shade.addColorStop(1, "rgba(0, 0, 0, 0.48)");
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
      ctx.stroke();
      ctx.restore();

      const drawOverlaySprite = (assetKey) => {
        const src = resolveSpriteSrc(assetKey);
        if (!src) return;
        const imgObj = previewCache.get("__el__" + assetKey) || (() => {
          const im = new Image();
          im.src = src;
          previewCache.set("__el__" + assetKey, im);
          return im;
        })();
        if (imgObj.complete && imgObj.naturalWidth > 0) {
          const s = (r * 10) / 3;
          ctx.drawImage(imgObj, cx - s / 2, cy - s / 2, s, s);
        }
      };

      if (effBody && effBody !== "sticky-coat" && effBody !== "toxic-coat") {
        drawOverlaySprite("cosmetics/" + effBody);
      }
      if (effHat) {
        drawOverlaySprite("cosmetics/" + effHat);
        if (effHat.endsWith("-crown") && effGem && effGem !== "0") {
          drawOverlaySprite("accessories/" + effGem + "-gem");
        }
      }

      // Nameplate
      ctx.font = "600 13px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 4;
      ctx.fillText(effNick, cx, cy - r - 24);

      ctx.restore();
      previewAnimId = requestAnimationFrame(renderFrame);
    };

    stopPreviewLoop();
    previewAnimId = requestAnimationFrame(renderFrame);
  }

  function drawAntiAfkPreview(canvas, subEl) {
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const size = 245;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }

    const renderFrame = (t) => {
      if ((!isOpen && !embeddedActive) || !document.body.contains(canvas)) {
        previewAnimId = null;
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const active = Boolean(cfg.combat.antiAfk);
      const state = win.client?.state;
      const inGame = Boolean(state && win.client?.main);
      const pulse = (t % 1400) / 1400;

      // Crosshair lines to center (0, 0)
      ctx.strokeStyle = active ? "rgba(56, 189, 248, 0.22)" : "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 16);
      ctx.lineTo(cx, size - 16);
      ctx.moveTo(16, cy);
      ctx.lineTo(size - 16, cy);
      ctx.stroke();

      if (active) {
        ctx.beginPath();
        ctx.arc(cx, cy, 26 + pulse * 48, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - pulse) * 0.6})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 3D hero sphere at center
      const r = 24;
      const pColor =
        cfg.skin.enabled && cfg.skin.customColorEnabled
          ? cfg.skin.customColor
          : getOrigSnapshot().color || "#38bdf8";

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = pColor;
      ctx.fill();

      const shade = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, 2, cx, cy, r);
      shade.addColorStop(0, "rgba(255, 255, 255, 0.55)");
      shade.addColorStop(1, "rgba(0, 0, 0, 0.45)");
      ctx.fillStyle = shade;
      ctx.fill();

      // Centered cursor reticle
      ctx.strokeStyle = active ? "#38bdf8" : "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = active ? "#ffffff" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = active ? "#38bdf8" : "#64748b";
      ctx.fillText(active ? "MOUSE LOCK (0, 0)" : "OFF", cx, cy + r + 30);

      if (subEl) {
        if (!active) {
          subEl.textContent = "AntiAfk выключен";
        } else if (inGame) {
          const msAgo = state.__aeroLastPacketAt ? Date.now() - state.__aeroLastPacketAt : null;
          subEl.textContent = msAgo !== null && msAgo < 1000 ? "Активен • пакеты (0, 0) идут" : "Активен • ожидание тика";
        } else {
          subEl.textContent = "Включён • войди в игру для старта";
        }
      }

      ctx.restore();
      previewAnimId = requestAnimationFrame(renderFrame);
    };

    stopPreviewLoop();
    previewAnimId = requestAnimationFrame(renderFrame);
  }

  function renderMainTabs() {
    const container = overlayEl.querySelector("#aero-main-tabs");
    if (!container) return;
    container.innerHTML = "";
    if (cfg.activeTab !== "skinchanger" && cfg.activeTab !== "combat" && cfg.activeTab !== "visuals") {
      cfg.activeTab = "skinchanger";
    }
    container.style.display = overlayEl.classList.contains("aero-embedded") ? "none" : "";

    const defs = [
      { id: "skinchanger", label: "SkinChanger" },
      { id: "combat", label: "Combat" },
      { id: "visuals", label: "Visuals" }
    ];
    const allKeys = defs.map((d) => d.id);
    const ordered = sortByOrder(defs, cfg.ui.orders.mainTabs, (d) => d.id);

    for (const tab of ordered) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "aero-main-tab" + (cfg.activeTab === tab.id ? " active" : "");
      btn.dataset.tab = tab.id;
      btn.dataset.aeroId = `main-tab:${tab.id}`;
      btn.dataset.aeroEditable = "1";
      btn.dataset.reorderGroup = "mainTabs";
      btn.dataset.reorderKey = tab.id;
      btn.dataset.reorderAll = allKeys.join(",");
      btn.draggable = cfg.ui.editMode && cfg.ui.dragMode === "reorder";
      btn.textContent = tab.label;
      btn.setAttribute("c-lock", "");
      btn.addEventListener("click", () => {
        cfg.activeTab = tab.id;
        saveConfig();
        renderBody();
      });
      container.appendChild(btn);
    }
  }

  function renderSubbar() {
    const subbar = overlayEl.querySelector("#aero-subbar");
    subbar.innerHTML = "";

    if (cfg.activeTab !== "skinchanger") {
      subbar.style.display = "none";
      return;
    }
    subbar.style.display = "flex";

    const defs = [
      { id: "hats", label: "Hats" },
      { id: "bodies", label: "Body" },
      { id: "gems", label: "Crown Gems" },
      { id: "profile", label: "Color & Nick" }
    ];
    const allKeys = defs.map((d) => d.id);
    const ordered = sortByOrder(defs, cfg.ui.orders.skinSubTabs, (d) => d.id);

    for (const tab of ordered) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "aero-subtab" + (cfg.skinSubTab === tab.id ? " active" : "");
      b.textContent = tab.label;
      b.dataset.aeroId = `sub-tab:${tab.id}`;
      b.dataset.aeroEditable = "1";
      b.dataset.reorderGroup = "skinSubTabs";
      b.dataset.reorderKey = tab.id;
      b.dataset.reorderAll = allKeys.join(",");
      b.draggable = cfg.ui.editMode && cfg.ui.dragMode === "reorder";
      b.setAttribute("c-lock", "");
      b.addEventListener("click", () => {
        cfg.skinSubTab = tab.id;
        saveConfig();
        renderBody();
      });
      subbar.appendChild(b);
    }

    if (overlayEl.classList.contains("aero-embedded")) {
      const wrap = document.createElement("div");
      wrap.style.cssText = "position:absolute;right:6px;display:flex;align-items:center;gap:8px;";
      const lbl = document.createElement("span");
      lbl.textContent = "SkinChanger";
      lbl.style.cssText = "font-size:12px;color:#cbd5e1;font-weight:600;";
      const sw = makeSwitch(Boolean(cfg.skin.enabled), (val) => {
        cfg.skin.enabled = val;
        const masterChk = overlayEl.querySelector("#aero-skin-master");
        if (masterChk) masterChk.checked = val;
        saveConfig();
        syncPlayerImmediately();
        renderFooter();
      });
      wrap.appendChild(lbl);
      wrap.appendChild(sw.el);
      subbar.appendChild(wrap);
    }
  }

  function applyStudioLayoutClass(studio) {
    studio.classList.toggle("preview-right", cfg.ui.previewSide === "right");
    studio.classList.toggle("preview-hidden", cfg.ui.previewSide === "hidden");
  }

  function renderBody(preserveScroll = false) {
    if (!overlayEl) return;

    const prevScroll = preserveScroll
      ? overlayEl.querySelector(".aero-skin-right")?.scrollTop ?? overlayEl.querySelector("#aero-scroll")?.scrollTop ?? 0
      : 0;
    stopPreviewLoop();
    applyThemeVars();
    renderMainTabs();

    overlayEl.querySelector("#aero-skin-master").checked = Boolean(cfg.skin.enabled);

    renderSubbar();

    const scroll = overlayEl.querySelector("#aero-scroll");
    scroll.classList.toggle("no-scroll-pad", cfg.activeTab === "skinchanger");
    scroll.innerHTML = "";
    const orig = getOrigSnapshot();

    if (cfg.activeTab === "skinchanger") {
      const studio = document.createElement("div");
      studio.className = "aero-studio";
      applyStudioLayoutClass(studio);

      const stage = document.createElement("div");
      stage.className = "aero-stage-card";
      stage.dataset.aeroId = "stage-card:skin";
      const stageTitle = document.createElement("div");
      stageTitle.className = "aero-stage-title";
      stageTitle.textContent = "3D LIVE PREVIEW";
      stageTitle.dataset.aeroId = "stage-title:skin";
      stageTitle.dataset.aeroEditable = "1";
      stage.appendChild(stageTitle);
      const stageCanvas = document.createElement("canvas");
      stageCanvas.className = "aero-stage-canvas";
      stageCanvas.dataset.aeroId = "stage-canvas:skin";
      stage.appendChild(stageCanvas);
      const stageSub = document.createElement("div");
      stageSub.className = "aero-stage-sub";
      stageSub.textContent = "Превью цвета, ника и косметики";
      stageSub.dataset.aeroId = "stage-sub:skin";
      stageSub.dataset.aeroEditable = "1";
      stage.appendChild(stageSub);

      const rightCol = document.createElement("div");
      rightCol.className = "aero-skin-right";

      if (cfg.skinSubTab === "hats") {
        const origHatLabel = orig.hatName ? `Default (${formatLabel(orig.hatName)})` : "Default (None)";
        rightCol.appendChild(
          makeSection("SYSTEM", 2, [
            makeCard({
              id: "hat:__original__",
              label: origHatLabel,
              selected: cfg.skin.hat === "__original__",
              iconHtml: SVG_USER,
              onClick: () => {
                cfg.skin.hat = "__original__";
                saveConfig();
                syncPlayerImmediately();
                renderBody(true);
              }
            }),
            makeCard({
              id: "hat:__none__",
              label: "None",
              selected: cfg.skin.hat === "__none__",
              iconHtml: SVG_NONE,
              onClick: () => {
                cfg.skin.hat = "__none__";
                saveConfig();
                syncPlayerImmediately();
                renderBody(true);
              }
            })
          ])
        );

        const allHatGroupKeys = HAT_GROUPS.map((g) => g.title);
        const orderedHatGroups = sortByOrder(HAT_GROUPS, cfg.ui.orders.hatGroups, (g) => g.title);
        for (const group of orderedHatGroups) {
          const cardOrderKey = `cards:hat:${group.title}`;
          const allItemKeys = group.items.map((it) => it.id);
          const orderedItems = sortByOrder(group.items, cfg.ui.orders[cardOrderKey], (it) => it.id);
          const cards = orderedItems.map((item) =>
            makeCard({
              id: item.id,
              group: cardOrderKey,
              allKeys: allItemKeys,
              label: item.name,
              selected: cfg.skin.hat === item.id,
              spriteKey: "cosmetics/" + item.id,
              glow: item.glow,
              onClick: () => {
                cfg.skin.hat = item.id;
                saveConfig();
                syncPlayerImmediately();
                renderBody(true);
              }
            })
          );
          rightCol.appendChild(makeSection(group.title, orderedItems.length, cards, "hatGroups", allHatGroupKeys));
        }
      } else if (cfg.skinSubTab === "bodies") {
        const origBodyLabel = orig.bodyName ? `Default (${formatLabel(orig.bodyName)})` : "Default (None)";
        rightCol.appendChild(
          makeSection("SYSTEM", 2, [
            makeCard({
              id: "body:__original__",
              label: origBodyLabel,
              selected: cfg.skin.body === "__original__",
              iconHtml: SVG_USER,
              onClick: () => {
                cfg.skin.body = "__original__";
                saveConfig();
                syncPlayerImmediately();
                renderBody(true);
              }
            }),
            makeCard({
              id: "body:__none__",
              label: "None",
              selected: cfg.skin.body === "__none__",
              iconHtml: SVG_NONE,
              onClick: () => {
                cfg.skin.body = "__none__";
                saveConfig();
                syncPlayerImmediately();
                renderBody(true);
              }
            })
          ])
        );

        const allBodyGroupKeys = BODY_GROUPS.map((g) => g.title);
        const orderedBodyGroups = sortByOrder(BODY_GROUPS, cfg.ui.orders.bodyGroups, (g) => g.title);
        for (const group of orderedBodyGroups) {
          const cardOrderKey = `cards:body:${group.title}`;
          const allItemKeys = group.items.map((it) => it.id);
          const orderedItems = sortByOrder(group.items, cfg.ui.orders[cardOrderKey], (it) => it.id);
          const cards = orderedItems.map((item) =>
            makeCard({
              id: item.id,
              group: cardOrderKey,
              allKeys: allItemKeys,
              label: item.name,
              selected: cfg.skin.body === item.id,
              spriteKey: item.ring ? null : "cosmetics/" + item.id,
              ring: item.ring,
              onClick: () => {
                cfg.skin.body = item.id;
                saveConfig();
                syncPlayerImmediately();
                renderBody(true);
              }
            })
          );
          rightCol.appendChild(makeSection(group.title, orderedItems.length, cards, "bodyGroups", allBodyGroupKeys));
        }
      } else if (cfg.skinSubTab === "gems") {
        const origGemLabel = orig.gemName ? `Default (${formatLabel(orig.gemName)})` : "Default";
        rightCol.appendChild(
          makeSection("SYSTEM", 2, [
            makeCard({
              id: "gem:__original__",
              label: origGemLabel,
              selected: cfg.skin.gem === "__original__",
              iconHtml: SVG_USER,
              onClick: () => {
                cfg.skin.gem = "__original__";
                saveConfig();
                syncPlayerImmediately();
                renderBody(true);
              }
            }),
            makeCard({
              id: "gem:off",
              label: "Off",
              selected: cfg.skin.gem === "off",
              iconHtml: SVG_NONE,
              onClick: () => {
                cfg.skin.gem = "off";
                saveConfig();
                syncPlayerImmediately();
                renderBody(true);
              }
            })
          ])
        );

        const gemOrderKey = "cards:gems";
        const allGemKeys = GEM_ITEMS.map((g) => g.id);
        const orderedGems = sortByOrder(GEM_ITEMS, cfg.ui.orders[gemOrderKey], (g) => g.id);
        const gemCards = orderedGems.map((item) =>
          makeCard({
            id: item.id,
            group: gemOrderKey,
            allKeys: allGemKeys,
            label: item.name,
            selected: cfg.skin.gem === item.id,
            spriteKey: "accessories/" + item.id + "-gem",
            onClick: () => {
              cfg.skin.gem = item.id;
              saveConfig();
              syncPlayerImmediately();
              renderBody(true);
            }
          })
        );
        rightCol.appendChild(makeSection("CROWN GEMS", orderedGems.length, gemCards));
      } else {
        const panel = document.createElement("div");
        panel.className = "aero-form-panel";
        panel.dataset.aeroId = "profile-panel";

        const colorCard = document.createElement("div");
        colorCard.className = "aero-control-card";
        colorCard.dataset.aeroId = "profile-color-card";
        const colorRow = document.createElement("div");
        colorRow.className = "aero-row";
        colorRow.innerHTML = `<div><div data-aero-id="lbl:hero-color" data-aero-editable="1">Свой цвет героя</div><div class="aero-row-desc" data-aero-id="desc:hero-color" data-aero-editable="1">Переопределяет цвет сферы</div></div>`;
        const colorSw = makeSwitch(cfg.skin.customColorEnabled, (val) => {
          cfg.skin.customColorEnabled = val;
          saveConfig();
          syncPlayerImmediately();
          renderFooter();
        });
        colorSw.el.dataset.aeroId = "sw:hero-color";
        colorRow.appendChild(colorSw.el);
        colorCard.appendChild(colorRow);

        const swatchWrap = document.createElement("div");
        swatchWrap.className = "aero-swatches";
        swatchWrap.dataset.aeroId = "swatches:hero-color";
        for (const hex of COLOR_PRESETS) {
          const sw = document.createElement("button");
          sw.type = "button";
          sw.className = "aero-swatch" + (cfg.skin.customColor.toLowerCase() === hex ? " active" : "");
          sw.style.background = hex;
          sw.setAttribute("c-lock", "");
          sw.addEventListener("click", () => {
            cfg.skin.customColor = hex;
            cfg.skin.customColorEnabled = true;
            saveConfig();
            syncPlayerImmediately();
            renderBody(true);
          });
          swatchWrap.appendChild(sw);
        }

        const colorPicker = document.createElement("input");
        colorPicker.type = "color";
        colorPicker.className = "aero-color-native";
        colorPicker.value = cfg.skin.customColor;
        colorPicker.setAttribute("c-lock", "");
        colorPicker.addEventListener("input", () => {
          cfg.skin.customColor = colorPicker.value;
          cfg.skin.customColorEnabled = true;
          colorSw.input.checked = true;
          saveConfig();
          syncPlayerImmediately();
          renderFooter();
        });
        swatchWrap.appendChild(colorPicker);
        colorCard.appendChild(swatchWrap);
        panel.appendChild(colorCard);

        const nickCard = document.createElement("div");
        nickCard.className = "aero-control-card";
        nickCard.dataset.aeroId = "profile-nick-card";
        nickCard.innerHTML = `<div><div style="font-size:13px;color:#e2e8f0;" data-aero-id="lbl:nick" data-aero-editable="1">Никнейм</div><div class="aero-row-desc" data-aero-id="desc:nick" data-aero-editable="1">Оставь пустым, чтобы вернуть исходный (${escapeHtml(orig.name || "Player")})</div></div>`;

        const inputWrap = document.createElement("div");
        inputWrap.className = "aero-input-wrap";

        const nameInp = document.createElement("input");
        nameInp.type = "text";
        nameInp.className = "aero-text-input";
        nameInp.maxLength = 24;
        nameInp.placeholder = `Default: ${orig.name || "ник"}`;
        nameInp.value = cfg.skin.customName;
        nameInp.setAttribute("c-lock", "");
        nameInp.addEventListener("input", () => {
          cfg.skin.customName = nameInp.value;
          saveConfig();
          syncPlayerImmediately();
          renderFooter();
        });

        const clearNickBtn = document.createElement("button");
        clearNickBtn.type = "button";
        clearNickBtn.className = "aero-btn";
        clearNickBtn.textContent = "Default";
        clearNickBtn.dataset.aeroId = "btn:nick-default";
        clearNickBtn.dataset.aeroEditable = "1";
        clearNickBtn.setAttribute("c-lock", "");
        clearNickBtn.addEventListener("click", () => {
          cfg.skin.customName = "";
          nameInp.value = "";
          saveConfig();
          syncPlayerImmediately();
          renderFooter();
        });

        inputWrap.appendChild(nameInp);
        inputWrap.appendChild(clearNickBtn);
        nickCard.appendChild(inputWrap);
        panel.appendChild(nickCard);

        rightCol.appendChild(panel);
      }

      studio.appendChild(stage);
      studio.appendChild(rightCol);
      scroll.appendChild(studio);
      if (preserveScroll) rightCol.scrollTop = prevScroll;
      if (cfg.ui.previewSide !== "hidden") {
        drawHero3DPreview(stageCanvas);
      }
    } else if (cfg.activeTab === "combat" || cfg.activeTab === "visuals") {
      const studio = document.createElement("div");
      studio.className = "aero-studio preview-hidden";

      const list = document.createElement("div");
      list.className = "aero-combat-list";

      const renderFeatureCards = (defs, orderGroup) => {
        const allKeys = defs.map((c) => c.key);
        const ordered = sortByOrder(defs, cfg.ui.orders[orderGroup], (c) => c.key);
        cfg.ui.combatExpanded = cfg.ui.combatExpanded || {};

        for (const item of ordered) {
          const card = document.createElement("div");
          card.className = "aero-combat-card";
          card.dataset.aeroId = `combat-card:${item.key}`;
          card.dataset.reorderGroup = orderGroup;
          card.dataset.reorderKey = item.key;
          card.dataset.reorderAll = allKeys.join(",");
          card.draggable = cfg.ui.editMode && cfg.ui.dragMode === "reorder";

          const top = document.createElement("div");
          top.className = "aero-row";
          top.innerHTML = `<div style="flex:1;min-width:0;"><div style="font-weight:600;" data-aero-id="combat-title:${item.key}" data-aero-editable="1">${item.title}</div><div class="aero-row-desc" data-aero-id="combat-desc:${item.key}" data-aero-editable="1">${item.desc}</div></div>`;

          const rightControls = document.createElement("div");
          rightControls.style.display = "flex";
          rightControls.style.alignItems = "center";
          rightControls.style.gap = "8px";
          rightControls.style.flexShrink = "0";

          let expandBtn = null;
          const isExpanded = Boolean(cfg.ui.combatExpanded[item.key]);
          if (typeof item.renderExtra === "function") {
            expandBtn = document.createElement("button");
            expandBtn.type = "button";
            expandBtn.className = "aero-btn aero-expand-btn";
            expandBtn.textContent = isExpanded ? "Скрыть ▴" : "Настройки ▾";
            expandBtn.setAttribute("c-lock", "");
            rightControls.appendChild(expandBtn);
          }

          const sw = makeSwitch(cfg.combat[item.key], (val) => {
            cfg.combat[item.key] = val;
            saveConfig();
            ensureStateInputHooked(win.client?.state);
          });
          sw.el.dataset.aeroId = `combat-sw:${item.key}`;
          rightControls.appendChild(sw.el);
          top.appendChild(rightControls);
          card.appendChild(top);

          if (typeof item.renderExtra === "function") {
            const subEl = item.renderExtra(card, isExpanded);
            if (expandBtn && subEl) {
              expandBtn.addEventListener("click", () => {
                const next = subEl.classList.contains("collapsed");
                subEl.classList.toggle("collapsed", !next);
                expandBtn.textContent = next ? "Скрыть ▴" : "Настройки ▾";
                cfg.ui.combatExpanded[item.key] = next;
                saveConfig();
              });
            }
          }
          list.appendChild(card);
        }
      };

      if (cfg.activeTab === "visuals") {
        const visualDefs = [
          {
            key: "abilityCooldownTimers",
            title: "Таймер КД способностей",
            desc: "Показывает точное время перезарядки каждой способности в секундах поверх иконки"
          },
          {
            key: "enemyPatternTimers",
            title: "Таймеры врагов и снайперов",
            desc: "Показывает секунды до выстрела снайперов, рывка, телепорта, переключения и других паттернов"
          },
          {
            key: "showHiddenEnemies",
            title: "Всегда видеть шары",
            desc: "Показывает невидимых/пропадающих ghost-врагов и шары, съеденные Stella"
          },
          {
            key: "disableDarkness",
            title: "Убрать темноту на аренах",
            desc: "Включает полное освещение на тёмных аренах (можно включать и выключать в любой момент)"
          },
          {
            key: "antiAfkIndicator",
            title: "Индикатор на экране",
            desc: "Показывает прицел по центру и бейдж AntiAfk: (0, 0) внизу экрана"
          }
        ];
        renderFeatureCards(visualDefs, "visualCards");
        studio.appendChild(list);
        scroll.appendChild(studio);
      } else {
      const combatDefs = [
        {
          key: "autoBot",
          title: "Bot",
          desc: "Идёт по карте до Victory с полным обходом стен и защитой, чтобы не умирать",
          renderExtra: (card, isExpanded) => {
            const sub = document.createElement("div");
            sub.className = "aero-combat-sub" + (isExpanded ? "" : " collapsed");

            const addRow = (k, t, d) => {
              const r = document.createElement("div");
              r.className = "aero-row";
              r.innerHTML = `<div><div style="font-size:12.5px;font-weight:600;" data-aero-id="combat-title:${k}" data-aero-editable="1">${t}</div><div class="aero-row-desc" data-aero-id="combat-desc:${k}" data-aero-editable="1">${d}</div></div>`;
              const s = makeSwitch(cfg.combat[k], (val) => {
                cfg.combat[k] = val;
                saveConfig();
              });
              s.el.dataset.aeroId = `combat-sw:${k}`;
              r.appendChild(s.el);
              sub.appendChild(r);
            };

            addRow(
              "autoBotCarry",
              "Carry (спасать тиммейтов)",
              "Приоритетно бежит к упавшим союзникам с наименьшим таймером смерти и ресает их"
            );
            addRow(
              "autoBotVisual",
              "Визуал маршрута",
              "Рисует линию маршрута и текущую цель AutoBot (Exit / Victory / тиммейт)"
            );

            card.appendChild(sub);
            return sub;
          }
        },
        {
          key: "autoDodge",
          title: "AutoDodge (wind_ghost)",
          desc: "Точная логика отталкивания wind_ghost (Em): толкает от опасных врагов и пуль, избегая стен",
          renderExtra: (card, isExpanded) => {
            const sub = document.createElement("div");
            sub.className = "aero-combat-sub" + (isExpanded ? "" : " collapsed");

            const addRange = (titleText, key, min, max, step, unit) => {
              const w = document.createElement("div");
              w.style.display = "flex";
              w.style.flexDirection = "column";
              w.style.gap = "5px";
              const top = document.createElement("div");
              top.className = "aero-row";
              top.innerHTML = `<span style="font-size:12.5px;">${titleText}</span>`;
              const badge = document.createElement("span");
              badge.className = "aero-pill-val";
              badge.textContent = `${cfg.combat[key]}${unit}`;
              top.appendChild(badge);
              const sl = document.createElement("input");
              sl.type = "range";
              sl.className = "aero-range";
              sl.min = String(min);
              sl.max = String(max);
              sl.step = String(step);
              sl.value = String(cfg.combat[key]);
              sl.setAttribute("c-lock", "");
              sl.addEventListener("input", () => {
                const v = Number(sl.value);
                cfg.combat[key] = v;
                badge.textContent = `${v}${unit}`;
                saveConfig();
              });
              w.appendChild(top);
              w.appendChild(sl);
              sub.appendChild(w);
            };

            addRange("Дистанция реакции (отступ от врага)", "autoDodgeMarginPx", 4, 110, 2, " px");
            addRange("Упреждение траектории врагов", "autoDodgeLookaheadMs", 0, 350, 10, " мс");

            const visRow = document.createElement("div");
            visRow.className = "aero-row";
            visRow.innerHTML = `<div><div style="font-size:12.5px;font-weight:600;">Визуал зон и вектора</div><div class="aero-row-desc">Рисует радиус реакции и направление отталкивания</div></div>`;
            const visSw = makeSwitch(cfg.combat.autoDodgeVisual, (val) => {
              cfg.combat.autoDodgeVisual = val;
              saveConfig();
            });
            visRow.appendChild(visSw.el);
            sub.appendChild(visRow);

            card.appendChild(sub);
            return sub;
          }
        },
        {
          key: "autoParry",
          title: "AutoParry (Leono)",
          desc: "Автоматически нажимает Parry (1-я способность) за мгновение до касания шара с учётом пинга"
        },
        {
          key: "autoCling",
          title: "AutoCling (Glob)",
          desc: "Мгновенно садится на Глоба при появлении Cling и сразу пересаживается при отцеплении"
        },
        {
          key: "autoFollow",
          title: "AutoFollow",
          desc: "Идёт точно за указанным игроком с упреждением движения и плавным торможением",
          renderExtra: (card, isExpanded) => {
            const sub = document.createElement("div");
            sub.className = "aero-combat-sub" + (isExpanded ? "" : " collapsed");

            const nickWrap = document.createElement("div");
            nickWrap.style.display = "flex";
            nickWrap.style.flexDirection = "column";
            nickWrap.style.gap = "5px";
            nickWrap.innerHTML = `<div class="aero-row"><span style="font-size:12.5px;">Ник игрока</span></div>`;
            const nickInp = document.createElement("input");
            nickInp.type = "text";
            nickInp.className = "aero-input";
            nickInp.placeholder = "Введи ник (например ziq)...";
            nickInp.value = cfg.combat.autoFollowTarget || "";
            nickInp.style.cssText =
              "width:100%;box-sizing:border-box;background:var(--aero-input-bg,#121212);color:var(--aero-text,#f3f4f6);border:1px solid var(--aero-border,#3c3c3c);border-radius:2px;padding:7px 10px;font-size:12.5px;outline:none;";
            nickInp.setAttribute("c-lock", "");
            nickInp.addEventListener("input", () => {
              cfg.combat.autoFollowTarget = nickInp.value;
              saveConfig();
            });
            nickWrap.appendChild(nickInp);
            sub.appendChild(nickWrap);

            const distWrap = document.createElement("div");
            distWrap.style.display = "flex";
            distWrap.style.flexDirection = "column";
            distWrap.style.gap = "5px";
            const distTop = document.createElement("div");
            distTop.className = "aero-row";
            distTop.innerHTML = `<span style="font-size:12.5px;">Дистанция следования</span>`;
            const distVal = document.createElement("span");
            distVal.className = "aero-pill-val";
            distVal.textContent = `${cfg.combat.autoFollowDistPx || 0} px`;
            distTop.appendChild(distVal);
            const distSl = document.createElement("input");
            distSl.type = "range";
            distSl.className = "aero-range";
            distSl.min = "0";
            distSl.max = "80";
            distSl.step = "2";
            distSl.value = String(cfg.combat.autoFollowDistPx || 0);
            distSl.setAttribute("c-lock", "");
            distSl.addEventListener("input", () => {
              const v = Number(distSl.value);
              cfg.combat.autoFollowDistPx = v;
              distVal.textContent = `${v} px`;
              saveConfig();
            });
            distWrap.appendChild(distTop);
            distWrap.appendChild(distSl);
            sub.appendChild(distWrap);

            const visRow = document.createElement("div");
            visRow.className = "aero-row";
            visRow.innerHTML = `<div><div style="font-size:12.5px;font-weight:600;">Визуал цели и линии</div><div class="aero-row-desc">Рисует линию и кольцо вокруг выбранного игрока</div></div>`;
            const visSw = makeSwitch(cfg.combat.autoFollowVisual, (val) => {
              cfg.combat.autoFollowVisual = val;
              saveConfig();
            });
            visRow.appendChild(visSw.el);
            sub.appendChild(visRow);

            card.appendChild(sub);
            return sub;
          }
        },
        {
          key: "chronoShadow",
          title: "Тень Хроно",
          desc: "Показывает тень возврата Backtrack (2.24 с назад) и точное время после смерти (< 2.24 с − пинг) для самовоскрешения",
          renderExtra: (card, isExpanded) => {
            const sub = document.createElement("div");
            sub.className = "aero-combat-sub" + (isExpanded ? "" : " collapsed");

            const addSubSwitch = (k, t, d) => {
              const r = document.createElement("div");
              r.className = "aero-row";
              r.innerHTML = `<div><div style="font-size:12.5px;font-weight:600;" data-aero-id="combat-title:${k}" data-aero-editable="1">${t}</div><div class="aero-row-desc" data-aero-id="combat-desc:${k}" data-aero-editable="1">${d}</div></div>`;
              const s = makeSwitch(cfg.combat[k], (val) => {
                cfg.combat[k] = val;
                saveConfig();
                ensureStateInputHooked(win.client?.state);
              });
              s.el.dataset.aeroId = `combat-sw:${k}`;
              r.appendChild(s.el);
              sub.appendChild(r);
            };

            addSubSwitch(
              "chronoAutoBt",
              "AutoBT (Auto Back Track)",
              "Автоматически жмёт Backtrack после смерти в окне 2.24 с для реса"
            );

            const delayWrap = document.createElement("div");
            delayWrap.style.display = "flex";
            delayWrap.style.flexDirection = "column";
            delayWrap.style.gap = "5px";
            const delayTop = document.createElement("div");
            delayTop.className = "aero-row";
            delayTop.innerHTML = `<div><div style="font-size:12.5px;">Задержка AutoBT</div><div class="aero-row-desc">0 мс = мгновенно; макс. автоматически ограничен окном (2.24 с − пинг)</div></div>`;
            const delayVal = document.createElement("span");
            delayVal.className = "aero-pill-val";
            delayVal.textContent = `${cfg.combat.chronoAutoBtDelayMs || 0} мс`;
            delayTop.appendChild(delayVal);
            const sl = document.createElement("input");
            sl.type = "range";
            sl.className = "aero-range";
            sl.min = "0";
            sl.max = "2000";
            sl.step = "50";
            sl.value = String(cfg.combat.chronoAutoBtDelayMs || 0);
            sl.setAttribute("c-lock", "");
            sl.addEventListener("input", () => {
              const v = Number(sl.value);
              cfg.combat.chronoAutoBtDelayMs = v;
              delayVal.textContent = `${v} мс`;
              saveConfig();
            });
            delayWrap.appendChild(delayTop);
            delayWrap.appendChild(sl);
            sub.appendChild(delayWrap);

            addSubSwitch(
              "chronoShadowLine",
              "Линия к тени Хроно",
              "Пунктирная линия от игрока до позиции Backtrack"
            );

            card.appendChild(sub);
            return sub;
          }
        },
        {
          key: "necroAim",
          title: "Necro Aim (Reanimate)",
          desc: "Точное наведение Reanimate на павших тиммейтов (1–5 пуль, в движении, стоя и при AntiAFK)",
          renderExtra: (card, isExpanded) => {
            const sub = document.createElement("div");
            sub.className = "aero-combat-sub" + (isExpanded ? "" : " collapsed");

            const addSubSwitch = (k, t, d) => {
              const r = document.createElement("div");
              r.className = "aero-row";
              r.innerHTML = `<div><div style="font-size:12.5px;font-weight:600;" data-aero-id="combat-title:${k}" data-aero-editable="1">${t}</div><div class="aero-row-desc" data-aero-id="combat-desc:${k}" data-aero-editable="1">${d}</div></div>`;
              const s = makeSwitch(cfg.combat[k], (val) => {
                cfg.combat[k] = val;
                saveConfig();
                ensureStateInputHooked(win.client?.state);
              });
              s.el.dataset.aeroId = `combat-sw:${k}`;
              r.appendChild(s.el);
              sub.appendChild(r);
            };

            addSubSwitch(
              "necroAutoFire",
              "Автовыстрел Necro",
              "Автоматически стреляет по цели в радиусе 1280; не спамит пока способность на КД"
            );

            addSubSwitch(
              "necroAimVisual",
              "Визуал цели и траектории",
              "Подсвечивает выбранную цель и траекторию всех пуль на экране"
            );

            const calSt = document.createElement("div");
            calSt.className = "aero-row-desc";
            calSt.id = "aero-necro-cal-status";
            calSt.textContent =
              cfg.combat.necroCalibrated2 || cfg.combat.necroCalibrated4
                ? `Авто-замер: 2п=±${cfg.combat.necroHalfOffset2Deg || 0}° • 4п=±${cfg.combat.necroHalfOffset4Deg || 0}°`
                : "Не калибровано — авто-замер по реальным пулям после 1-го выстрела (2 или 4 пули)";
            sub.appendChild(calSt);

            const addHalfOffsetSlider = (titleText, cfgKey, calKey, valId, sliderId) => {
              const w = document.createElement("div");
              w.style.display = "flex";
              w.style.flexDirection = "column";
              w.style.gap = "5px";
              const top = document.createElement("div");
              top.className = "aero-row";
              top.innerHTML = `<span style="font-size:12.5px;">${titleText}</span>`;
              const badge = document.createElement("span");
              badge.className = "aero-pill-val";
              badge.id = valId;
              badge.textContent = `${cfg.combat[cfgKey] || 0}°`;
              top.appendChild(badge);
              const sl = document.createElement("input");
              sl.type = "range";
              sl.className = "aero-range";
              sl.id = sliderId;
              sl.min = "0";
              sl.max = "18";
              sl.step = "0.25";
              sl.value = String(cfg.combat[cfgKey] || 0);
              sl.setAttribute("c-lock", "");
              sl.addEventListener("input", () => {
                const v = Number(sl.value);
                cfg.combat[cfgKey] = v;
                cfg.combat[calKey] = v > 0;
                badge.textContent = `${v}°`;
                saveConfig();
              });
              w.appendChild(top);
              w.appendChild(sl);
              sub.appendChild(w);
            };

            addHalfOffsetSlider(
              "Смещение прицела (2 пули)",
              "necroHalfOffset2Deg",
              "necroCalibrated2",
              "aero-necro-off2-val",
              "aero-necro-off2-slider"
            );
            addHalfOffsetSlider(
              "Смещение прицела (4 пули)",
              "necroHalfOffset4Deg",
              "necroCalibrated4",
              "aero-necro-off4-val",
              "aero-necro-off4-slider"
            );

            card.appendChild(sub);
            return sub;
          }
        },
        {
          key: "antiAfk",
          title: "AntiAfk",
          desc: "Включает ввод мыши строго в центре (0, 0) — персонаж стоит на месте и не уходит в AFK"
        }
      ];
      renderFeatureCards(combatDefs, "combatCards");

      studio.appendChild(list);
      scroll.appendChild(studio);
      }
    } else {
      const grid = document.createElement("div");
      grid.className = "aero-settings-grid";

      const leftCol = document.createElement("div");
      leftCol.className = "aero-settings-col";
      const rightCol = document.createElement("div");
      rightCol.className = "aero-settings-col";

      const makeActionBtn = (label, fn) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "aero-btn";
        b.textContent = label;
        b.setAttribute("c-lock", "");
        b.addEventListener("click", fn);
        return b;
      };

      const addCardBlock = (titleText) => {
        const card = document.createElement("div");
        card.className = "aero-control-card";
        const h = document.createElement("div");
        h.style.fontSize = "11px";
        h.style.fontWeight = "700";
        h.style.letterSpacing = "0.7px";
        h.style.color = "var(--aero-muted, #8b95b0)";
        h.style.textTransform = "uppercase";
        h.textContent = titleText;
        card.appendChild(h);
        return card;
      };

      const addSwitchRow = (parent, title, desc, checked, onChange) => {
        const row = document.createElement("div");
        row.className = "aero-row";
        row.innerHTML = `<div><div>${title}</div>${desc ? `<div class="aero-row-desc">${desc}</div>` : ""}</div>`;
        const sw = makeSwitch(checked, onChange);
        row.appendChild(sw.el);
        parent.appendChild(row);
      };

      const addSliderRow = (parent, title, min, max, step, val, unit, onInput) => {
        const wrap = document.createElement("div");
        wrap.style.display = "flex";
        wrap.style.flexDirection = "column";
        wrap.style.gap = "5px";
        const top = document.createElement("div");
        top.className = "aero-row";
        const badge = document.createElement("span");
        badge.className = "aero-pill-val";
        badge.textContent = `${val}${unit}`;
        top.innerHTML = `<span>${title}</span>`;
        top.appendChild(badge);
        const sl = document.createElement("input");
        sl.type = "range";
        sl.className = "aero-range";
        sl.min = String(min);
        sl.max = String(max);
        sl.step = String(step);
        sl.value = String(val);
        sl.setAttribute("c-lock", "");
        sl.addEventListener("input", () => {
          const n = Number(sl.value);
          badge.textContent = `${n}${unit}`;
          onInput(n);
        });
        wrap.appendChild(top);
        wrap.appendChild(sl);
        parent.appendChild(wrap);
      };

      const makeColorRow = (parent, title, presets, curHex, onPick) => {
        const block = document.createElement("div");
        block.style.display = "flex";
        block.style.flexDirection = "column";
        block.style.gap = "6px";
        const r = document.createElement("div");
        r.className = "aero-row";
        r.innerHTML = `<span>${title}</span>`;
        const swWrap = document.createElement("div");
        swWrap.className = "aero-swatches";
        const normalized = String(curHex || "#ffffff").toLowerCase();
        for (const hex of presets) {
          const sw = document.createElement("button");
          sw.type = "button";
          sw.className = "aero-swatch" + (normalized === hex.toLowerCase() ? " active" : "");
          sw.style.background = hex;
          sw.setAttribute("c-lock", "");
          sw.addEventListener("click", () => {
            onPick(hex);
            renderBody(true);
          });
          swWrap.appendChild(sw);
        }
        const cp = document.createElement("input");
        cp.type = "color";
        cp.className = "aero-color-native";
        cp.value = /^#[0-9a-fA-F]{6}$/.test(normalized) ? normalized : "#ffffff";
        cp.setAttribute("c-lock", "");
        cp.addEventListener("input", () => onPick(cp.value));
        swWrap.appendChild(cp);
        r.appendChild(swWrap);
        block.appendChild(r);
        parent.appendChild(block);
      };

      const colorsCard = addCardBlock("Палитра и цвета меню");

      const THEME_PRESETS = [
        {
          name: "Settings",
          accent: "#2563eb",
          bgColor: "#111111",
          surfaceColor: "#181818",
          cardColor: "#222222",
          borderColor: "#3a3a3a",
          textColor: "#f3f4f6",
          selectedColor: "#e5e7eb"
        },
        {
          name: "Midnight",
          accent: "#38bdf8",
          bgColor: "#0b0d14",
          surfaceColor: "#111625",
          cardColor: "#161c2d",
          borderColor: "#28324c",
          textColor: "#e5e7eb",
          selectedColor: "#ffffff"
        },
        {
          name: "Crimson",
          accent: "#f43f5e",
          bgColor: "#11090d",
          surfaceColor: "#1b0e14",
          cardColor: "#24131c",
          borderColor: "#492030",
          textColor: "#fce7f3",
          selectedColor: "#fb7185"
        },
        {
          name: "Violet",
          accent: "#a855f7",
          bgColor: "#0e0a16",
          surfaceColor: "#161123",
          cardColor: "#1e1630",
          borderColor: "#3b2b5e",
          textColor: "#f3e8ff",
          selectedColor: "#d8b4fe"
        },
        {
          name: "Emerald",
          accent: "#22c55e",
          bgColor: "#08120e",
          surfaceColor: "#0d1d17",
          cardColor: "#12261e",
          borderColor: "#1f4637",
          textColor: "#dcfce7",
          selectedColor: "#86efac"
        },
        {
          name: "Snow Light",
          accent: "#2563eb",
          bgColor: "#e2e8f0",
          surfaceColor: "#f1f5f9",
          cardColor: "#ffffff",
          borderColor: "#cbd5e1",
          textColor: "#0f172a",
          selectedColor: "#2563eb"
        }
      ];

      const presetWrap = document.createElement("div");
      presetWrap.className = "aero-theme-presets";
      for (const t of THEME_PRESETS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "aero-theme-pill";
        btn.setAttribute("c-lock", "");
        btn.innerHTML = `
          <span class="aero-theme-dots">
            <i style="background:${t.bgColor}"></i>
            <i style="background:${t.cardColor}"></i>
            <i style="background:${t.accent}"></i>
          </span>
          <span>${t.name}</span>
        `;
        btn.addEventListener("click", () => {
          cfg.ui.accent = t.accent;
          cfg.ui.bgColor = t.bgColor;
          cfg.ui.surfaceColor = t.surfaceColor;
          cfg.ui.cardColor = t.cardColor;
          cfg.ui.borderColor = t.borderColor;
          cfg.ui.textColor = t.textColor;
          cfg.ui.selectedColor = t.selectedColor;
          saveConfig();
          applyThemeVars();
          renderBody(true);
        });
        presetWrap.appendChild(btn);
      }
      colorsCard.appendChild(presetWrap);

      const bindColor = (key, title, presets) => {
        makeColorRow(colorsCard, title, presets, cfg.ui[key] || DEFAULT_CFG.ui[key], (hex) => {
          cfg.ui[key] = hex;
          saveConfig();
          applyThemeVars();
        });
      };

      bindColor("accent", "Акцентный цвет", ["#2563eb", "#38bdf8", "#f43f5e", "#a855f7", "#22c55e"]);
      bindColor("bgColor", "Фон окна", ["#111111", "#0b0d14", "#11090d", "#0e0a16", "#e2e8f0"]);
      bindColor("surfaceColor", "Панели (шапка и низ)", ["#181818", "#111625", "#1b0e14", "#161123", "#f1f5f9"]);
      bindColor("cardColor", "Карточки и кнопки", ["#222222", "#161c2d", "#24131c", "#1e1630", "#ffffff"]);
      bindColor("borderColor", "Рамки и границы", ["#3a3a3a", "#28324c", "#492030", "#3b2b5e", "#cbd5e1"]);
      bindColor("textColor", "Цвет текста", ["#f3f4f6", "#ffffff", "#fce7f3", "#dcfce7", "#0f172a"]);
      bindColor("selectedColor", "Выделение карточек", ["#e5e7eb", "#2563eb", "#fb7185", "#d8b4fe", "#fde047"]);
      leftCol.appendChild(colorsCard);

      const fxCard = addCardBlock("Прозрачность и 2D/3D эффекты");
      addSliderRow(fxCard, "Прозрачность фона", 45, 100, 1, Math.round(cfg.ui.bgOpacity * 100), "%", (n) => {
        cfg.ui.bgOpacity = n / 100;
        saveConfig();
        applyThemeVars();
      });
      addSliderRow(fxCard, "Размытие фона (Blur)", 0, 20, 1, cfg.ui.blurPx, " px", (n) => {
        cfg.ui.blurPx = n;
        saveConfig();
        applyThemeVars();
      });
      addSliderRow(fxCard, "Скругление углов", 0, 24, 1, cfg.ui.radiusPx, " px", (n) => {
        cfg.ui.radiusPx = n;
        saveConfig();
        applyThemeVars();
      });
      addSwitchRow(fxCard, "3D-наклон карточек при наведении", "", cfg.ui.hover3d, (v) => {
        cfg.ui.hover3d = v;
        saveConfig();
        applyThemeVars();
      });
      addSwitchRow(fxCard, "Показывать нижнюю панель (Footer)", "", cfg.ui.showFooter, (v) => {
        cfg.ui.showFooter = v;
        saveConfig();
        applyThemeVars();
      });
      leftCol.appendChild(fxCard);

      const builderCard = addCardBlock("Конструктор интерфейса");
      addSwitchRow(
        builderCard,
        "Режим редактирования (Drag & Drop)",
        "Тащи иконки/вкладки/текст • 2×клик = переименовать • ПКМ = сброс",
        cfg.ui.editMode,
        (v) => {
          cfg.ui.editMode = v;
          saveConfig();
          renderBody(true);
        }
      );

      const modeRow = document.createElement("div");
      modeRow.className = "aero-row";
      modeRow.innerHTML = `<span>Тип перетаскивания</span>`;
      const modeSeg = document.createElement("div");
      modeSeg.className = "aero-seg";
      for (const [mVal, mLbl] of [
        ["free", "Свободно"],
        ["reorder", "Перестановка"]
      ]) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "aero-seg-btn" + (cfg.ui.dragMode === mVal ? " active" : "");
        b.textContent = mLbl;
        b.setAttribute("c-lock", "");
        b.addEventListener("click", () => {
          cfg.ui.dragMode = mVal;
          saveConfig();
          renderBody(true);
        });
        modeSeg.appendChild(b);
      }
      modeRow.appendChild(modeSeg);
      builderCard.appendChild(modeRow);

      const offCount = Object.keys(cfg.ui.offsets).length;
      const txtCount = Object.keys(cfg.ui.texts).length;
      const statRow = document.createElement("div");
      statRow.className = "aero-row";
      statRow.innerHTML = `<span class="aero-row-desc">Сдвигов / Переименований</span><b>${offCount} / ${txtCount}</b>`;
      builderCard.appendChild(statRow);

      const actionsGrid = document.createElement("div");
      actionsGrid.className = "aero-actions-grid";
      actionsGrid.appendChild(
        makeActionBtn("Сбросить цвета темы", () => {
          cfg.ui.accent = DEFAULT_CFG.ui.accent;
          cfg.ui.bgColor = DEFAULT_CFG.ui.bgColor;
          cfg.ui.surfaceColor = DEFAULT_CFG.ui.surfaceColor;
          cfg.ui.cardColor = DEFAULT_CFG.ui.cardColor;
          cfg.ui.borderColor = DEFAULT_CFG.ui.borderColor;
          cfg.ui.textColor = DEFAULT_CFG.ui.textColor;
          cfg.ui.selectedColor = DEFAULT_CFG.ui.selectedColor;
          cfg.ui.blurPx = DEFAULT_CFG.ui.blurPx;
          cfg.ui.radiusPx = DEFAULT_CFG.ui.radiusPx;
          saveConfig();
          applyThemeVars();
          renderBody(true);
        })
      );
      actionsGrid.appendChild(
        makeActionBtn("Сбросить сдвиги/тексты", () => {
          cfg.ui.offsets = {};
          cfg.ui.texts = {};
          cfg.ui.orders = structuredClone(DEFAULT_CFG.ui.orders);
          saveConfig();
          renderBody(true);
        })
      );
      actionsGrid.appendChild(
        makeActionBtn("Экспорт JSON", async () => {
          const dump = JSON.stringify(cfg.ui, null, 2);
          try {
            await navigator.clipboard.writeText(dump);
            alert("ZeroTix UI конфиг скопирован в буфер обмена!");
          } catch {
            prompt("Скопируй JSON настроек:", dump);
          }
        })
      );
      actionsGrid.appendChild(
        makeActionBtn("Импорт JSON", () => {
          const raw = prompt("Вставь JSON настроек ZeroTix UI:");
          if (!raw) return;
          try {
            const parsed = JSON.parse(raw);
            cfg.ui = {
              ...structuredClone(DEFAULT_CFG.ui),
              ...parsed,
              orders: {
                ...structuredClone(DEFAULT_CFG.ui.orders),
                ...(parsed.orders || {})
              },
              offsets: parsed.offsets || {},
              texts: parsed.texts || {}
            };
            saveConfig();
            applyThemeVars();
            renderBody();
          } catch {
            alert("Некорректный JSON!");
          }
        })
      );
      builderCard.appendChild(actionsGrid);
      rightCol.appendChild(builderCard);

      const winCard = addCardBlock("Окно и раскладка");

      const sideRow = document.createElement("div");
      sideRow.className = "aero-row";
      sideRow.innerHTML = `<span>Позиция 3D/монитор панели</span>`;
      const sideSeg = document.createElement("div");
      sideSeg.className = "aero-seg";
      for (const [sVal, sLbl] of [
        ["left", "Слева"],
        ["right", "Справа"],
        ["hidden", "Скрыть"]
      ]) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "aero-seg-btn" + (cfg.ui.previewSide === sVal ? " active" : "");
        b.textContent = sLbl;
        b.setAttribute("c-lock", "");
        b.addEventListener("click", () => {
          cfg.ui.previewSide = sVal;
          saveConfig();
          renderBody(true);
        });
        sideSeg.appendChild(b);
      }
      sideRow.appendChild(sideSeg);
      winCard.appendChild(sideRow);

      addSliderRow(winCard, "Колонок в сетке скинов", 2, 6, 1, cfg.ui.gridCols, "", (n) => {
        cfg.ui.gridCols = n;
        saveConfig();
        applyThemeVars();
      });
      addSliderRow(winCard, "Ширина окна", 680, 1360, 10, cfg.ui.winWidth, " px", (n) => {
        cfg.ui.winWidth = n;
        saveConfig();
        applyThemeVars();
      });
      addSliderRow(winCard, "Высота окна", 440, 900, 10, cfg.ui.winHeight, " px", (n) => {
        cfg.ui.winHeight = n;
        saveConfig();
        applyThemeVars();
      });
      addSliderRow(winCard, "Масштаб меню", 80, 125, 5, Math.round(cfg.ui.scale * 100), "%", (n) => {
        cfg.ui.scale = n / 100;
        saveConfig();
        applyThemeVars();
      });
      rightCol.appendChild(winCard);

      grid.appendChild(leftCol);
      grid.appendChild(rightCol);
      scroll.appendChild(grid);
      if (preserveScroll) scroll.scrollTop = prevScroll;
    }

    renderFooter();
    applyElementCustomizations(overlayEl);
  }

  function renderFooter() {
    const footer = overlayEl?.querySelector("#aero-footer");
    if (!footer) return;
    footer.innerHTML = "";

    const orig = getOrigSnapshot();
    const hatText =
      cfg.skin.hat === "__original__"
        ? `Default (${formatLabel(orig.hatName)})`
        : cfg.skin.hat === "__none__"
        ? "None"
        : formatLabel(cfg.skin.hat);
    const bodyText =
      cfg.skin.body === "__original__"
        ? `Default (${formatLabel(orig.bodyName)})`
        : cfg.skin.body === "__none__"
        ? "None"
        : formatLabel(cfg.skin.body);
    const nickText = cfg.skin.customName.trim() ? cfg.skin.customName.trim() : `Default (${orig.name || "?"})`;

    const summary = document.createElement("div");
    summary.className = "aero-footer-summary";
    summary.dataset.aeroId = "footer-summary";
    summary.innerHTML = `Hat: <b>${escapeHtml(hatText)}</b> &bull; Body: <b>${escapeHtml(bodyText)}</b> &bull; Nick: <b>${escapeHtml(nickText)}</b>`;

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "aero-btn";
    resetBtn.textContent = "Reset Default";
    resetBtn.dataset.aeroId = "btn:footer-reset";
    resetBtn.dataset.aeroEditable = "1";
    resetBtn.setAttribute("c-lock", "");
    resetBtn.addEventListener("click", () => {
      if (cfg.activeTab === "combat") {
        cfg.combat = { ...DEFAULT_CFG.combat };
      } else if (cfg.activeTab === "settings") {
        cfg.ui = structuredClone(DEFAULT_CFG.ui);
      } else {
        cfg.skin = { ...DEFAULT_CFG.skin };
      }
      saveConfig();
      applyThemeVars();
      syncPlayerImmediately();
      renderBody();
    });

    footer.appendChild(summary);
    footer.appendChild(resetBtn);
    applyElementCustomizations(footer);
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function activateEmbeddedZeroTix(settingsEl, tabBtn) {
    if (!settingsEl) return;
    createMenu();
    isOpen = false;
    overlayEl.classList.remove("open");

    embeddedActive = true;
    embeddedSettingsEl = settingsEl;
    if (getComputedStyle(settingsEl).position === "static") {
      settingsEl.dataset.aeroMadeRel = "1";
      settingsEl.style.position = "relative";
    }
    settingsEl.classList.add("aero-zerotix-active");
    if (tabBtn) tabBtn.classList.add("active");

    overlayEl.classList.add("aero-embedded");
    if (overlayEl.parentElement !== settingsEl) {
      settingsEl.appendChild(overlayEl);
    }
    applyThemeVars();
    renderBody();
  }

  function deactivateEmbeddedZeroTix(settingsEl) {
    embeddedActive = false;
    const target = settingsEl || embeddedSettingsEl;
    if (target) {
      target.classList.remove("aero-zerotix-active");
      if (target.dataset.aeroMadeRel === "1") {
        target.style.position = "";
        delete target.dataset.aeroMadeRel;
      }
      const zTabs = target.querySelectorAll(".aero-native-zerotix-tab");
      for (const t of zTabs) t.classList.remove("active");
    }
    if (overlayEl) {
      stopPreviewLoop();
      overlayEl.classList.remove("aero-embedded");
      if (document.body && overlayEl.parentElement !== document.body) {
        document.body.appendChild(overlayEl);
      }
      applyThemeVars();
    }
  }

  function syncNativeSettingsIntegration() {
    const settingsEl = document.querySelector(".settings");
    if (!settingsEl) {
      if (embeddedSettingsEl || embeddedActive || overlayEl?.classList.contains("aero-embedded")) {
        deactivateEmbeddedZeroTix(embeddedSettingsEl);
        embeddedSettingsEl = null;
      }
      return;
    }

    embeddedSettingsEl = settingsEl;
    settingsEl.classList.add("aero-has-zerotix-root");
    const cats = settingsEl.querySelector(".settings-categories");
    if (!cats) return;
    cats.classList.add("aero-has-zerotix");

    if (!cats.dataset.aeroBound) {
      cats.dataset.aeroBound = "1";
      cats.addEventListener(
        "click",
        (e) => {
          const btn = e.target.closest(".settings-category");
          if (!btn) return;
          if (!btn.classList.contains("aero-native-zerotix-tab")) {
            deactivateEmbeddedZeroTix(settingsEl);
          }
        },
        true
      );
    }

    const exitBtn = settingsEl.querySelector(".settings-exit");
    if (exitBtn && !exitBtn.dataset.aeroBound) {
      exitBtn.dataset.aeroBound = "1";
      exitBtn.addEventListener(
        "click",
        () => {
          deactivateEmbeddedZeroTix(settingsEl);
          embeddedSettingsEl = null;
        },
        true
      );
    }

    const nativeTabDefs = [
      { id: "skinchanger", label: "SkinChanger" },
      { id: "combat", label: "Combat" },
      { id: "visuals", label: "Visuals" }
    ];
    let activeBtn = null;
    for (const def of nativeTabDefs) {
      let tabBtn = cats.querySelector(`.aero-native-zerotix-tab[data-aero-tab="${def.id}"]`);
      const isThisActive = embeddedActive && cfg.activeTab === def.id;
      if (!tabBtn) {
        tabBtn = document.createElement("button");
        tabBtn.type = "button";
        tabBtn.className = "settings-category aero-native-zerotix-tab" + (isThisActive ? " active" : "");
        tabBtn.dataset.aeroTab = def.id;
        tabBtn.textContent = def.label;
        tabBtn.setAttribute("c-lock", "");
        tabBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          cfg.activeTab = def.id;
          saveConfig();
          const allNative = cats.querySelectorAll(".aero-native-zerotix-tab");
          for (const b of allNative) b.classList.toggle("active", b === tabBtn);
          activateEmbeddedZeroTix(settingsEl, tabBtn);
        });
        cats.appendChild(tabBtn);
        applyThemeVars();
      } else {
        tabBtn.classList.toggle("active", isThisActive);
      }
      if (isThisActive) activeBtn = tabBtn;
    }

    if (embeddedActive) {
      settingsEl.classList.add("aero-zerotix-active");
      if (overlayEl && overlayEl.parentElement !== settingsEl) {
        activateEmbeddedZeroTix(settingsEl, activeBtn);
      }
    }
  }

  function startNativeSettingsObserver() {
    createMenu();
    syncNativeSettingsIntegration();
    if (settingsObserver || !document.body) return;
    settingsObserver = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        if (overlayEl && overlayEl.contains(mutations[i].target)) continue;
        syncNativeSettingsIntegration();
        break;
      }
    });
    settingsObserver.observe(document.body, { childList: true, subtree: true });
  }

  function setMenuOpen(open) {
    createMenu();
    if (embeddedActive && open) return;
    isOpen = open;
    overlayEl.classList.toggle("open", isOpen);
    if (isOpen) {
      renderBody();
    } else {
      stopPreviewLoop();
      if (document.activeElement && overlayEl.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    }
  }

  function installListeners() {
    let lastHandledEvt = null;
    const onEscKey = (e) => {
      if (e === lastHandledEvt) return;
      if (e.key !== "Escape" && e.code !== "Escape" && e.keyCode !== 27) return;
      const active = document.activeElement;
      if (
        active &&
        (active.id === "chat-input" ||
          active.classList?.contains("aero-inline-edit") ||
          active.tagName === "TEXTAREA" ||
          (active.tagName === "INPUT" &&
            ["text", "search", "password", "email", "url"].includes((active.type || "text").toLowerCase())))
      ) {
        return;
      }
      if (document.querySelector(".keybindings-overlay")) return;

      const settingsEl = document.querySelector(".settings");
      const launcher = document.querySelector(".settings-launcher");
      if (!settingsEl && !launcher) return;

      lastHandledEvt = e;
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();

      if (settingsEl) {
        const exitBtn = settingsEl.querySelector(".settings-exit");
        if (exitBtn) exitBtn.click();
        else if (launcher) launcher.click();
      } else if (launcher) {
        launcher.click();
      }
    };

    document.addEventListener("keydown", onEscKey, true);
    if (win && typeof win.addEventListener === "function") {
      win.addEventListener("keydown", onEscKey, true);
    }
  }

  ensureTsmodHooks();
  installListeners();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startNativeSettingsObserver, { once: true });
  } else {
    startNativeSettingsObserver();
  }
})();
