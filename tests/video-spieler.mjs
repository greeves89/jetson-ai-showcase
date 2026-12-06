// node tests/video-spieler.mjs [seite-id]   (mit LOKAL_STATIC=1 LABOR_URL=<Labor> gegen die Arbeitskopie)
// Prueft den Videospieler: Tipp aufs Bild startet und pausiert, grosser Play-Knopf, Poster gesetzt, Start bei 0:00,
// Knopf "Groß ansehen", Untertitelzeile mit gutem Kontrast, Großansicht (Seitenleiste weg, Escape zurueck).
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
  pruefe(tag + " Play-Knopf mittig sichtbar", await t.page.locator(".video-block .spieler-tipp.steht .spieler-play").first().isVisible());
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
  pruefe(tag + " Knopf Groß ansehen sichtbar", await t.page.locator(".video-block .gross-schalter").isVisible());
  const kont = await t.page.locator(".video-block .untertitel").first().evaluate((el) => { const s = getComputedStyle(el); return s.color + " auf " + s.backgroundColor; });
  pruefe(tag + " Untertitelzeile weiss auf dunkel", /rgb\(255, 255, 255\) auf rgb\((17|0), (17|0), (17|0)\)/.test(kont), kont);
  if (breite >= 1100) {
    await t.page.locator(".video-block .gross-ansicht").click();
    await t.page.waitForTimeout(600);
    const g = await t.page.evaluate(() => ({ seite: getComputedStyle(document.querySelector(".seite")).display, b: document.querySelector(".video-block .spieler").getBoundingClientRect().width, w: innerWidth }));
    pruefe(tag + " Großansicht blendet Seitenleiste aus", g.seite === "none", JSON.stringify(g));
    await t.page.screenshot({ path: `tests/ausgabe/video-${tag}-gross.png` });
    await t.page.keyboard.press("Escape");
    await t.page.waitForTimeout(300);
    pruefe(tag + " Escape stellt zurueck", await t.page.evaluate(() => getComputedStyle(document.querySelector(".seite")).display !== "none"));
  }
  if (t.fehler.length) { console.log("Konsole:", t.fehler.slice(0, 5)); }
  await t.schliessen();
}
await lauf(390, 844, "handy");
await lauf(1280, 720, "beamer");
process.exit(ok ? 0 : 1);
