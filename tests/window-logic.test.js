"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const logic = require("../js/window-logic.js");

const entry = (id, extra) =>
  Object.assign({ id, x: 100, y: 50, minimized: false, maximized: false }, extra);
const ids = (list) => list.map((item) => item.id);

test("pageFromPath", () => {
  assert.equal(logic.pageFromPath("/portfolyo/"), "index.html");
  assert.equal(logic.pageFromPath("/portfolyo/ozgecmis.html"), "ozgecmis.html");
  assert.equal(logic.pageFromPath("/iletisim.html"), "iletisim.html");
  assert.equal(logic.pageFromPath("/x/bilinmeyen.html"), "index.html");
  assert.equal(logic.pageFromPath(""), "index.html");
});

test("layoutMode sınırları", () => {
  assert.equal(logic.layoutMode(639), "phone");
  assert.equal(logic.layoutMode(640), "tablet");
  assert.equal(logic.layoutMode(1023), "tablet");
  assert.equal(logic.layoutMode(1024), "desktop");
});

test("cascadePosition", () => {
  assert.deepEqual(logic.cascadePosition(0), { x: 120, y: 24 });
  assert.deepEqual(logic.cascadePosition(9), { x: 148, y: 52 });
});

test("clampPosition", () => {
  const size = { width: 400, height: 300 };
  const viewport = { width: 1280, height: 800 };
  assert.deepEqual(logic.clampPosition({ x: 5000, y: 5000 }, size, viewport, 30), { x: 1200, y: 746 });
  assert.deepEqual(logic.clampPosition({ x: -900, y: -50 }, size, viewport, 30), { x: -320, y: 0 });
  assert.deepEqual(logic.clampPosition({ x: 10, y: 20 }, size, viewport, 30), { x: 10, y: 20 });
});

test("WINDOW_DEFINITIONS ve PAGE_PRIMARY_WINDOW", () => {
  const defs = logic.WINDOW_DEFINITIONS;
  assert.deepEqual(Object.keys(defs).sort(), [
    "about", "contact", "project-kids", "project-nominal", "project-pharmamind",
    "project-recipe", "projects", "resume"
  ]);
  assert.equal(defs.resume.page, "ozgecmis.html");
  assert.equal(defs.contact.page, "iletisim.html");
  assert.equal(defs.about.page, "index.html");
  for (const def of Object.values(defs)) {
    assert.equal(typeof def.titleKey, "string");
    assert.equal(typeof def.icon, "string");
    assert.ok(def.normalSize.width > 0 && def.normalSize.height > 0);
  }
  assert.deepEqual(logic.PAGE_PRIMARY_WINDOW, {
    "index.html": "about", "ozgecmis.html": "resume", "iletisim.html": "contact"
  });
});

test("parseSavedState geçersiz girdiler", () => {
  assert.equal(logic.parseSavedState(null), null);
  assert.equal(logic.parseSavedState(""), null);
  assert.equal(logic.parseSavedState("{bozuk"), null);
  assert.equal(logic.parseSavedState('{"version":2,"windows":[]}'), null);
  assert.equal(logic.parseSavedState('{"version":1}'), null);
  assert.equal(logic.parseSavedState("null"), null);
  const bad = (w) => logic.parseSavedState(JSON.stringify({ version: 1, windows: w }));
  assert.equal(bad([entry("oyun")]), null);
  assert.equal(bad([entry("about", { x: "10" })]), null);
  assert.equal(bad([entry("about", { y: null })]), null);
  assert.equal(bad([entry("about", { minimized: "evet" })]), null);
  assert.equal(bad([entry("about"), entry("about")]), null);
  assert.equal(bad(["about"]), null);
  // JSON'da sonsuz sayı yazılamaz; 1e999 Infinity olarak ayrışır
  assert.equal(
    logic.parseSavedState('{"version":1,"windows":[{"id":"about","x":1e999,"y":0,"minimized":false,"maximized":false}]}'),
    null
  );
});

