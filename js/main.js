/*
 * Ece İrem Şaş — Portfolyo
 * Tema, dil, başlat menüsü, saat, özgeçmiş verisinin yüklenmesi ve iletişim formu.
 * İçerik modülleri bir kök öğe alır ve pencere yöneticisinin sonradan eklediği
 * pencerelerde de çalışır (window.PortfolioApp).
 * Kullanıcıdan ya da veri dosyasından gelen tüm metinler textContent ile yazılır.
 */
(function () {
  "use strict";

  const STORAGE_KEYS = {
    theme: "eis-theme",
    language: "eis-lang",
    contactDraft: "eis-contact-draft"
  };
  const SUPPORTED_LANGUAGES = ["tr", "en"];
  const DATA_URL = "data/data.json";
  const CONTACT_EMAIL = "eceiremsas1@gmail.com";
  // FormSubmit API anahtarı istemez; mesajı adresteki e-postaya iletir.
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/" + CONTACT_EMAIL;
  const TRANSLATABLE_ATTRIBUTES = ["aria-label", "placeholder", "alt", "content"];
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const rootElement = document.documentElement;
  const languageChangeHandlers = [];
  let currentLanguage = SUPPORTED_LANGUAGES.includes(rootElement.lang) ? rootElement.lang : "tr";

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
      // Depolama kapalıysa tercih yalnızca bu sayfa için geçerli olur.
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (storageError) {
      // Yapılacak bir şey yok.
    }
  }

  /** Geçerli dildeki metni döndürür; {ad} biçimindeki yer tutucuları doldurur. */
  function translate(key, values) {
    const dictionary = TRANSLATIONS[currentLanguage] || TRANSLATIONS.tr;
    let text = dictionary[key];
    if (typeof text !== "string") {
      text = typeof TRANSLATIONS.tr[key] === "string" ? TRANSLATIONS.tr[key] : key;
    }
    if (values) {
      Object.keys(values).forEach(function (name) {
        text = text.split("{" + name + "}").join(String(values[name]));
      });
    }
    return text;
  }

  /** { tr: "...", en: "..." } biçimindeki veriden geçerli dildeki metni seçer. */
  function pickLocalized(localizedText) {
    if (localizedText && typeof localizedText === "object") {
      return localizedText[currentLanguage] || localizedText.tr || "";
    }
    return typeof localizedText === "string" ? localizedText : "";
  }

  function createTextElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    element.textContent = text;
    return element;
  }

  /** Arama için metni sadeleştirir (büyük/küçük harf ve ı/i farkını yok sayar). */
  function normalizeForSearch(text) {
    return String(text).toLocaleLowerCase("tr-TR").replace(/ı/g, "i").trim();
  }

  /* ---------- Dil ---------- */

  /** Kök öğenin kendisi ve altındaki, seçiciye uyan öğeleri döndürür. */
  function findIncludingRoot(root, selector) {
    const matches = Array.from(root.querySelectorAll(selector));
    if (root.matches && root.matches(selector)) {
      matches.unshift(root);
    }
    return matches;
  }

  /** Kök öğe (varsayılan: belge) içindeki data-i18n işaretli metinleri çevirir. */
  function applyTranslations(root) {
    const scope = root || document;

    findIncludingRoot(scope, "[data-i18n]").forEach(function (element) {
      element.textContent = translate(element.getAttribute("data-i18n"));
    });

    TRANSLATABLE_ATTRIBUTES.forEach(function (attributeName) {
      const dataAttribute = "data-i18n-" + attributeName;
      findIncludingRoot(scope, "[" + dataAttribute + "]").forEach(function (element) {
        element.setAttribute(attributeName, translate(element.getAttribute(dataAttribute)));
      });
    });
  }

  /** Dil değişince çağrılacak işleyici ekler (sonradan eklenen pencereler de kullanır). */
  function onLanguageChange(handler) {
    languageChangeHandlers.push(handler);
  }

  function setLanguage(language) {
    currentLanguage = language;
    rootElement.lang = language;
    writeStorage(STORAGE_KEYS.language, language);
    applyTranslations(document);
    languageChangeHandlers.forEach(function (handler) {
      handler();
    });
  }

  function initLanguageToggle() {
    const languageButton = document.getElementById("lang-toggle");
    if (!languageButton) {
      return;
    }

    function updateLanguageButton() {
      languageButton.textContent = currentLanguage.toUpperCase(); // etkin dil
      ["aria-label", "title"].forEach(function (name) { languageButton.setAttribute(name, translate("lang.switch")); });
    }

    languageButton.addEventListener("click", function () {
      setLanguage(currentLanguage === "tr" ? "en" : "tr");
    });

    languageChangeHandlers.push(updateLanguageButton);
    updateLanguageButton();
  }

  /* ---------- Tema ---------- */

  function initThemeToggle() {
    const themeButton = document.getElementById("theme-toggle");
    if (!themeButton) {
      return;
    }

    function updateThemeButton() {
      const isLight = rootElement.classList.contains("theme-light");
      themeButton.setAttribute("aria-label", translate(isLight ? "theme.toDark" : "theme.toLight"));
    }

    themeButton.addEventListener("click", function () {
      const isLight = rootElement.classList.toggle("theme-light");
      rootElement.classList.toggle("theme-dark", !isLight);
      writeStorage(STORAGE_KEYS.theme, isLight ? "light" : "dark");
      updateThemeButton();
    });

    languageChangeHandlers.push(updateThemeButton);
    updateThemeButton();
  }

  /* ---------- Başlat menüsü ve saat ---------- */

  function initStartMenu() {
    const startButton = document.getElementById("start-button");
    const startMenu = document.getElementById("start-menu");
    if (!startButton || !startMenu) {
      return;
    }

    function isMenuOpen() {
      return rootElement.classList.contains("start-menu-open");
    }

    function renderMenuState() {
      const isOpen = isMenuOpen();
      startButton.setAttribute("aria-expanded", String(isOpen));
      startButton.setAttribute("aria-label", translate(isOpen ? "start.close" : "start.open"));
    }

    function setMenuOpen(isOpen) {
      rootElement.classList.toggle("start-menu-open", isOpen);
      renderMenuState();
    }

    startButton.addEventListener("click", function () {
      setMenuOpen(!isMenuOpen());
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isMenuOpen()) {
        setMenuOpen(false);
        startButton.focus();
        // Pencere yöneticisi, işaretlenmiş Escape olaylarını yok sayar.
        event.preventDefault();
      }
    });

    document.addEventListener("click", function (event) {
      if (!isMenuOpen()) {
        return;
      }
      const clickedLink = event.target.closest && event.target.closest("#start-menu a");
      if (clickedLink || (!startMenu.contains(event.target) && !startButton.contains(event.target))) {
        setMenuOpen(false);
      }
    });

    languageChangeHandlers.push(renderMenuState);
    setMenuOpen(false);
  }

  /** Görev çubuğundaki saati HH:MM olarak gösterir; 30 saniyede bir ve dil değişince yenilenir. */
  function initTrayClock() {
    const clockElement = document.getElementById("tray-clock");
    if (!clockElement) {
      return;
    }

    function updateClock() {
      const now = new Date();
      clockElement.textContent = now.toLocaleTimeString(currentLanguage, {
        hour: "2-digit",
        minute: "2-digit"
      });
      clockElement.setAttribute("datetime", now.toISOString());
    }

    window.setInterval(updateClock, 30000);
    languageChangeHandlers.push(updateClock);
    updateClock();
  }

  /* ---------- Ana sayfa: fotoğraf ---------- */

  /** Fotoğraf dosyası yüklenemezse kırık görsel yerine alanı gizler. */
  function initPortrait(root) {
    const portraitFigure = root.querySelector("#portrait");
    const portraitImage = root.querySelector("#portrait-image");
    if (!portraitFigure || !portraitImage || portraitFigure.dataset.initialized === "true") {
      return;
    }
    portraitFigure.dataset.initialized = "true";

    function hidePortrait() {
      portraitFigure.hidden = true;
    }

    portraitImage.addEventListener("error", hidePortrait);
    if (portraitImage.complete && portraitImage.naturalWidth === 0) {
      hidePortrait();
    }
  }

  /* ---------- Ana sayfa: etkileşimli sinyal ---------- */

  /**
   * Durağan sinyal görselinin yerine aynı FM sinyalini SVG olarak çizer.
   * İmleç üzerindeyken dalga akar, imlecin yakınında genliği artar ve imlece doğru eğilir.
   */
  function initInteractiveSignal(root) {
    const signalFigure = root.querySelector(".signal");
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!signalFigure || prefersReducedMotion || signalFigure.dataset.initialized === "true") {
      return;
    }
    signalFigure.dataset.initialized = "true";

    const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
    const VIEW_WIDTH = 1200;
    const VIEW_HEIGHT = 220;
    const CENTER_Y = VIEW_HEIGHT / 2;
    const BASE_AMPLITUDE = 78;
    const HOVER_AMPLITUDE_BOOST = 18;
    const HOVER_BEND_RATIO = 0.25;
    const INFLUENCE_RADIUS = 130;
    const SAMPLE_STEP = 2;
    const FLOW_SPEED = 3.2;
    const EASING_RATE = 7;

    const svgElement = document.createElementNS(SVG_NAMESPACE, "svg");
    svgElement.setAttribute("class", "signal-canvas");
    svgElement.setAttribute("viewBox", "0 0 " + VIEW_WIDTH + " " + VIEW_HEIGHT);
    svgElement.setAttribute("role", "img");
    svgElement.setAttribute("aria-label", translate("hero.figureAlt"));
    svgElement.setAttribute("data-i18n-aria-label", "hero.figureAlt");

    const axisLine = document.createElementNS(SVG_NAMESPACE, "line");
    axisLine.setAttribute("class", "signal-axis");
    axisLine.setAttribute("x1", "0");
    axisLine.setAttribute("y1", String(CENTER_Y));
    axisLine.setAttribute("x2", String(VIEW_WIDTH));
    axisLine.setAttribute("y2", String(CENTER_Y));

    const waveLine = document.createElementNS(SVG_NAMESPACE, "polyline");
    waveLine.setAttribute("class", "signal-wave");

    svgElement.append(axisLine, waveLine);

    // Hedef değerler imleçten gelir; geçerli değerler her karede hedefe yumuşakça yaklaşır.
    const pointer = { targetX: VIEW_WIDTH / 2, targetY: CENTER_Y, x: VIEW_WIDTH / 2, y: CENTER_Y };
    let targetStrength = 0;
    let strength = 0;
    let flowPhase = 0;
    let lastFrameTime = 0;
    let animationFrameId = 0;

    function drawWave() {
      const points = [];
      for (let x = 0; x <= VIEW_WIDTH; x += SAMPLE_STEP) {
        const progress = x / VIEW_WIDTH;
        const distance = x - pointer.x;
        const influence =
          strength * Math.exp(-(distance * distance) / (2 * INFLUENCE_RADIUS * INFLUENCE_RADIUS));
        const phase =
          2 * Math.PI * 20 * progress + 8 * Math.sin(2 * Math.PI * 2 * progress) - flowPhase;
        const amplitude = BASE_AMPLITUDE + HOVER_AMPLITUDE_BOOST * influence;
        const bend = (pointer.y - CENTER_Y) * HOVER_BEND_RATIO * influence;
        const y = CENTER_Y + bend - amplitude * Math.sin(phase);
        points.push(x + "," + y.toFixed(1));
      }
      waveLine.setAttribute("points", points.join(" "));
    }

    function animate(frameTime) {
      const elapsedSeconds = lastFrameTime ? Math.min((frameTime - lastFrameTime) / 1000, 0.1) : 1 / 60;
      lastFrameTime = frameTime;

      // Yumuşatma kare sayısına değil geçen süreye bağlıdır; her ekran hızında aynı hissi verir.
      const easing = 1 - Math.exp(-EASING_RATE * elapsedSeconds);
      strength += (targetStrength - strength) * easing;
      pointer.x += (pointer.targetX - pointer.x) * easing;
      pointer.y += (pointer.targetY - pointer.y) * easing;
      flowPhase += FLOW_SPEED * strength * elapsedSeconds;
      drawWave();

      const isSettled = targetStrength === 0 && strength < 0.002;
      if (isSettled) {
        strength = 0;
        drawWave();
        animationFrameId = 0;
        lastFrameTime = 0;
        return;
      }
      animationFrameId = window.requestAnimationFrame(animate);
    }

    function startAnimation() {
      if (!animationFrameId) {
        animationFrameId = window.requestAnimationFrame(animate);
      }
    }

    function updatePointerTarget(event) {
      const bounds = svgElement.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) {
        return;
      }
      pointer.targetX = ((event.clientX - bounds.left) / bounds.width) * VIEW_WIDTH;
      pointer.targetY = ((event.clientY - bounds.top) / bounds.height) * VIEW_HEIGHT;
    }

    svgElement.addEventListener("pointerenter", function (event) {
      updatePointerTarget(event);
      // İlk girişte dalga imlecin bulunduğu yerden kabarmaya başlar.
      if (strength < 0.01) {
        pointer.x = pointer.targetX;
        pointer.y = pointer.targetY;
      }
      targetStrength = 1;
      startAnimation();
    });

    svgElement.addEventListener("pointermove", function (event) {
      updatePointerTarget(event);
      targetStrength = 1;
      startAnimation();
    });

    function releasePointer() {
      targetStrength = 0;
      startAnimation();
    }

    svgElement.addEventListener("pointerleave", releasePointer);
    svgElement.addEventListener("pointercancel", releasePointer);

    drawWave();
    signalFigure.prepend(svgElement);
    signalFigure.classList.add("is-interactive");
  }

  /* ---------- Özgeçmiş sayfası ---------- */

  function formatCertificateDate(isoDate) {
    const parts = String(isoDate).split("-");
    if (parts.length === 3) {
      return parts[2] + "." + parts[1] + "." + parts[0];
    }
    return String(isoDate);
  }

  function formatMonth(isoMonth) {
    const parts = String(isoMonth).split("-");
    const monthNames = TRANSLATIONS[currentLanguage].months;
    const monthIndex = Number(parts[1]) - 1;
    if (parts.length === 2 && monthNames[monthIndex]) {
      return monthNames[monthIndex] + " " + parts[0];
    }
    return String(isoMonth);
  }

  function initResumePage(root) {
    const certificateList = root.querySelector("#certificate-list");
    if (!certificateList || certificateList.dataset.initialized === "true") {
      return;
    }
    certificateList.dataset.initialized = "true";

    const statusBox = root.querySelector("#resume-status");
    const statusText = root.querySelector("#resume-status-text");
    const statusSpinner = root.querySelector("#resume-spinner");
    const retryButton = root.querySelector("#resume-retry");
    const contentBox = root.querySelector("#resume-content");
    const experienceList = root.querySelector("#experience-list");
    const educationList = root.querySelector("#education-list");
    const filterList = root.querySelector("#certificate-filters");
    const searchInput = root.querySelector("#certificate-search");
    const countText = root.querySelector("#certificate-count");
    const emptyText = root.querySelector("#certificate-empty");

    const resumeState = {
      status: "loading",
      data: null,
      searchQuery: "",
      activeIssuerId: "all"
    };

    function findIssuer(issuerId) {
      return resumeState.data.issuers.find(function (issuer) {
        return issuer.id === issuerId;
      });
    }

    function getIssuerName(issuerId) {
      const issuer = findIssuer(issuerId);
      return issuer ? pickLocalized(issuer.name) : "";
    }

    function renderStatus() {
      const isLoading = resumeState.status === "loading";
      const isError = resumeState.status === "error";

      statusBox.hidden = resumeState.status === "ready";
      statusBox.classList.toggle("is-error", isError);
      statusSpinner.hidden = !isLoading;
      retryButton.hidden = !isError;
      statusText.textContent = translate(isError ? "resume.error" : "resume.loading");
      contentBox.hidden = resumeState.status !== "ready";
    }

    function renderExperience() {
      experienceList.replaceChildren();
      resumeState.data.experience.forEach(function (job) {
        const entry = document.createElement("article");
        entry.className = "entry";
        entry.append(
          createTextElement("p", "entry-period", formatMonth(job.start) + " – " + formatMonth(job.end)),
          createTextElement("h3", "entry-title", pickLocalized(job.role)),
          createTextElement("p", "entry-meta", job.company + " — " + job.location)
        );
        experienceList.append(entry);
      });
    }

    function renderEducation() {
      educationList.replaceChildren();
      resumeState.data.education.forEach(function (school) {
        const entry = document.createElement("article");
        entry.className = "entry";
        entry.append(
          createTextElement("p", "entry-period", pickLocalized(school.detail)),
          createTextElement("h3", "entry-title", pickLocalized(school.school)),
          createTextElement("p", "entry-meta", pickLocalized(school.program))
        );
        educationList.append(entry);
      });
    }

    function createFilterButton(issuerId, label) {
      const isActive = resumeState.activeIssuerId === issuerId;
      const button = createTextElement("button", "filter-button", label);
      button.type = "button";
      button.dataset.issuerId = issuerId;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
      return button;
    }

    function renderFilters() {
      filterList.replaceChildren(createFilterButton("all", translate("resume.filterAll")));
      resumeState.data.issuers.forEach(function (issuer) {
        filterList.append(createFilterButton(issuer.id, pickLocalized(issuer.name)));
      });
    }

    function matchesSearch(certificate) {
      const query = normalizeForSearch(resumeState.searchQuery);
      if (!query) {
        return true;
      }
      // Yalnızca ekranda görünen (geçerli dildeki) metinlerde aranır.
      const searchableText = normalizeForSearch(
        [
          pickLocalized(certificate.title),
          getIssuerName(certificate.issuerId),
          formatCertificateDate(certificate.date)
        ].join(" ")
      );
      return searchableText.includes(query);
    }

    function getVisibleCertificates() {
      return resumeState.data.certificates.filter(function (certificate) {
        const matchesIssuer =
          resumeState.activeIssuerId === "all" ||
          certificate.issuerId === resumeState.activeIssuerId;
        return matchesIssuer && matchesSearch(certificate);
      });
    }

    function createCertificateCard(certificate) {
      const card = document.createElement("article");
      card.className = "card";

      const dateElement = createTextElement("time", "card-date", formatCertificateDate(certificate.date));
      dateElement.dateTime = certificate.date;

      card.append(
        dateElement,
        createTextElement("h3", "card-title", pickLocalized(certificate.title)),
        createTextElement("p", "card-issuer", getIssuerName(certificate.issuerId))
      );
      return card;
    }

    function renderCertificates() {
      const visibleCertificates = getVisibleCertificates();
      certificateList.replaceChildren();
      visibleCertificates.forEach(function (certificate) {
        certificateList.append(createCertificateCard(certificate));
      });

      emptyText.hidden = visibleCertificates.length > 0;
      countText.textContent = translate("resume.count", {
        shown: visibleCertificates.length,
        total: resumeState.data.certificates.length
      });
    }

    function renderResume() {
      renderStatus();
      if (resumeState.status !== "ready") {
        return;
      }
      renderExperience();
      renderEducation();
      renderFilters();
      renderCertificates();
    }

    async function loadResumeData() {
      resumeState.status = "loading";
      renderStatus();

      try {
        const response = await fetch(DATA_URL);
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        resumeState.data = await response.json();
        resumeState.status = "ready";
      } catch (loadError) {
        console.error("Özgeçmiş verisi yüklenemedi:", loadError);
        resumeState.status = "error";
      }

      renderResume();
    }

    searchInput.addEventListener("input", function () {
      resumeState.searchQuery = searchInput.value;
      renderCertificates();
    });

    filterList.addEventListener("click", function (event) {
      const clickedButton = event.target.closest("button[data-issuer-id]");
      if (!clickedButton) {
        return;
      }
      resumeState.activeIssuerId = clickedButton.dataset.issuerId;
      renderFilters();
      renderCertificates();
      const activeButton = filterList.querySelector(".filter-button.is-active");
      if (activeButton) {
        activeButton.focus();
      }
    });

    retryButton.addEventListener("click", loadResumeData);
    languageChangeHandlers.push(renderResume);

    loadResumeData();
  }

  /* ---------- İletişim formu ---------- */

  function initContactForm(root) {
    const contactForm = root.querySelector("#contact-form");
    if (!contactForm || contactForm.dataset.initialized === "true") {
      return;
    }
    contactForm.dataset.initialized = "true";

    const nameInput = root.querySelector("#contact-name");
    const emailInput = root.querySelector("#contact-email");
    const messageInput = root.querySelector("#contact-message");
    const messageCounter = root.querySelector("#contact-message-counter");
    const successBox = root.querySelector("#form-success");
    const successTitle = root.querySelector("#form-success-title");
    const successBody = root.querySelector("#form-success-body");
    const submitButton = contactForm.querySelector("button[type='submit']");
    const honeypotInput = contactForm.querySelector("input[name='botcheck']");
    const sendErrorBox = root.querySelector("#form-send-error");
    const sendErrorText = root.querySelector("#form-send-error-text");
    const sendErrorLink = root.querySelector("#form-send-error-link");

    const MESSAGE_MAX_LENGTH = Number(messageInput.getAttribute("maxlength")) || 1000;
    let lastSubmission = null;
    let failedSubmission = null;
    let isSending = false;

    /** Her alan için: hata yoksa null, varsa çeviri anahtarı döndüren kurallar. */
    const fields = [
      {
        input: nameInput,
        errorElement: root.querySelector("#contact-name-error"),
        validate: function (value) {
          if (!value) {
            return "form.error.nameRequired";
          }
          return value.length < 2 ? "form.error.nameShort" : null;
        }
      },
      {
        input: emailInput,
        errorElement: root.querySelector("#contact-email-error"),
        validate: function (value) {
          if (!value) {
            return "form.error.emailRequired";
          }
          return EMAIL_PATTERN.test(value) ? null : "form.error.emailInvalid";
        }
      },
      {
        input: messageInput,
        errorElement: root.querySelector("#contact-message-error"),
        validate: function (value) {
          if (!value) {
            return "form.error.messageRequired";
          }
          return value.length < 10 ? "form.error.messageShort" : null;
        }
      }
    ];

    function showFieldError(field, errorKey) {
      field.errorKey = errorKey;
      field.errorElement.textContent = errorKey ? translate(errorKey) : "";
      if (errorKey) {
        field.input.setAttribute("aria-invalid", "true");
      } else {
        field.input.removeAttribute("aria-invalid");
      }
    }

    function validateField(field) {
      const errorKey = field.validate(field.input.value.trim());
      showFieldError(field, errorKey);
      return !errorKey;
    }

    function updateMessageCounter() {
      messageCounter.textContent = translate("form.counter", {
        count: messageInput.value.length,
        max: MESSAGE_MAX_LENGTH
      });
    }

    function saveDraft() {
      const draft = {
        name: nameInput.value,
        email: emailInput.value,
        message: messageInput.value
      };
      const isEmpty = !draft.name && !draft.email && !draft.message;
      if (isEmpty) {
        removeStorage(STORAGE_KEYS.contactDraft);
      } else {
        writeStorage(STORAGE_KEYS.contactDraft, JSON.stringify(draft));
      }
    }

    function restoreDraft() {
      const savedDraft = readStorage(STORAGE_KEYS.contactDraft);
      if (!savedDraft) {
        return;
      }
      try {
        const draft = JSON.parse(savedDraft);
        nameInput.value = typeof draft.name === "string" ? draft.name : "";
        emailInput.value = typeof draft.email === "string" ? draft.email : "";
        messageInput.value = typeof draft.message === "string" ? draft.message : "";
      } catch (parseError) {
        removeStorage(STORAGE_KEYS.contactDraft);
      }
    }

    /** Gönderilemeyen mesaj için e-posta uygulamasında açılacak bağlantı. */
    function buildMailtoHref(submission) {
      const mailSubject = translate("form.mailSubject", { name: submission.name });
      const mailBody = submission.message + "\n\n" + submission.name + "\n" + submission.email;
      return (
        "mailto:" +
        CONTACT_EMAIL +
        "?subject=" +
        encodeURIComponent(mailSubject) +
        "&body=" +
        encodeURIComponent(mailBody)
      );
    }

    /** Gönderim sürerken bilgi, tamamlanınca teşekkür mesajını gösterir. */
    function renderSuccess() {
      if (!lastSubmission && !isSending) {
        successBox.hidden = true;
        return;
      }
      const messageKey = isSending ? "form.pending" : "form.success";
      const visitorName = isSending ? nameInput.value.trim() : lastSubmission.name;
      successTitle.textContent = translate(messageKey + ".title", { name: visitorName });
      successBody.textContent = translate(messageKey + ".body");
      successBox.hidden = false;
    }

    function renderSendError() {
      if (!failedSubmission) {
        sendErrorBox.hidden = true;
        return;
      }
      sendErrorText.textContent = translate("form.sendError");
      sendErrorLink.textContent = translate("form.success.link");
      sendErrorLink.href = buildMailtoHref(failedSubmission);
      sendErrorBox.hidden = false;
    }

    function clearSendError() {
      if (failedSubmission) {
        failedSubmission = null;
        renderSendError();
      }
    }

    /** Gönderim sürerken düğme kilitlenir; çift gönderim engellenir. */
    function setSending(sending) {
      isSending = sending;
      submitButton.disabled = sending;
      submitButton.textContent = translate(sending ? "form.sending" : "form.submit");
      if (sending) {
        contactForm.setAttribute("aria-busy", "true");
      } else {
        contactForm.removeAttribute("aria-busy");
      }
    }

    /** Mesajı FormSubmit ile e-postaya iletir; başarılıysa true döner. */
    async function sendMessage(submission) {
      try {
        const SEND_TIMEOUT_MS = 60000; // servis yavaş olabilir; süre dolunca hata kutusu çıkar
        // Form biçimli gövde CORS ön isteği gerektirmez; bekleme süresi kısalır.
        const response = await fetch(FORM_ENDPOINT, {
          method: "POST",
          keepalive: true, // ziyaretçi sayfadan ayrılsa da gönderim sürer
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
          body: new URLSearchParams({
            name: submission.name,
            email: submission.email,
            message: submission.message,
            _subject: translate("form.mailSubject", { name: submission.name })
          })
        });
        if (!response.ok) {
          return false;
        }
        const result = await response.json();
        return String(result.success) === "true"; // FormSubmit değeri metin olarak da döndürebilir
      } catch (sendError) {
        return false;
      }
    }

    function completeSubmission(submission) {
      lastSubmission = submission;
      contactForm.reset();
      removeStorage(STORAGE_KEYS.contactDraft);
      updateMessageCounter();
      renderSuccess();
      successBox.focus();
    }

    // Doğrulama JavaScript ile yapılır; tarayıcının kendi balonları kapatılır.
    contactForm.setAttribute("novalidate", "");

    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (isSending) {
        return;
      }
      clearSendError();

      const invalidFields = fields.filter(function (field) {
        return !validateField(field);
      });

      if (invalidFields.length > 0) {
        lastSubmission = null;
        renderSuccess();
        invalidFields[0].input.focus();
        return;
      }

      const submission = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim()
      };

      // Gizli kutu işaretliyse gönderen bottur: gönderilmeden başarılı gibi davranılır.
      if (honeypotInput && honeypotInput.checked) {
        completeSubmission(submission);
        return;
      }

      // Servis yavaş olabilir: ziyaretçi beklemesin diye bilgi hemen gösterilir.
      lastSubmission = null;
      setSending(true);
      renderSuccess();
      successBox.scrollIntoView({ block: "nearest" });
      const sent = await sendMessage(submission);
      setSending(false);
      renderSuccess();

      if (sent) {
        completeSubmission(submission);
      } else {
        // Gönderilemezse form ve taslak korunur; e-posta bağlantısı sunulur.
        failedSubmission = submission;
        renderSendError();
      }
    });

    contactForm.addEventListener("input", function (event) {
      clearSendError();
      saveDraft();
      updateMessageCounter();

      // Hata gösterilen alan düzeltilirken mesaj anında güncellenir.
      const changedField = fields.find(function (field) {
        return field.input === event.target;
      });
      if (changedField && changedField.errorKey) {
        validateField(changedField);
      }
    });

    languageChangeHandlers.push(function () {
      fields.forEach(function (field) {
        if (field.errorKey) {
          showFieldError(field, field.errorKey);
        }
      });
      updateMessageCounter();
      renderSuccess();
      renderSendError();
      if (isSending) {
        setSending(true);
      }
    });

    restoreDraft();
    updateMessageCounter();
  }

  /* ---------- Başlangıç ---------- */

  /** Kök öğedeki (belge ya da içe aktarılmış pencere) içerik modüllerini başlatır. */
  function initContent(root) {
    const scope = root || document;
    initPortrait(scope);
    initInteractiveSignal(scope);
    initResumePage(scope);
    initContactForm(scope);
  }

  window.PortfolioApp = {
    initContent: initContent,
    applyTranslations: applyTranslations,
    translate: translate,
    onLanguageChange: onLanguageChange
  };

  applyTranslations(document);
  initLanguageToggle();
  initThemeToggle();
  initStartMenu();
  initTrayClock();
  initContent(document);
  if (window.WindowManager && typeof window.WindowManager.start === "function") {
    window.WindowManager.start();
  }
})();
