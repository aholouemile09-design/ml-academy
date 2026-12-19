// Vérifie la lecture des flux : contenu hostile, éléments mal formés, dates.
import assert from "node:assert/strict";
import { actualitesDuJour, lireFlux, SOURCES } from "../lib/actualites.js";
import { REPERES, reperesDuJour } from "../lib/reperes.js";
import { existsSync } from "node:fs";

const M = Date.parse("2026-12-19T12:00:00Z");
const item = (titre, lien, date = "Fri, 18 Dec 2026 08:00:00 GMT") =>
  `<item><title>${titre}</title><link>${lien}</link><pubDate>${date}</pubDate></item>`;
const un = (...a) => lireFlux(`<rss>${item(...a)}</rss>`, M)[0];

assert.equal(un("<![CDATA[L&#8217;IA &amp; le web]]>", "https://a.fr/x").titre, "L’IA & le web");
assert.equal(un("&lt;img src=x onerror=alert(1)&gt;Titre", "https://a.fr/x").titre, "Titre");
assert.equal(un("&amp;lt;script&amp;gt;a&amp;lt;/script&amp;gt;", "https://a.fr/x").titre, "a");
assert.equal(un("Un titre — une suite", "https://a.fr/x").titre, "Un titre, une suite");
for (const lien of ["javascript:alert(1)", "http://a.fr/x", "data:text/html,x", "https://moi:mdp@a.fr/", "", "pas une url"])
  assert.equal(un("T", lien), undefined, `lien accepté à tort : ${lien}`);
assert.equal(un("T", "https://a.fr", "n'importe quoi"), undefined);
assert.equal(un("T", "https://a.fr", "Fri, 18 Dec 2020 08:00:00 GMT"), undefined, "trop ancien");
assert.equal(un("T", "https://a.fr", "Fri, 18 Dec 2030 08:00:00 GMT"), undefined, "dans le futur");
assert.equal(un("", "https://a.fr"), undefined);
assert.equal(un("x".repeat(500), "https://a.fr").titre.length, 140);
assert.equal(un("&#1114112;&#55296;ok", "https://a.fr").titre, "ok", "code hors Unicode");
const atom = `<feed><entry><title type="html">A</title><link rel="alternate" href="https://a.fr/1"/><updated>2026-12-18T10:00:00Z</updated></entry></feed>`;
assert.equal(lireFlux(atom, M)[0].lien, "https://a.fr/1");
assert.deepEqual([lireFlux(null), lireFlux("<html>panne</html>"), lireFlux("<item><title>coupé")], [[], [], []]);
assert.ok(SOURCES.every((s) => s.url.startsWith("https://")));

// Pannes : toutes les sources, puis toutes sauf une.
const fetchReel = globalThis.fetch;
const recent = new Date(Date.now() - 3600000).toUTCString();
globalThis.fetch = async () => { throw new Error("réseau coupé"); };
assert.deepEqual(await actualitesDuJour(), []);
globalThis.fetch = async (url) => {
  if (url === SOURCES[0].url) return new Response(`<rss>${item("Seul", "https://a.fr/1", recent)}</rss>`);
  if (url === SOURCES[1].url) return new Response("panne", { status: 503 });
  throw new DOMException("trop long", "TimeoutError");
};
assert.deepEqual((await actualitesDuJour()).map((a) => a.titre), ["Seul"]);
globalThis.fetch = fetchReel;

const semaine = new Set(Array.from({ length: 7 }, (_, j) => reperesDuJour(M + j * 86400000)).flat().map((r) => r.id));
assert.equal(semaine.size, REPERES.length, "chaque image passe dans la semaine");
for (const r of REPERES) assert.ok(existsSync(`public${r.image}`), `image absente : ${r.image}`);
console.log("OK : flux et repères vérifiés.");
