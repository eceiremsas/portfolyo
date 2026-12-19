/*
 * Ece İrem Şaş — Portfolyo
 * Pencere yöneticisi: pencereleri açar, kapatır, küçültür, büyütür ve öne getirir;
 * görev çubuğu düğmelerini kurar, masaüstü durumunu localStorage'a yazar,
 * başka sayfanın penceresini fetch + DOMParser ile çeker ve adresi history ile eşler.
 * Saf hesaplar window.WindowLogic'ten, çeviri ve içerik modülleri window.PortfolioApp'ten gelir.
 * Tüm metinler textContent ile yazılır.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "eis-desktop";
  const DEFAULT_TASKBAR_HEIGHT = 30;
  const OPENING_FALLBACK_MS = 400;
  const PAGE_TITLE_KEYS = {
    "index.html": "home.title",
    "ozgecmis.html": "resume.title",
    "iletisim.html": "contact.title"
  };

  const logic = window.WindowLogic;
  const definitions = logic.WINDOW_DEFINITIONS;

  // Açık pencereler, alttan üste z-sırasıyla: { id, x, y, minimized, maximized }
  const openWindows = [];
  // Sayfa başına tek fetch: Map<page, Promise<Document>>
  const remoteDocuments = new Map();
  // Yüklemesi süren pencereler: Map<id, Promise<void>>
  const pendingLoads = new Map();
  let zIndexCounter = 0;
  let started = false;

  /* ---------- Yardımcılar ---------- */

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (storageError) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (storageError) {
      // Depolama kapalıysa masaüstü yalnızca bu oturumda yaşar.
    }
  }

  function translate(key) {
    return window.PortfolioApp ? window.PortfolioApp.translate(key) : key;
  }

  function isKnownWindow(id) {
    return typeof id === "string" && Object.prototype.hasOwnProperty.call(definitions, id);
  }

  /** Masaüstü simgeleri ve bağlantılar da data-window-id taşır; yalnızca pencere bölümü seçilir. */
  function getWindowElement(id) {
    return document.querySelector('section.window[data-window-id="' + id + '"]');
  }

  function getWindowLayer() {
    return document.getElementById("main");
  }

  function getTaskbarList() {
    return document.getElementById("taskbar-windows");
  }

  function getTaskbarButton(id) {
    const list = getTaskbarList();
    return list ? list.querySelector('.taskbar-button[data-window-id="' + id + '"]') : null;
  }

  function findEntry(id) {
    return openWindows.find(function (entry) {
      return entry.id === id;
    });
  }

  function currentAddressPage() {
    return logic.pageFromPath(window.location.pathname);
  }

  /** En üstteki küçültülmemiş pencere etkin penceredir. */
  function getActiveEntry() {
    for (let index = openWindows.length - 1; index >= 0; index -= 1) {
      if (!openWindows[index].minimized) {
        return openWindows[index];
      }
    }
    return null;
  }

  function getTaskbarHeight() {
    const taskbar = document.getElementById("taskbar");
    return (taskbar && taskbar.offsetHeight) || DEFAULT_TASKBAR_HEIGHT;
  }

  function clampToViewport(position, id) {
    return logic.clampPosition(
      position,
      definitions[id].normalSize,
      { width: window.innerWidth, height: window.innerHeight },
      getTaskbarHeight()
    );
  }

  function focusWindowTitle(id) {
    const element = getWindowElement(id);
    const title = element && element.querySelector(".window-title");
    if (!title) {
      return;
    }
    title.setAttribute("tabindex", "-1");
    title.focus({ preventScroll: true });
  }

  /* ---------- Kayıt ve adres ---------- */

  function saveState() {
    const windows = openWindows.map(function (entry) {
      return {
        id: entry.id,
        x: entry.x,
        y: entry.y,
        minimized: entry.minimized,
        maximized: entry.maximized
      };
    });
    writeStorage(STORAGE_KEY, logic.serializeState(windows));
  }

  /** Sekme başlığını adresteki sayfanın başlığına çevirir; dil değişince de korunur. */
  function updateDocumentTitle() {
    const titleKey = PAGE_TITLE_KEYS[currentAddressPage()];
    const titleElement = document.querySelector("title");
    if (titleElement) {
      titleElement.setAttribute("data-i18n", titleKey);
    }
    document.title = translate(titleKey);
  }

  function pushWindowHistory(id) {
    // Proje pencereleri adresi değiştirmez (hepsi index.html'e aittir).
    if (id.indexOf("project-") === 0) {
      return;
    }
    const page = definitions[id].page;
    if (page !== currentAddressPage()) {
      window.history.pushState({ windowId: id }, "", page);
      updateDocumentTitle();
    }
  }

  /* ---------- Görünüm ---------- */

  function syncMaximizeButton(element, isMaximized) {
    const maximizeButton = element.querySelector('.window-button[data-action="maximize"]');
    if (!maximizeButton) {
      return;
    }
    const labelKey = isMaximized ? "window.restore" : "window.maximize";
    maximizeButton.setAttribute("data-i18n-aria-label", labelKey);
    maximizeButton.setAttribute("aria-label", translate(labelKey));
  }

  /** Açık pencerelerin sınıflarını, konumlarını ve görev çubuğu düğmelerini durumla eşler. */
  function render() {
    const activeEntry = getActiveEntry();
    openWindows.forEach(function (entry) {
      const element = getWindowElement(entry.id);
      const isActive = entry === activeEntry;
      if (element) {
        element.classList.add("is-open");
        element.classList.toggle("is-active", isActive);
        element.classList.toggle("is-minimized", entry.minimized);
        element.classList.toggle("is-maximized", entry.maximized);
        element.style.left = entry.x + "px";
        element.style.top = entry.y + "px";
        element.style.zIndex = String(entry.zIndex);
        syncMaximizeButton(element, entry.maximized);
      }
      const taskbarButton = getTaskbarButton(entry.id);
      if (taskbarButton) {
        taskbarButton.setAttribute("aria-pressed", String(isActive));
      }
    });
  }

  function playOpeningAnimation(element) {
    element.classList.add("is-opening");
    let fallbackTimer = 0;

    function finish(event) {
      if (event && (event.target !== element || event.animationName !== "window-open")) {
        return;
      }
      element.classList.remove("is-opening");
      element.removeEventListener("animationend", finish);
      window.clearTimeout(fallbackTimer);
    }

    element.addEventListener("animationend", finish);
    // animationend gelmezse (gizli pencere vb.) sınıf yine de kalkar.
    fallbackTimer = window.setTimeout(finish, OPENING_FALLBACK_MS);
  }

  function addTaskbarButton(id) {
    const list = getTaskbarList();
    if (!list || getTaskbarButton(id)) {
      return;
    }
    const definition = definitions[id];
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "taskbar-button";
    button.dataset.windowId = id;
    button.setAttribute("aria-pressed", "false");

    const icon = document.createElement("img");
    icon.src = definition.icon;
    icon.alt = "";
    icon.width = 16;
    icon.height = 16;

    const label = document.createElement("span");
    label.setAttribute("data-i18n", definition.titleKey);
    label.textContent = translate(definition.titleKey);

    button.append(icon, label);
    item.appendChild(button);
    list.appendChild(item);
  }

  function removeTaskbarButton(id) {
    const button = getTaskbarButton(id);
    if (button && button.parentElement) {
      button.parentElement.remove();
    }
  }

  function retranslateTaskbar() {
    const list = getTaskbarList();
    if (!list) {
      return;
    }
    list.querySelectorAll(".taskbar-button").forEach(function (button) {
      const definition = definitions[button.dataset.windowId];
      const label = button.querySelector("span");
      if (definition && label) {
        label.textContent = translate(definition.titleKey);
      }
    });
  }

  /* ---------- Başka sayfadan pencere çekme ---------- */

  function createTitlebarButton(action, labelKey, glyph) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "window-button";
    button.dataset.action = action;
    button.setAttribute("data-i18n-aria-label", labelKey);
    button.setAttribute("aria-label", translate(labelKey));
    const glyphElement = document.createElement("span");
    glyphElement.setAttribute("aria-hidden", "true");
    glyphElement.textContent = glyph;
    button.appendChild(glyphElement);
    return button;
  }

  /** İçerik gelene kadar duran pencere iskeleti: başlık çubuğu + boş gövde. */
  function createWindowSkeleton(id) {
    const definition = definitions[id];
    const titleId = "window-" + id + "-title";

    const section = document.createElement("section");
    section.className = "window";
    section.dataset.windowId = id;
    section.setAttribute("aria-labelledby", titleId);

    const titlebar = document.createElement("header");
    titlebar.className = "window-titlebar";

    const icon = document.createElement("img");
    icon.className = "window-icon";
    icon.src = definition.icon;
    icon.alt = "";
    icon.width = 16;
    icon.height = 16;

    const title = document.createElement("p");
    title.className = "window-title";
    title.id = titleId;
    title.setAttribute("data-i18n", definition.titleKey);
    title.textContent = translate(definition.titleKey);

    const controls = document.createElement("div");
    controls.className = "window-controls";
    controls.append(
      createTitlebarButton("minimize", "window.minimize", "_"),
      createTitlebarButton("maximize", "window.maximize", "□"),
      createTitlebarButton("close", "window.close", "×")
    );

    const body = document.createElement("div");
    body.className = "window-body";

    titlebar.append(icon, title, controls);
    section.append(titlebar, body);
    return section;
  }

  function showLoadingState(skeleton) {
    const body = skeleton.querySelector(".window-body");
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    const message = document.createElement("p");
    message.setAttribute("data-i18n", "window.loading");
    message.textContent = translate("window.loading");

    body.replaceChildren(spinner, message);
    skeleton.classList.add("is-loading");
    skeleton.setAttribute("aria-busy", "true");
    skeleton.dataset.remoteState = "loading";
  }

  function showErrorState(skeleton, id) {
    const body = skeleton.querySelector(".window-body");
    const box = document.createElement("div");
    box.className = "window-error";
    box.setAttribute("role", "alert");

    const message = document.createElement("p");
    message.setAttribute("data-i18n", "window.error");
    message.textContent = translate("window.error");

    const retryButton = document.createElement("button");
    retryButton.type = "button";
    retryButton.className = "button";
    retryButton.setAttribute("data-i18n", "window.retry");
    retryButton.textContent = translate("window.retry");
    retryButton.addEventListener("click", function () {
      loadRemoteWindow(id);
    });

    box.append(message, retryButton);
    body.replaceChildren(box);
    skeleton.classList.remove("is-loading");
    skeleton.removeAttribute("aria-busy");
    skeleton.dataset.remoteState = "error";
  }

  /** Sayfayı bir kez çeker ve ayrıştırır; hata olursa önbellekten silinir ki tekrar denenebilsin. */
  function fetchPageDocument(page) {
    let documentPromise = remoteDocuments.get(page);
    if (documentPromise) {
      return documentPromise;
    }
    documentPromise = fetch(page)
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.text();
      })
      .then(function (text) {
        return new DOMParser().parseFromString(text, "text/html");
      });
    remoteDocuments.set(page, documentPromise);
    documentPromise.catch(function () {
      if (remoteDocuments.get(page) === documentPromise) {
        remoteDocuments.delete(page);
      }
    });
    return documentPromise;
  }

  /** İskeleti, kaynak sayfadaki pencere bölümüyle değiştirir (sayfa başına bir kez). */
  function loadRemoteWindow(id) {
    if (pendingLoads.has(id)) {
      return pendingLoads.get(id);
    }
    const skeleton = getWindowElement(id);
    if (!skeleton || skeleton.dataset.remoteState === undefined) {
      return Promise.resolve();
    }
    // "Tekrar dene" düğmesi silinince odak kaybolmasın: başlığa taşınır.
    const focusWasInside = skeleton.contains(document.activeElement);
    showLoadingState(skeleton);
    if (focusWasInside) {
      focusWindowTitle(id);
    }

    const loadPromise = fetchPageDocument(definitions[id].page)
      .then(function (remoteDocument) {
        const sourceNode = remoteDocument.querySelector('section.window[data-window-id="' + id + '"]');
        if (!sourceNode) {
          throw new Error("Pencere bulunamadı: " + id);
        }
        // Yüklenen sayfanın betikleri çalıştırılmaz; yalnızca pencere bölümü alınır.
        const windowNode = document.importNode(sourceNode, true);
        const hadFocus = skeleton.contains(document.activeElement);
        const wasOpening = skeleton.classList.contains("is-opening");
        skeleton.replaceWith(windowNode);
        if (wasOpening) {
          playOpeningAnimation(windowNode);
        }
        window.PortfolioApp.applyTranslations(windowNode);
        window.PortfolioApp.initContent(windowNode);
        render();
        if (hadFocus) {
          focusWindowTitle(id);
        }
      })
      .catch(function () {
        const currentSkeleton = getWindowElement(id);
        if (currentSkeleton && currentSkeleton.dataset.remoteState !== undefined) {
          showErrorState(currentSkeleton, id);
        }
      })
      .then(function () {
        pendingLoads.delete(id);
      });

    pendingLoads.set(id, loadPromise);
    return loadPromise;
  }

  /* ---------- Pencere işlemleri ---------- */

  function openWindow(id, options) {
    const settings = options || {};
    if (!isKnownWindow(id)) {
      return Promise.resolve();
    }

    let entry = findEntry(id);
    if (entry) {
      // Zaten açık: küçültmeyi kaldır, öne getir.
      entry.minimized = false;
      bringToTop(entry);
    } else {
      let element = getWindowElement(id);
      if (!element) {
        element = createWindowSkeleton(id);
        element.dataset.remoteState = "new";
        getWindowLayer().appendChild(element);
      }
      const position = clampToViewport(settings.position || logic.cascadePosition(openWindows.length), id);
      entry = {
        id: id,
        x: position.x,
        y: position.y,
        minimized: Boolean(settings.minimized),
        maximized: Boolean(settings.maximized),
        zIndex: 0
      };
      openWindows.push(entry);
      entry.zIndex = (zIndexCounter += 1);
      addTaskbarButton(id);
      if (!entry.minimized) {
        playOpeningAnimation(element);
      }
    }

    render();
    saveState();
    if (settings.pushHistory !== false) {
      pushWindowHistory(id);
    }
    if (settings.focusTitle !== false && !entry.minimized) {
      focusWindowTitle(id);
    }

    // İskelet (yükleniyor ya da hata) varsa içeriği çek; süren yükleme varsa aynı söz döner.
    const element = getWindowElement(id);
    if (element && element.dataset.remoteState !== undefined) {
      return loadRemoteWindow(id);
    }
    return Promise.resolve();
  }

  function bringToTop(entry) {
    const index = openWindows.indexOf(entry);
    if (index !== openWindows.length - 1) {
      openWindows.splice(index, 1);
      openWindows.push(entry);
    }
    entry.zIndex = (zIndexCounter += 1);
  }

  function focus(id) {
    const entry = findEntry(id);
    if (!entry || entry.minimized || entry === openWindows[openWindows.length - 1]) {
      return;
    }
    bringToTop(entry);
    render();
    saveState();
  }

  /** Kapanan ya da küçülen pencereden sonra odağı yeni etkin pencereye taşır. */
  function focusActiveWindow() {
    const activeEntry = getActiveEntry();
    if (activeEntry) {
      focusWindowTitle(activeEntry.id);
    }
  }

  function minimize(id) {
    const entry = findEntry(id);
    if (!entry || entry.minimized) {
      return;
    }
    entry.minimized = true;
    render();
    saveState();
    focusActiveWindow();
  }

  function toggleMaximize(id) {
    const entry = findEntry(id);
    if (!entry) {
      return;
    }
    entry.maximized = !entry.maximized;
    render();
    saveState();
  }

  function close(id) {
    const entry = findEntry(id);
    if (!entry) {
      return;
    }
    openWindows.splice(openWindows.indexOf(entry), 1);

    const element = getWindowElement(id);
    if (element) {
      // Düğüm silinmez, yalnızca gizlenir; yeniden açılınca aynı düğüm kullanılır.
      element.classList.remove("is-open", "is-active", "is-minimized", "is-maximized", "is-opening");
      syncMaximizeButton(element, false);
    }
    removeTaskbarButton(id);
    render();
    saveState();

    // Adresteki sayfanın son penceresi kapandıysa adres en üstteki pencerenin sayfasına geçer.
    const addressPage = currentAddressPage();
    const addressPageStillOpen = openWindows.some(function (openEntry) {
      return definitions[openEntry.id].page === addressPage;
    });
    if (definitions[id].page === addressPage && !addressPageStillOpen && openWindows.length > 0) {
      const topEntry = getActiveEntry() || openWindows[openWindows.length - 1];
      window.history.replaceState({ windowId: topEntry.id }, "", definitions[topEntry.id].page);
      updateDocumentTitle();
    }
    focusActiveWindow();
  }

  function open(id, options) {
    return openWindow(id, { pushHistory: !options || options.pushHistory !== false });
  }

  /* ---------- Olaylar ---------- */

  function getEventWindowId(target) {
    const windowElement = target.closest && target.closest("section.window[data-window-id]");
    return windowElement ? windowElement.dataset.windowId : null;
  }

  function bindEvents() {
    const layer = getWindowLayer();
    const taskbarList = getTaskbarList();

    if (layer) {
      layer.addEventListener("click", function (event) {
        const button = event.target.closest("button.window-button[data-action]");
        const id = button ? getEventWindowId(button) : null;
        if (!id) {
          return;
        }
        const action = button.dataset.action;
        if (action === "minimize") {
          minimize(id);
        } else if (action === "maximize") {
          toggleMaximize(id);
        } else if (action === "close") {
          close(id);
        }
      });

      layer.addEventListener("dblclick", function (event) {
        const titlebar = event.target.closest(".window-titlebar");
        if (!titlebar || event.target.closest(".window-button")) {
          return;
        }
        const id = getEventWindowId(titlebar);
        if (id) {
          toggleMaximize(id);
        }
      });

      layer.addEventListener("pointerdown", function (event) {
        const id = getEventWindowId(event.target);
        if (id) {
          focus(id);
        }
      });
    }

    if (taskbarList) {
      taskbarList.addEventListener("click", function (event) {
        const button = event.target.closest(".taskbar-button[data-window-id]");
        if (!button) {
          return;
        }
        const id = button.dataset.windowId;
        if (getActiveEntry() === findEntry(id)) {
          minimize(id);
        } else {
          open(id);
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      // Başlat menüsü Escape'i kendisi kullandıysa olayı işaretler.
      if (event.key !== "Escape" || event.defaultPrevented) {
        return;
      }
      const activeEntry = getActiveEntry();
      if (activeEntry) {
        close(activeEntry.id);
      }
    });

    window.addEventListener("popstate", function (event) {
      const windowId = event.state && event.state.windowId;
      if (isKnownWindow(windowId)) {
        openWindow(windowId, { pushHistory: false });
      }
      updateDocumentTitle();
    });

    window.PortfolioApp.onLanguageChange(function () {
      retranslateTaskbar();
      updateDocumentTitle();
    });
  }

  /* ---------- Başlangıç ---------- */

  function start() {
    if (started || !window.PortfolioApp) {
      return;
    }
    started = true;

    const page = logic.pageFromPath(window.location.pathname);
    const mode = logic.layoutMode(window.innerWidth);
    document.documentElement.classList.add("layout-" + mode);

    bindEvents();

    const saved = logic.parseSavedState(readStorage(STORAGE_KEY));
    logic.resolveStartupWindows({ page: page, mode: mode, saved: saved }).forEach(function (item) {
      openWindow(item.id, {
        pushHistory: false,
        focusTitle: false,
        position: item.position,
        minimized: item.minimized,
        maximized: item.maximized
      });
    });
    window.history.replaceState({ windowId: logic.PAGE_PRIMARY_WINDOW[page] }, "");
  }

  window.WindowManager = {
    start: start,
    open: open,
    close: close,
    minimize: minimize,
    toggleMaximize: toggleMaximize,
    focus: focus
  };
})();
