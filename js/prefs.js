/*
 * Sayfa çizilmeden önce çalışır: kayıtlı tema ve dil tercihini <html> öğesine uygular.
 * Böylece sayfa açılırken yanlış temanın bir an görünmesi engellenir.
 */
(function () {
  "use strict";

  var rootElement = document.documentElement;
  var savedTheme = null;
  var savedLanguage = null;

  try {
    savedTheme = window.localStorage.getItem("eis-theme");
    savedLanguage = window.localStorage.getItem("eis-lang");
  } catch (storageError) {
    // localStorage kapalıysa varsayılan tercihlerle devam edilir.
  }

  if (savedTheme !== "light" && savedTheme !== "dark") {
    var prefersLight =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    savedTheme = prefersLight ? "light" : "dark";
  }

  rootElement.classList.add("js", "theme-" + savedTheme);

  if (savedLanguage === "en") {
    rootElement.lang = "en";
  }
})();
