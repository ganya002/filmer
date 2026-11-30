(() => {
  const TOTAL_STEPS = 8;
  const DURATION = 114;

  const easeInOut = (t) => {
    const x = Math.max(0, Math.min(1, t));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const lerp = (a, b, t) => a + (b - a) * t;

  const $ = (id) => document.getElementById(id);
  const els = {
    world: $("world"),
    edge: $("edge"),
    explorer: $("explorer"),
    cmd: $("cmd"),
    cmdBody: $("cmd-body"),
    ss: $("smartscreen"),
    ssDim: $("smartscreen-dim"),
    ssMore: $("ss-more"),
    ssAnyway: $("ss-anyway"),
    caption: $("caption"),
    capStep: $("cap-step"),
    capLine: $("cap-line"),
    cursor: $("cursor"),
    ripple: $("ripple"),
    spot: $("spot"),
    spotBox: $("spot-box"),
    plate: $("plate"),
    plateTitle: $("plate-title"),
    plateSub: $("plate-sub"),
    plateHint: $("plate-hint"),
    plateMark: $("plate-mark"),
    playBadge: $("play-badge"),
    posterBg: $("poster-bg"),
    pageVlc: $("page-vlc"),
    pageGh: $("page-github"),
    pageApp: $("page-app"),
    ghMenu: $("gh-menu"),
    dlBar: $("download-bar"),
    dlSt: $("dl-st"),
    dlMeter: $("dl-meter"),
    omnibox: $("omnibox-url"),
    tabTitle: $("edge-tab-title"),
    filesDl: $("files-downloads"),
    filesEx: $("files-extracted"),
    ctx: $("ctx"),
    extract: $("extract"),
    expTitle: $("exp-title"),
    expPath: $("exp-path"),
    expStatus: $("exp-status"),
    sideDl: $("side-dl"),
    sideDesk: $("side-desk"),
    iconMine: $("icon-mine"),
    appFull: $("app-full"),
    appEmpty: $("app-empty-view"),
    tbEdge: $("tb-edge"),
    tbExp: $("tb-explorer"),
    tbCmd: $("tb-cmd"),
    zipFile: $("zip-file"),
    instBat: $("installer-bat"),
  };

  const CMD_LINES = [
    "",
    " Mine filmer",
    " Setter opp programmet. Dette vinduet kan stå oppe en liten stund.",
    "",
    " Laster ned Python. Det trengs bare første gang.",
    "",
    " Ferdig. Ikonet Mine filmer ligger nå på skrivebordet.",
  ];

  function cmdText(phase, tLocal) {
    if (phase <= 0) return " _";
    if (phase === 1) {
      return CMD_LINES.slice(0, 4).join("\n") + "\n _";
    }
    if (phase === 2) {
      const dots = Math.min(18, Math.floor(tLocal * 2.2));
      return CMD_LINES.slice(0, 5).join("\n") + "\n " + "·".repeat(Math.max(1, dots)) + "\n _";
    }
    return CMD_LINES.slice(0, 7).join("\n") + "\n\n _";
  }

  /**
   * Timeline. Cursor targets are data-target names (or [x,y] fallback).
   * Discrete fields hold from a keyframe until the next one that sets them.
   */
  const KF = [
    { t: 0.00, plate: "title", plateOp: 1, capOp: 0, cursorVis: 0, spot: null, zoom: 1,
      edge: 0, page: "vlc", explorer: 0, ss: 0, ssMore: 0, cmd: 0, cmdPhase: 0,
      menu: 0, ctx: 0, extract: 0, extracted: 0, dl: 0, deskIcon: 0, appFull: 0, dark: 0,
      cursor: [960, 620] },

    { t: 4.20, plate: "title", plateOp: 1, capOp: 0, cursorVis: 0 },
    { t: 4.85, plate: "title", plateOp: 0, capOp: 0, cursorVis: 0 },

    // Steg 1 — VLC
    { t: 5.00, plate: null, plateOp: 0, edge: 1, page: "vlc", explorer: 0,
      cap: { step: 1, pos: "bottom", text: "Først trenger du avspilleren VLC for å se filmene." },
      capOp: 0, cursorVis: 0, cursor: [1320, 640], spot: null },
    { t: 5.35, capOp: 1, cursorVis: 1, cursor: [1320, 640] },
    { t: 8.40, cap: { step: 1, pos: "bottom", text: "Har du ikke VLC, klikk «Last ned VLC» og installer den. Har du den allerede, gå videre." },
      cursor: [960, 620], spot: "vlc-download" },
    { t: 9.60, cursor: "vlc-download", spot: "vlc-download" },
    { t: 10.15, click: "left", cursor: "vlc-download", spot: "vlc-download" },
    { t: 14.35, capOp: 1, cursorVis: 1, spot: "vlc-download" },
    { t: 14.85, capOp: 0, cursorVis: 0, spot: null, plateOp: 0 },

    // Steg 2 — GitHub
    { t: 15.05, edge: 1, page: "github", menu: 0, dl: 0,
      cap: { step: 2, pos: "bottom", text: "Åpne nettleseren og gå til github.com/ganya002/filmer." },
      capOp: 0, cursorVis: 0, cursor: [1100, 420], spot: null, zoom: 1 },
    { t: 15.45, capOp: 1, cursorVis: 1 },
    { t: 18.80, cap: { step: 2, pos: "bottom", text: "Klikk den grønne knappen Code." },
      cursor: [1480, 280], spot: "gh-code" },
    { t: 20.00, cursor: "gh-code", spot: "gh-code" },
    { t: 20.50, click: "left", menu: 1, cursor: "gh-code", spot: "gh-zip" },
    { t: 21.00, cap: { step: 2, pos: "bottom", text: "Velg deretter Download ZIP." },
      menu: 1, spot: "gh-zip" },
    { t: 23.80, cursor: "gh-zip", spot: "gh-zip" },
    { t: 24.30, click: "left", menu: 1, dl: 1, cursor: "gh-zip", spot: "gh-zip" },
    { t: 25.10, menu: 0, dl: 2, zoom: 1, spot: null, cursor: "gh-zip",
      cap: { step: 2, pos: "bottom", text: "Filen filmer-main.zip lastes ned til mappen Nedlastinger." } },
    { t: 25.60, capOp: 1, dl: 2, cursorVis: 0, cursor: "gh-zip" },
    { t: 29.40, capOp: 1, dl: 2, cursorVis: 0 },
    { t: 29.95, capOp: 0, cursorVis: 0, edge: 1, dl: 0 },

    // Steg 3 — Extract
    { t: 30.15, edge: 0, explorer: 1, extracted: 0, ctx: 0, extract: 0, dl: 0,
      cap: { step: 3, pos: "bottom", text: "Åpne mappen Nedlastinger. Høyreklikk på filmer-main.zip." },
      capOp: 0, cursorVis: 0, cursor: [620, 430], spot: "zip-file", zoom: 1 },
    { t: 30.55, capOp: 1, cursorVis: 1, spot: "zip-file" },
    { t: 33.80, cursor: "zip-file", spot: "zip-file" },
    { t: 34.30, click: "right", ctx: 1, cursor: "zip-file" },
    { t: 34.80, cap: { step: 3, pos: "bottom", text: "Velg Pakk ut alle." },
      spot: "ctx-extract", cursor: "ctx-extract" },
    { t: 37.90, cursor: "ctx-extract", spot: "ctx-extract" },
    { t: 38.40, click: "left", ctx: 0, extract: 1, zoom: 1, spot: "extract-dialog" },
    { t: 38.90, cap: { step: 3, pos: "bottom", text: "Klikk Pakk ut. La Windows legge mappen i Nedlastinger." },
      extract: 1, spot: "extract-dialog", cursor: [1100, 620] },
    { t: 40.10, extract: 1, spot: "extract-btn", cursor: "extract-btn" },
    { t: 42.20, cursor: "extract-btn", spot: "extract-btn" },
    { t: 42.70, click: "left", extract: 0, extracted: 1, zoom: 1, spot: null },
    { t: 43.30, cap: { step: 3, pos: "bottom", text: "Mappen filmer-main åpnes av seg selv." },
      extracted: 1, cursorVis: 1, cursor: "installer-bat", spot: null },
    { t: 46.50, capOp: 1 },

    // Steg 4 — Installer.bat
    { t: 47.00, explorer: 1, extracted: 1, edge: 0,
      cap: { step: 4, pos: "bottom", text: "Dobbeltklikk på filen Installer.bat." },
      capOp: 1, cursorVis: 1, cursor: "installer-bat", spot: "installer-bat", zoom: 1 },
    { t: 50.40, cursor: "installer-bat", spot: "installer-bat" },
    { t: 50.95, click: "double", cursor: "installer-bat", spot: "installer-bat" },
    { t: 52.10, zoom: 1, capOp: 1 },

    // Steg 5 — SmartScreen
    { t: 52.50, ss: 1, ssMore: 0, explorer: 1,
      cap: { step: 5, pos: "top", text: "Windows kan vise denne advarselen. Det er vanlig. Klikk Mer info." },
      capOp: 1, cursorVis: 1, cursor: [700, 620], spot: "ss-more", zoom: 1 },
    { t: 56.40, cursor: "ss-more", spot: "ss-more" },
    { t: 56.95, click: "left", ssMore: 1, spot: "ss-anyway",
      cap: { step: 5, pos: "top", text: "Klikk deretter Kjør likevel." } },
    { t: 61.20, cursor: "ss-anyway", spot: "ss-anyway" },
    { t: 61.75, click: "left", cursor: "ss-anyway" },
    { t: 62.30, ss: 0, zoom: 1, spot: null, capOp: 1 },

    // Steg 6 — Console
    { t: 62.70, cmd: 1, cmdPhase: 1, explorer: 1, ss: 0,
      cap: { step: 6, pos: "top", text: "Et svart vindu åpnes og setter opp programmet. Ikke lukk det." },
      capOp: 1, cursorVis: 0, cursor: [960, 540], spot: null },
    { t: 67.00, cmdPhase: 2,
      cap: { step: 6, pos: "top", text: "Første gang kan det ta noen minutter hvis Python må lastes ned." } },
    { t: 74.20, cmdPhase: 3,
      cap: { step: 6, pos: "top", text: "Når det står Ferdig, er ikonet lagt på skrivebordet." } },
    { t: 78.40, capOp: 1, cmd: 1 },
    { t: 78.90, cmd: 0, capOp: 0, cursorVis: 0 },

    // Steg 7 — Desktop icon + auto open
    { t: 79.15, explorer: 0, edge: 0, cmd: 0, deskIcon: 1,
      cap: { step: 7, pos: "top", text: "Ikonet Mine filmer ligger nå på skrivebordet." },
      capOp: 0, cursorVis: 0, cursor: "desktop-shortcut", spot: "desktop-shortcut" },
    { t: 79.50, capOp: 1, cursorVis: 1, deskIcon: 1, spot: "desktop-shortcut" },
    { t: 83.40, cap: { step: 7, pos: "top", text: "Første gang åpnes biblioteket av seg selv. Neste gang dobbeltklikker du bare ikonet." },
      deskIcon: 1, spot: "desktop-shortcut", cursor: "desktop-shortcut" },
    { t: 87.60, capOp: 1, cursorVis: 1, cursor: "desktop-shortcut" },
    { t: 88.15, capOp: 0, cursorVis: 0, spot: null },

    // Steg 8 — Scan
    { t: 88.40, edge: 1, page: "app", dark: 1, appFull: 0, explorer: 0, deskIcon: 1,
      cap: { step: 8, pos: "bottom", text: "Hvis listen er tom, klikk Skann på nytt." },
      capOp: 0, cursorVis: 0, cursor: [1500, 160], spot: "scan-btn", zoom: 1 },
    { t: 88.85, capOp: 1, cursorVis: 1, spot: "scan-btn" },
    { t: 92.40, cursor: "scan-btn", spot: "scan-btn" },
    { t: 92.95, click: "left", cursor: "scan-btn" },
    { t: 93.50, appFull: 1, zoom: 1, spot: null, cursorVis: 0,
      cap: { step: 8, pos: "bottom", text: "Programmet leter i Videoer, Nedlastinger, Skrivebord og på tilkoblede harddisker." } },
    { t: 98.80, cap: { step: 8, pos: "bottom", text: "Filmer åpnes i VLC, og du kan fortsette der du slapp sist." } },
    { t: 103.60, capOp: 1, cursorVis: 0, edge: 1, appFull: 1 },
    { t: 104.20, capOp: 0, cursorVis: 0 },

    // End
    { t: 104.50, plate: "end", plateOp: 0, edge: 1, appFull: 1, capOp: 0, cursorVis: 0, spot: null },
    { t: 105.20, plate: "end", plateOp: 1 },
    { t: 113.40, plate: "end", plateOp: 1 },
    { t: 114.00, plate: "end", plateOp: 1 },
  ];

  function valueAt(t, key, fallback) {
    let v = fallback;
    for (const kf of KF) {
      if (kf.t > t) break;
      if (Object.prototype.hasOwnProperty.call(kf, key)) v = kf[key];
    }
    return v;
  }

  function cursorPosAt(t) {
    let prev = null;
    let next = null;
    for (const kf of KF) {
      if (kf.cursor === undefined) continue;
      if (kf.t <= t) prev = kf;
      if (kf.t > t && !next) next = kf;
    }
    if (!prev) return { x: 960, y: 540 };
    const a = resolveCursor(prev.cursor);
    if (!next) return a;
    const b = resolveCursor(next.cursor);
    const gap = Math.max(0.0001, next.t - prev.t);
    const travel = Math.min(1.15, gap);
    const start = next.t - travel;
    if (t <= start) return a;
    const u = easeInOut((t - start) / travel);
    return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
  }

  function resolveCursor(c) {
    if (!c) return { x: 960, y: 540 };
    if (Array.isArray(c)) return { x: c[0], y: c[1] };
    return targetPoint(c);
  }

  const lastPos = Object.create(null);
  function targetPoint(name) {
    const el = document.querySelector(`[data-target="${name}"]`);
    if (!el) return lastPos[name] || { x: 960, y: 540 };
    const r = el.getBoundingClientRect();
    if (r.width < 2 && r.height < 2) return lastPos[name] || { x: 960, y: 540 };
    const pt = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    lastPos[name] = pt;
    return pt;
  }

  function targetBox(name, pad) {
    const el = document.querySelector(`[data-target="${name}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const p = pad == null ? 10 : pad;
    return { x: r.left - p, y: r.top - p, w: r.width + p * 2, h: r.height + p * 2 };
  }

  function zoomAt(t) {
    let from = { t: 0, zoom: 1, zoomTarget: null };
    let to = null;
    for (const kf of KF) {
      if (kf.zoom === undefined && kf.zoomTarget === undefined) continue;
      const node = {
        t: kf.t,
        zoom: kf.zoom !== undefined ? kf.zoom : from.zoom,
        zoomTarget: kf.zoomTarget !== undefined ? kf.zoomTarget : from.zoomTarget,
      };
      if (kf.t <= t) from = node;
      else if (!to) to = node;
    }
    const a = from.zoom;
    const b = to ? to.zoom : a;
    const u = to ? easeInOut((t - from.t) / Math.max(0.0001, to.t - from.t)) : 1;
    const target = (to && u > 0.5) ? to.zoomTarget : from.zoomTarget;
    return { scale: lerp(a, b, u), target };
  }

  function capAt(t) {
    let from = { t: 0, cap: null, capOp: 0 };
    let to = null;
    for (const kf of KF) {
      if (kf.cap === undefined && kf.capOp === undefined) continue;
      const node = {
        t: kf.t,
        cap: kf.cap !== undefined ? kf.cap : from.cap,
        capOp: kf.capOp !== undefined ? kf.capOp : from.capOp,
      };
      if (kf.t <= t) from = node;
      else if (!to) to = node;
    }
    const op = to
      ? lerp(from.capOp, to.capOp, clamp((t - from.t) / Math.max(0.0001, to.t - from.t)))
      : from.capOp;
    // During a text change at the left keyframe, fade slightly
    return { cap: from.cap, op };
  }

  function plateOpAt(t) {
    let from = { t: 0, plateOp: 1, plate: "title" };
    let to = null;
    for (const kf of KF) {
      if (kf.plateOp === undefined && kf.plate === undefined) continue;
      const node = {
        t: kf.t,
        plateOp: kf.plateOp !== undefined ? kf.plateOp : from.plateOp,
        plate: kf.plate !== undefined ? kf.plate : from.plate,
      };
      if (kf.t <= t) from = node;
      else if (!to) to = node;
    }
    const op = to
      ? lerp(from.plateOp, to.plateOp, clamp((t - from.t) / Math.max(0.0001, to.t - from.t)))
      : from.plateOp;
    return { plate: from.plate, op };
  }

  function lastClick(t) {
    let ev = null;
    for (const kf of KF) {
      if (kf.click && kf.t <= t && t - kf.t < 0.55) ev = kf;
    }
    return ev;
  }

  function apply(t) {
    const edgeOn = valueAt(t, "edge", 0);
    const page = valueAt(t, "page", "vlc");
    const explorerOn = valueAt(t, "explorer", 0);
    const ssOn = valueAt(t, "ss", 0);
    const ssMore = valueAt(t, "ssMore", 0);
    const cmdOn = valueAt(t, "cmd", 0);
    const cmdPhase = valueAt(t, "cmdPhase", 0);
    const menu = valueAt(t, "menu", 0);
    const ctxOn = valueAt(t, "ctx", 0);
    const extractOn = valueAt(t, "extract", 0);
    const extracted = valueAt(t, "extracted", 0);
    const dl = valueAt(t, "dl", 0);
    const deskIcon = valueAt(t, "deskIcon", 0);
    const appFull = valueAt(t, "appFull", 0);
    const dark = valueAt(t, "dark", 0);
    const cursorVis = valueAt(t, "cursorVis", 0);
    const spotName = valueAt(t, "spot", null);

    els.edge.classList.toggle("on", !!edgeOn);
    els.edge.classList.toggle("dark-app", !!dark || page === "app");
    els.explorer.classList.toggle("on", !!explorerOn);
    els.cmd.classList.toggle("on", !!cmdOn);
    els.ss.classList.toggle("on", !!ssOn);
    els.ssDim.classList.toggle("on", !!ssOn);
    els.ssMore.classList.toggle("off", !!ssMore);
    els.ssAnyway.classList.toggle("on", !!ssMore);
    els.ghMenu.classList.toggle("open", !!menu && page === "github");
    els.extract.classList.toggle("on", !!extractOn);
    els.appFull.classList.toggle("on", !!appFull);
    if (els.appEmpty) els.appEmpty.style.display = appFull ? "none" : "block";

    els.tbEdge.classList.toggle("active", !!edgeOn);
    els.tbExp.classList.toggle("active", !!explorerOn);
    els.tbCmd.classList.toggle("active", !!cmdOn);

    els.pageVlc.classList.toggle("on", page === "vlc");
    els.pageGh.classList.toggle("on", page === "github");
    els.pageApp.classList.toggle("on", page === "app");

    if (page === "vlc") {
      els.omnibox.textContent = "https://www.videolan.org/vlc/";
      els.tabTitle.textContent = "VLC media player";
    } else if (page === "github") {
      els.omnibox.textContent = "https://github.com/ganya002/filmer";
      els.tabTitle.textContent = "ganya002/filmer";
    } else {
      els.omnibox.textContent = "http://127.0.0.1:47631/";
      els.tabTitle.textContent = "Mine filmer";
    }

    if (dl) {
      els.dlBar.classList.add("on");
      if (dl === 1) {
        els.dlSt.textContent = "Laster ned…";
        const p = Math.min(100, Math.floor(((t - 24.3) / 0.8) * 100));
        els.dlMeter.style.width = Math.max(8, p) + "%";
      } else {
        els.dlSt.textContent = "Ferdig — lagret i Nedlastinger";
        els.dlMeter.style.width = "100%";
      }
    } else {
      els.dlBar.classList.remove("on");
    }

    els.filesDl.style.display = extracted ? "none" : "flex";
    els.filesEx.style.display = extracted ? "flex" : "none";
    if (extracted) {
      els.expTitle.textContent = "filmer-main";
      els.expPath.textContent = "Hurtigtilgang ▸ Nedlastinger ▸ filmer-main";
      els.expStatus.textContent = "7 elementer";
      els.sideDl.classList.add("on");
    } else {
      els.expTitle.textContent = "Nedlastinger";
      els.expPath.textContent = "Hurtigtilgang ▸ Nedlastinger";
      els.expStatus.textContent = "1 element merket";
      els.sideDl.classList.add("on");
    }

    if (ctxOn) {
      els.ctx.classList.add("on");
      const zipEl = document.querySelector('[data-target="zip-file"]');
      const main = els.ctx.offsetParent.getBoundingClientRect();
      const zr = zipEl.getBoundingClientRect();
      els.ctx.style.left = Math.round(zr.right + 8 - main.left) + "px";
      els.ctx.style.top = Math.round(zr.top - main.top) + "px";
    } else {
      els.ctx.classList.remove("on");
    }

    if (cmdOn) {
      const started = cmdPhase === 2 ? t - 67.0 : 0;
      els.cmdBody.textContent = cmdText(cmdPhase, started);
    }

    // Desktop icon pop
    if (deskIcon) {
      const t0 = 79.15;
      const u = clamp((t - t0) / 0.45);
      const s = u === 0 ? 0 : (u < 1 ? 0.7 + 0.42 * easeInOut(u) : 1);
      const o = clamp(u * 2);
      els.iconMine.style.opacity = String(o);
      els.iconMine.style.transform = `scale(${Math.min(s, 1)})`;
    } else {
      els.iconMine.style.opacity = "0";
      els.iconMine.style.transform = "scale(0.6)";
    }

    // Captions
    const cap = capAt(t);
    if (cap.cap && cap.op > 0.02) {
      els.caption.style.opacity = String(cap.op);
      els.caption.className = cap.cap.pos === "bottom" ? "bottom" : "top";
      els.capStep.textContent = `Steg ${cap.cap.step} av ${TOTAL_STEPS}`;
      els.capLine.textContent = cap.cap.text;
    } else {
      els.caption.style.opacity = "0";
    }

    // Plate
    const pl = plateOpAt(t);
    if (pl.plate && pl.op > 0.02) {
      els.plate.style.opacity = String(pl.op);
      els.plate.classList.add("on");
      els.posterBg.style.opacity = "0";
      els.playBadge.style.display = "none";
      els.plateMark.style.display = "block";
      if (pl.plate === "title") {
        els.plateTitle.textContent = "Mine filmer";
        els.plateSub.textContent = "Slik installerer du det på Windows 10";
        els.plateHint.textContent = "En kort guide uten tale  ·  les tekstene underveis";
      } else if (pl.plate === "end") {
        els.plateTitle.textContent = "Du er i mål";
        els.plateSub.textContent = "Neste gang: dobbeltklikk ikonet Mine filmer på skrivebordet.";
        els.plateHint.textContent = "Filmer åpnes i VLC, og du kan fortsette der du slapp.";
      } else if (pl.plate === "poster") {
        els.posterBg.style.opacity = "1";
        els.playBadge.style.display = "flex";
        els.plateMark.style.display = "none";
        els.plateTitle.textContent = "Slik installerer du Mine filmer";
        els.plateSub.textContent = "En stum guide til Windows 10";
        els.plateHint.textContent = "Trykk for å se videoen  ·  ca. 2 minutter";
      }
    } else {
      els.plate.style.opacity = "0";
      els.plate.classList.remove("on");
    }

    // Reset zoom, measure origin in world space, then scale.
    els.world.style.transform = "none";
    const z = zoomAt(t);
    if (z.scale > 1.01 && z.target) {
      const p = targetPoint(z.target);
      els.world.style.transformOrigin = `${p.x}px ${p.y}px`;
      els.world.style.transform = `scale(${z.scale})`;
    } else if (z.scale > 1.01) {
      els.world.style.transformOrigin = "50% 45%";
      els.world.style.transform = `scale(${z.scale})`;
    } else {
      els.world.style.transformOrigin = "50% 50%";
      els.world.style.transform = "scale(1)";
    }

    // Cursor (after zoom so targets are in screen space)
    const pos = cursorPosAt(t);
    const downEvent = lastClick(t);
    let press = 1;
    if (downEvent) {
      const d = t - downEvent.t;
      if (downEvent.click === "double") {
        press = (d < 0.1 || (d > 0.16 && d < 0.26)) ? 0.9 : 1;
      } else {
        press = d < 0.12 ? 0.9 : 1;
      }
    }
    els.cursor.style.opacity = cursorVis ? "1" : "0";
    els.cursor.style.transform = `translate(${pos.x}px, ${pos.y}px) scale(${press})`;

    // Ripple at click point, not current cursor (for double click both)
    if (downEvent) {
      const d = t - downEvent.t;
      let age = d;
      if (downEvent.click === "double" && d >= 0.16) age = d - 0.16;
      const u = clamp(age / 0.42);
      const clickPos = resolveCursor(downEvent.cursor) || pos;
      els.ripple.style.opacity = String(1 - u);
      els.ripple.style.transform = `translate(${clickPos.x}px, ${clickPos.y}px) scale(${1 + u * 2.4})`;
    } else {
      els.ripple.style.opacity = "0";
    }

    els.spot.classList.toggle("ring-only", !!(ssOn || extractOn || cmdOn));

    // Spotlight
    if (spotName && !pl.plate) {
      const box = targetBox(spotName, spotName === "scan-btn" || spotName === "gh-zip" ? 12 : 10);
      if (box) {
        const pulse = 1 + 0.025 * Math.sin(t * 6);
        els.spot.style.opacity = "1";
        els.spotBox.style.left = box.x + "px";
        els.spotBox.style.top = box.y + "px";
        els.spotBox.style.width = box.w + "px";
        els.spotBox.style.height = box.h + "px";
        els.spotBox.style.transform = `scale(${pulse})`;
        els.spotBox.style.transformOrigin = "center center";
      } else {
        els.spot.style.opacity = "0";
      }
    } else {
      els.spot.style.opacity = "0";
    }
  }

  function setTime(t) {
    apply(Math.max(0, Math.min(DURATION, t)));
  }

  function setPoster() {
    apply(0);
    // Force poster plate on top of the title state
    els.plate.style.opacity = "1";
    els.plate.classList.add("on");
    els.posterBg.style.opacity = "1";
    els.playBadge.style.display = "flex";
    els.plateMark.style.display = "none";
    els.plateTitle.textContent = "Slik installerer du Mine filmer";
    els.plateSub.textContent = "En stum guide til Windows 10";
    els.plateHint.textContent = "Trykk for å se videoen  ·  ca. 2 minutter";
    els.caption.style.opacity = "0";
    els.cursor.style.opacity = "0";
    els.spot.style.opacity = "0";
    els.ripple.style.opacity = "0";
  }

  window.DURATION = DURATION;
  window.TOTAL_STEPS = TOTAL_STEPS;
  window.setTime = setTime;
  window.setPoster = setPoster;

  // Preview playback when opened in a browser
  const q = new URLSearchParams(location.search);
  if (q.has("poster")) {
    document.fonts.ready.then(() => setPoster());
  } else if (q.has("t")) {
    document.fonts.ready.then(() => setTime(parseFloat(q.get("t")) || 0));
  } else if (q.has("preview")) {
    document.fonts.ready.then(() => {
      const start = performance.now();
      const loop = (now) => {
        const t = ((now - start) / 1000) % (DURATION + 1);
        setTime(t);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
  } else {
    document.fonts.ready.then(() => setTime(0));
  }
})();
