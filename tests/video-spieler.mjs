// node tests/video-spieler.mjs [seite-id]   (mit LOKAL_STATIC=1 LABOR_URL=<Labor> gegen die Arbeitskopie)
// Prueft den Videospieler: eigene Bedienleiste statt nativer Steuerung (Namen, 44 px, Tastatur), Bild exakt 16:9 ohne schwarzen Rand, Tipp aufs Bild startet und pausiert, Poster gesetzt, Start bei 0:00,
// Knopf "Vollbild" (Container mit Bild, Untertitelzeile und Schliessen-Knopf), Untertitelzeile mit gutem Kontrast, "Breiter" (Seitenleiste weg, Untertitelzeile
// bleibt im Fenster, Escape zurueck), "Text zum Video" (Zeitmarken springen), freundliche Meldung mit "Neu laden", wenn der Videokatalog ausfaellt.
// Screenshots nach tests/ausgabe/video-*.png.
import { starte, oeffneSeite } from "./browser.mjs";
import { mkdirSync } from "node:fs";
mkdirSync("tests/ausgabe", { recursive: true });
const id = process.argv[2] || "referat";
let ok = true;
const pruefe = (name, bed, info = "") => { console.log((bed ? "ok    " : "FEHLT ") + name + (info ? "  " + info : "")); if (!bed) ok = false; };

