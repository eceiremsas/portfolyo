/*
 * Pencere mantığı — DOM'a dokunmayan saf fonksiyonlar.
 * Tarayıcıda window.WindowLogic, Node'da module.exports olarak sunulur (testler Node'da çalışır).
 */
(function (root) {
  "use strict";

  const STATE_VERSION = 1;
  const DEFAULT_PAGE = "index.html";

  const WINDOW_DEFINITIONS = {
    about: { page: "index.html", titleKey: "window.about", icon: "img/simgeler/hakkimda.svg", normalSize: { width: 560, height: 420 } },
    projects: { page: "index.html", titleKey: "window.projects", icon: "img/simgeler/projeler.svg", normalSize: { width: 600, height: 440 } },
    "project-nominal": { page: "index.html", titleKey: "window.project-nominal", icon: "img/simgeler/nominal.svg", normalSize: { width: 520, height: 400 } },
    "project-pharmamind": { page: "index.html", titleKey: "window.project-pharmamind", icon: "img/simgeler/pharmamind.svg", normalSize: { width: 520, height: 400 } },
    "project-kids": { page: "index.html", titleKey: "window.project-kids", icon: "img/simgeler/kids.svg", normalSize: { width: 520, height: 400 } },
    "project-recipe": { page: "index.html", titleKey: "window.project-recipe", icon: "img/simgeler/recipe.svg", normalSize: { width: 520, height: 400 } },
    resume: { page: "ozgecmis.html", titleKey: "window.resume", icon: "img/simgeler/ozgecmis.svg", normalSize: { width: 640, height: 480 } },
    contact: { page: "iletisim.html", titleKey: "window.contact", icon: "img/simgeler/iletisim.svg", normalSize: { width: 520, height: 460 } }
  };

  const PAGE_PRIMARY_WINDOW = {
    "index.html": "about",
    "ozgecmis.html": "resume",
    "iletisim.html": "contact"
  };

  function pageFromPath(pathname) {
    const lastSegment = String(pathname || "").split("/").pop();
    return Object.prototype.hasOwnProperty.call(PAGE_PRIMARY_WINDOW, lastSegment)
      ? lastSegment
      : DEFAULT_PAGE;
  }

  function layoutMode(viewportWidth) {
    if (viewportWidth < 640) return "phone";
    if (viewportWidth < 1024) return "tablet";
    return "desktop";
  }

  function cascadePosition(openCount) {
    const step = openCount % 8;
    return { x: 120 + 28 * step, y: 24 + 28 * step };
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  // Başlık çubuğu her zaman görünür ve tutulabilir kalsın
  function clampPosition(position, size, viewport, taskbarHeight) {
    return {
      x: clamp(position.x, -(size.width - 80), viewport.width - 80),
      y: clamp(position.y, 0, viewport.height - taskbarHeight - 24)
    };
  }

  function isKnownWindow(id) {
    return Object.prototype.hasOwnProperty.call(WINDOW_DEFINITIONS, id);
  }

  function parseSavedState(text) {
    if (typeof text !== "string") return null;
    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      return null;
    }
    if (!data || data.version !== STATE_VERSION || !Array.isArray(data.windows)) return null;

    const seen = new Set();
    const windows = [];
    for (const item of data.windows) {
      if (!item || typeof item !== "object" || !isKnownWindow(item.id) || seen.has(item.id)) return null;
      if (typeof item.x !== "number" || !Number.isFinite(item.x)) return null;
      if (typeof item.y !== "number" || !Number.isFinite(item.y)) return null;
      if (typeof item.minimized !== "boolean" || typeof item.maximized !== "boolean") return null;
      seen.add(item.id);
      windows.push({
        id: item.id,
        x: item.x,
        y: item.y,
        minimized: item.minimized,
        maximized: item.maximized
      });
    }
    return { windows };
  }

  function serializeState(windows) {
    return JSON.stringify({ version: STATE_VERSION, windows });
  }

  // Açılışta hangi pencereler hangi sırayla (alttan üste) açılsın — tasarım 6.7
  function resolveStartupWindows({ page, mode, saved }) {
    const savedWindows = saved && Array.isArray(saved.windows) ? saved.windows : [];
    const primaryId = PAGE_PRIMARY_WINDOW[page] || PAGE_PRIMARY_WINDOW[DEFAULT_PAGE];
    const isPhone = mode === "phone";

    // Sayfanın öne çıkarılacak pencereleri (alttan üste)
    let forcedIds;
    if (isPhone) {
      forcedIds = page === DEFAULT_PAGE ? [] : [primaryId];
    } else if (page === DEFAULT_PAGE) {
      forcedIds = savedWindows.length > 0 ? ["about"] : ["about", "projects"];
    } else {
      forcedIds = [primaryId];
    }

    const result = [];
    for (const item of savedWindows) {
      if (forcedIds.includes(item.id)) continue;
      result.push({
        id: item.id,
        minimized: isPhone ? true : item.minimized,
        maximized: item.maximized,
        position: { x: item.x, y: item.y }
      });
    }
    for (const id of forcedIds) {
      const previous = savedWindows.find((item) => item.id === id);
      result.push({
        id,
        minimized: false,
        maximized: previous ? previous.maximized : false,
        position: previous ? { x: previous.x, y: previous.y } : null
      });
    }
    return result;
  }

  const api = {
    WINDOW_DEFINITIONS,
    PAGE_PRIMARY_WINDOW,
    pageFromPath,
    layoutMode,
    cascadePosition,
    clampPosition,
    parseSavedState,
    serializeState,
    resolveStartupWindows
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.WindowLogic = api;
  }
})(typeof self !== "undefined" ? self : globalThis);