test("parseSavedState geçerli girdi ve gidiş-dönüş", () => {
  const windows = [entry("resume", { minimized: true }), entry("about", { x: -20, maximized: true })];
  assert.deepEqual(logic.parseSavedState(logic.serializeState(windows)), { windows });
  assert.deepEqual(logic.parseSavedState('{"version":1,"windows":[]}'), { windows: [] });
  assert.equal(JSON.parse(logic.serializeState(windows)).version, 1);
});

test("resolveStartupWindows: kayıtsız masaüstü", () => {
  for (const mode of ["desktop", "tablet", "phone"]) {
    assert.deepEqual(
      logic.resolveStartupWindows({ page: "index.html", mode, saved: null }),
      [{ id: "about", minimized: false, maximized: false, position: null }]
    );
  }
  const resume = logic.resolveStartupWindows({ page: "ozgecmis.html", mode: "desktop", saved: null });
  assert.ok(resume.every((w) => w.minimized === false && w.position === null));
  assert.deepEqual(
    ids(logic.resolveStartupWindows({ page: "ozgecmis.html", mode: "desktop", saved: null })),
    ["resume"]
  );
  assert.deepEqual(
    ids(logic.resolveStartupWindows({ page: "iletisim.html", mode: "tablet", saved: null })),
    ["contact"]
  );
});

test("resolveStartupWindows: kayıtlı durum masaüstünde", () => {
  const saved = { windows: [entry("contact", { x: 300 }), entry("resume", { minimized: true })] };
  const result = logic.resolveStartupWindows({ page: "ozgecmis.html", mode: "desktop", saved });
  assert.deepEqual(ids(result), ["contact", "resume"]);
  assert.equal(result[0].position.x, 300);
  assert.equal(result[1].minimized, false);

  // Kayıtlı ana pencere önceki boyut ve konumunu korur
  const onContact = logic.resolveStartupWindows({
    page: "iletisim.html", mode: "desktop",
    saved: { windows: [entry("contact", { maximized: true }), entry("projects")] }
  });
  assert.deepEqual(ids(onContact), ["projects", "contact"]);
  assert.equal(onContact[1].maximized, true);
  assert.deepEqual(onContact[1].position, { x: 100, y: 50 });

  // index.html kayıt olsa bile yalnızca Hakkımda ile açılır; pencere kayıtlı konumunu korur
  const onIndex = logic.resolveStartupWindows({
    page: "index.html", mode: "desktop",
    saved: { windows: [entry("about", { minimized: true }), entry("projects"), entry("contact")] }
  });
  assert.deepEqual(onIndex, [{ id: "about", minimized: false, maximized: false, position: { x: 100, y: 50 } }]);
});

test("resolveStartupWindows: telefon", () => {
  const onIndex = logic.resolveStartupWindows({
    page: "index.html", mode: "phone", saved: { windows: [entry("resume")] }
  });
  assert.deepEqual(ids(onIndex), ["about"]);

  const onContact = logic.resolveStartupWindows({
    page: "iletisim.html", mode: "phone", saved: { windows: [entry("about")] }
  });
  assert.deepEqual(ids(onContact), ["about", "contact"]);
  assert.equal(onContact[0].minimized, true);
  assert.equal(onContact[1].minimized, false);

  assert.deepEqual(
    ids(logic.resolveStartupWindows({ page: "ozgecmis.html", mode: "phone", saved: null })),
    ["resume"]
  );
});

test("resolveStartupWindows: pencere iki kez çıkmaz", () => {
  const saved = { windows: [entry("about"), entry("resume")] };
  for (const mode of ["desktop", "tablet", "phone"]) {
    const result = ids(logic.resolveStartupWindows({ page: "ozgecmis.html", mode, saved }));
    assert.equal(new Set(result).size, result.length);
  }
});