async function lauf(breite, hoehe, tag) {
  const t = await starte({ breite, hoehe, kamera: false, dunkel: false });
  await oeffneSeite(t.page, id);
  const blk = t.page.locator(".video-block").first();
  await blk.waitFor({ timeout: 15000 });
  await blk.scrollIntoViewIfNeeded();
  await t.page.waitForTimeout(800);
  const v = t.page.locator(".video-block video").first();
  const info = await v.evaluate((el) => ({ poster: el.getAttribute("poster"), quelle: el.querySelector("source").src, paused: el.paused, t: el.currentTime }));
  pruefe(tag + " Poster gesetzt", !!info.poster, info.poster);
  pruefe(tag + " Quelle ohne #t=", !/#t=/.test(info.quelle));
  pruefe(tag + " Play-Knopf in der Leiste sichtbar, keine native Steuerung", (await t.page.locator(".video-block .sp-play").first().isVisible()) && !(await v.evaluate((el) => el.controls)));
  const geo = await t.page.evaluate(() => { const sp = document.querySelector(".video-block .spieler").getBoundingClientRect(), vd = document.querySelector(".video-block video").getBoundingClientRect(); const k = [...document.querySelectorAll(".video-block .spieler-leiste .sp-knopf")].filter((b) => b.getClientRects().length); return { verh: sp.width / sp.height, vh: vd.height, sh: sp.height, namen: k.every((b) => (b.getAttribute("aria-label") || b.textContent || "").trim().length > 2), klein: k.filter((b) => b.getBoundingClientRect().width < 43.5 || b.getBoundingClientRect().height < 43.5).length, n: k.length, rand: document.documentElement.scrollWidth <= innerWidth }; });
  pruefe(tag + " Bild genau 16:9, Video füllt es ohne schwarzen Rand", Math.abs(geo.verh - 16 / 9) < 0.02 && Math.abs(geo.vh - geo.sh) < 1, JSON.stringify(geo));
  pruefe(tag + " Leistenknöpfe haben Namen und sind mindestens 44 px", geo.namen && geo.klein === 0 && geo.n >= 4, `${geo.n} Knöpfe, ${geo.klein} zu klein`);
  await t.page.screenshot({ path: `tests/ausgabe/video-${tag}-vorher.png` });
  const box = await t.page.locator(".video-block .spieler").first().boundingBox();
  await t.page.mouse.click(box.x + box.width / 2, box.y + box.height / 3);       // Tipp in die Mitte des Bildes
  await t.page.waitForTimeout(1500);
  const lauft = await v.evaluate((el) => ({ paused: el.paused, t: el.currentTime }));
  pruefe(tag + " Tipp aufs Bild startet", !lauft.paused, JSON.stringify(lauft));
  pruefe(tag + " Start bei 0:00", lauft.t < 2.5, "t=" + lauft.t.toFixed(2));
  await t.page.screenshot({ path: `tests/ausgabe/video-${tag}-spielt.png` });
  await t.page.mouse.click(box.x + box.width / 2, box.y + box.height / 3);
  await t.page.waitForTimeout(300);
  pruefe(tag + " zweiter Tipp pausiert", await v.evaluate((el) => el.paused));
  // Tastatur: Leertaste und Pfeile auf der Zeitleiste, Enter auf dem Abspielknopf
  await t.page.locator(".video-block .sp-pos").focus();
  await v.evaluate((el) => { el.pause(); el.currentTime = 20; });
  await t.page.keyboard.press("Space"); await t.page.waitForTimeout(250);
  pruefe(tag + " Leertaste auf der Zeitleiste startet", await v.evaluate((el) => !el.paused));
  await t.page.keyboard.press("Space"); await t.page.waitForTimeout(250);
  const k0 = await v.evaluate((el) => el.currentTime);
  await t.page.keyboard.press("ArrowRight"); await t.page.waitForTimeout(250);
  const k1 = await v.evaluate((el) => el.currentTime);
  pruefe(tag + " Pfeil rechts auf der Zeitleiste: +5 s", Math.abs(k1 - k0 - 5) < 0.6, `${k0.toFixed(1)} -> ${k1.toFixed(1)}`);
  await t.page.locator(".video-block .sp-play").focus();
  await t.page.keyboard.press("Enter"); await t.page.waitForTimeout(250);
  pruefe(tag + " Enter auf dem Abspielknopf startet, Name wechselt auf Pause", (await v.evaluate((el) => !el.paused)) && (await t.page.locator(".video-block .sp-play").getAttribute("aria-label")) === "Pause");
  await v.evaluate((el) => el.pause());
  pruefe(tag + " Zeitleiste trägt Text für Screenreader", /von/.test((await t.page.locator(".video-block .sp-pos").getAttribute("aria-valuetext")) || ""));
  await t.page.locator(".video-block .ut-schalter").focus(); await t.page.keyboard.press("Enter");
  pruefe(tag + " Untertitel-Knopf schaltet (aria-pressed)", (await t.page.locator(".video-block .ut-schalter").getAttribute("aria-pressed")) === "false");
  await t.page.keyboard.press("Enter");
  pruefe(tag + " Knopf Vollbild sichtbar", (await t.page.locator(".video-block .gross-schalter").textContent()).trim() === "Vollbild");
  // Text zum Video
  await t.page.locator(".video-block .transkript > summary").click();
  await t.page.waitForSelector(".video-block .transkript-liste button", { timeout: 8000 });
  const nz = await t.page.locator(".video-block .transkript-liste button").count();
  pruefe(tag + " Text zum Video: Zeilen aus der VTT-Datei", nz > 5, nz + " Zeilen");
  await t.page.locator(".video-block .transkript-liste button").nth(4).click();
  await t.page.waitForTimeout(600);
  const sprung = await v.evaluate((el) => el.currentTime), soll = await t.page.locator(".video-block .transkript-liste button").nth(4).getAttribute("data-t");
  pruefe(tag + " Zeitmarke springt im Video", Math.abs(sprung - Number(soll)) < 2, sprung.toFixed(1) + " s, Marke " + soll);
  await t.page.screenshot({ path: `tests/ausgabe/video-${tag}-transkript.png` });
  await v.evaluate((el) => el.pause());
  // Vollbild: Bild und Untertitelzeile zusammen, Schliessen-Knopf sichtbar, Zeile direkt unter dem Bild
  await t.page.locator(".video-block .gross-schalter").click();
  await t.page.waitForTimeout(700);
  const vb = await t.page.evaluate(() => { const f = document.fullscreenElement; if (!f) return null; const sp = f.querySelector(".spieler").getBoundingClientRect(), u = f.querySelector(".untertitel").getBoundingClientRect(), z = f.querySelector(".vollbild-zu").getBoundingClientRect(), le = f.querySelector(".spieler-leiste").getBoundingClientRect(); return { lBottom: le.bottom, klasse: f.className, spBottom: sp.bottom, uTop: u.top, uBottom: u.bottom, uHidden: f.querySelector(".untertitel").hidden, zSichtbar: z.width > 40 && z.top >= 0 && z.right <= innerWidth, h: innerHeight, spTop: sp.top, w: sp.width, iw: innerWidth }; });
  pruefe(tag + " Vollbild: eigener Container", !!vb && /spieler-spalte/.test(vb.klasse), JSON.stringify(vb));
  if (vb) {
    pruefe(tag + " Vollbild: Untertitelzeile direkt unter dem Bild", Math.abs(vb.uTop - vb.spBottom) < 2 && vb.uBottom <= vb.h, `Bild bis ${vb.spBottom}, Zeile ${vb.uTop} bis ${vb.uBottom} von ${vb.h}`);
    pruefe(tag + " Vollbild: Gruppe mittig, Schließen sichtbar", vb.zSichtbar && vb.spTop > 0 && (vb.h - vb.lBottom) > 0 && Math.abs(vb.spTop - (vb.h - vb.lBottom)) < 4);
    await t.page.screenshot({ path: `tests/ausgabe/video-${tag}-vollbild.png` });
    // Beamer: Untertitel im Vollbild gross genug (mind. 3,2 % der Hoehe), Fokus im Vollbild, Leertaste und Pfeile wirken
    const ut = await t.page.evaluate(() => { const u = document.fullscreenElement.querySelector(".untertitel"); u.hidden = false; if (!u.textContent) u.textContent = "Beispielzeile des Untertitels"; return { px: parseFloat(getComputedStyle(u).fontSize), h: innerHeight }; });
    pruefe(tag + " Vollbild: Untertitel mind. 3,2 % der Höhe (Beamer)", (hoehe < 600 || breite < 600) ? ut.px >= 17.9 : ut.px / ut.h >= 0.032, ut.px.toFixed(1) + " px von " + ut.h);
    const fok = await t.page.evaluate(() => { const a = document.activeElement; return a === document.fullscreenElement || document.fullscreenElement.contains(a); });
    pruefe(tag + " Vollbild: Fokus liegt im Vollbild, nicht auf BODY", fok);
    await v.evaluate((el) => { el.pause(); el.currentTime = 10; });
    await t.page.keyboard.press("Space"); await t.page.waitForTimeout(250);
    pruefe(tag + " Vollbild: Leertaste startet", await v.evaluate((el) => !el.paused));
    await t.page.keyboard.press("Space"); await t.page.waitForTimeout(250);
    pruefe(tag + " Vollbild: Leertaste pausiert", await v.evaluate((el) => el.paused));
    const t0 = await v.evaluate((el) => el.currentTime);
    await t.page.keyboard.press("ArrowRight"); await t.page.waitForTimeout(250);
    const t1 = await v.evaluate((el) => el.currentTime);
    await t.page.keyboard.press("ArrowLeft"); await t.page.waitForTimeout(250);
    const t2 = await v.evaluate((el) => el.currentTime);
    pruefe(tag + " Vollbild: Pfeil rechts +5 s, links -5 s", Math.abs(t1 - t0 - 5) < 0.6 && Math.abs(t1 - t2 - 5) < 0.6, `${t0.toFixed(1)} -> ${t1.toFixed(1)} -> ${t2.toFixed(1)}`);
    await t.page.locator(".vollbild-zu").click();
    await t.page.waitForTimeout(500);
    pruefe(tag + " Schließen beendet das Vollbild", await t.page.evaluate(() => !document.fullscreenElement));
    pruefe(tag + " Schließen: Fokus zurück auf Vollbild-Knopf", await t.page.evaluate(() => document.activeElement && document.activeElement.classList.contains("gross-schalter")));
  }
  const kont = await t.page.locator(".video-block .untertitel").first().evaluate((el) => { const s = getComputedStyle(el); return s.color + " auf " + s.backgroundColor; });
  pruefe(tag + " Untertitelzeile weiss auf dunkel", /rgb\(255, 255, 255\) auf rgb\((17|0), (17|0), (17|0)\)/.test(kont), kont);
  if (breite >= 1100) {
    pruefe(tag + " Knöpfe heißen Vollbild und Breiter", (await t.page.locator(".video-block .gross-ansicht").textContent()).trim() === "Breiter");
    await t.page.locator(".video-block .gross-ansicht").click();
    await t.page.waitForTimeout(600);
    await t.page.evaluate(() => { const u = document.querySelector(".video-block .untertitel"); if (u && u.hidden) { u.hidden = false; u.textContent = "Beispielzeile des Untertitels, lang genug für zwei Zeilen am Beamer, damit die Höhe stimmt."; } });
    const sicht = await t.page.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return { sp: r(".video-block .spieler").width, uB: r(".video-block .untertitel").bottom, kB: r(".video-block .spieler-leiste").bottom, h: innerHeight, top: r(".video-block .spieler").top }; });
    pruefe(tag + " Breiter: Untertitelzeile und Knöpfe im Fenster", sicht.uB <= sicht.h && sicht.kB <= sicht.h + 1 && sicht.top >= 55, JSON.stringify(sicht));
    const g = await t.page.evaluate(() => ({ seite: getComputedStyle(document.querySelector(".seite")).display, b: document.querySelector(".video-block .spieler").getBoundingClientRect().width, w: innerWidth }));
    pruefe(tag + " Breiter blendet Seitenleiste aus", g.seite === "none", JSON.stringify(g));
    await t.page.screenshot({ path: `tests/ausgabe/video-${tag}-breiter.png` });
    await t.page.keyboard.press("Escape");
    await t.page.waitForTimeout(300);
    pruefe(tag + " Escape stellt zurück", await t.page.evaluate(() => getComputedStyle(document.querySelector(".seite")).display !== "none"));
  }
  if (t.fehler.length) { console.log("Konsole:", t.fehler.slice(0, 5)); }
  await t.schliessen();
}
// Seite mit Labor: Labor steht vor dem Video, das Video ist eine schmale Vorschau, ein Klick oeffnet den Spieler an Ort und Stelle und startet ihn
async function kompakt() {
  for (const [b, hh, tag] of [[1366, 768, "laptop"], [390, 844, "handy"]]) {
    const t = await starte({ breite: b, hoehe: hh, kamera: false, dunkel: false });
    await oeffneSeite(t.page, "ml");
    await t.page.waitForSelector(".video-block .video-vorschau", { timeout: 15000 });
    const g = await t.page.evaluate(() => { const lab = document.getElementById("ausprobieren"), vb = document.querySelector(".video-block"), st = [...lab.querySelectorAll("button,input,textarea,select")].find((e) => e.getClientRects().length); return { laborOben: lab.getBoundingClientRect().top < vb.getBoundingClientRect().top, y: st.getBoundingClientRect().top + scrollY, vh: vb.getBoundingClientRect().height, h1: parseFloat(getComputedStyle(document.querySelector("#inhalt h1")).fontSize), nativ: !!document.querySelector(".video-block video") }; });
    pruefe(tag + " Labor vor dem Video, Video nur als Vorschau", g.laborOben && !g.nativ && g.vh < 200, JSON.stringify(g));
    pruefe(tag + " erstes Bedienelement des Labors im ersten Bildschirm", g.y < hh, g.y + " von " + hh);
    if (b > 600) pruefe(tag + " Überschrift höchstens 40 px", g.h1 <= 40.5, g.h1 + " px");
    await t.page.locator(".video-block .video-vorschau").click();
    await t.page.waitForSelector(".video-block video", { timeout: 8000 });
    await t.page.waitForTimeout(1200);
    const o = await t.page.evaluate(() => { const v = document.querySelector(".video-block video"); return { spielt: !v.paused, fokus: document.activeElement && document.activeElement.classList.contains("sp-play") }; });
    pruefe(tag + " Klick auf die Vorschau öffnet den Spieler und startet ihn", o.spielt, JSON.stringify(o));
    pruefe(tag + " Fokus liegt danach auf dem Abspielknopf", o.fokus);
    await t.schliessen();
  }
}
async function ausfall() {
  const t = await starte({ breite: 1280, hoehe: 720, kamera: false, dunkel: false });
  await oeffneSeite(t.page, id);
  await t.page.waitForSelector(".video-block .video-fehler", { timeout: 20000 });
  pruefe("Katalog fällt aus: freundliche Meldung statt Dauerladen", /lässt sich gerade nicht laden/.test(await t.page.textContent(".video-block")) && !/wird geladen/.test(await t.page.textContent(".video-block .platz b")));
  pruefe("Neu-laden-Knopf vorhanden", (await t.page.locator(".video-block .video-fehler button").textContent()).trim() === "Neu laden");
  await t.page.locator(".video-block .video-fehler").scrollIntoViewIfNeeded(); await t.page.waitForTimeout(500);
  await t.page.screenshot({ path: "tests/ausgabe/video-ausfall.png" });
  await t.schliessen();
}
if (process.env.AUSFALL) { await ausfall(); process.exit(ok ? 0 : 1); }
await lauf(390, 844, "handy");
await lauf(1280, 720, "beamer");
await kompakt();
process.exit(ok ? 0 : 1);
