const express = require("express");
const fs = require("fs");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = 3000;
// Slušaj samo lokalno (Nginx na istom poslužitelju). Inače postavi HOST i ograniči port vatrozidom.
const HOST = process.env.HOST || "127.0.0.1";

const DATA_DIR = path.join(__dirname, "Ino_skinuto");
const DESC_FILE = path.join(__dirname, "descriptions.json");

const DEFAULT_CATEGORIES = ["NOVINE", "ČASOPISI", "GODIŠNJACI", "OSTALA GRAĐA"];
const FLAT_CATEGORIES = ["GODIŠNJACI", "OSTALA GRAĐA"];
const FLAT_PLACEHOLDER = "Svi brojevi";

// Keširanje popisa arhive u memoriji (5 minuta) radi rasterećenja NFS diska
const CACHE_TTL_MS = 5 * 60 * 1000;
let archiveCache = null;
let archiveCacheTime = 0;
let refreshPromise = null;

// Ako je aplikacija iza Nginx reverse proxyja, koristi stvarnu IP adresu posjetitelja
app.set("trust proxy", 1);

// Ukloni zaglavlje koje otkriva Express i postavi sigurnosna HTTP zaglavlja
app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "style-src": [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com",
        ],
        "font-src": ["'self'", "https://fonts.gstatic.com"],
        "upgrade-insecure-requests": null,
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);

// Ograniči broj API zahtjeva po IP adresi (zaštita od zagušenja poslužitelja)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Previše zahtjeva. Pokušajte ponovno za nekoliko minuta." },
});

app.use("/api/", apiLimiter);

// Posluživanje statičkih datoteka uz ignoriranje skrivenih sistemskih datoteka
app.use(express.static(path.join(__dirname, "public"), { dotfiles: "ignore" }));
// Iz arhive se poslužuju isključivo PDF datoteke
app.use(
  "/files",
  (req, res, next) => (/\.pdf$/i.test(req.path) ? next() : res.sendStatus(404)),
  express.static(DATA_DIR, {
    dotfiles: "ignore",
    index: false,
    redirect: false,
    // CSP može ometati ugrađeni PDF preglednik u nekim preglednicima
    setHeaders: (res) => res.removeHeader("Content-Security-Policy"),
  }),
);

// Učitaj opise publikacija ako postoje
async function loadDescriptions() {
  try {
    return JSON.parse(await fs.promises.readFile(DESC_FILE, "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") {
      console.error("Greška pri čitanju descriptions.json:", e);
    }
  }
  return {};
}

// Pronađi odgovarajući opis po nazivu mape
function findDescription(pubName, descriptions) {
  const cleanPub = pubName.toLowerCase().trim();
  if (descriptions[cleanPub]) return descriptions[cleanPub];

  for (const key of Object.keys(descriptions)) {
    const entry = descriptions[key];
    const cleanTitle = (entry.title || key).toLowerCase();
    if (cleanTitle.includes(cleanPub) || cleanPub.includes(key.toLowerCase())) {
      return entry;
    }
  }
  return null;
}

// Pročitaj sadržaj mape (mapa koja ne postoji tretira se kao prazna)
async function readDir(dirPath) {
  try {
    return await fs.promises.readdir(dirPath, { withFileTypes: true });
  } catch (e) {
    if (e.code === "ENOENT" || e.code === "ENOTDIR") return [];
    throw e;
  }
}

const isVisibleDir = (d) => d.isDirectory() && !d.name.startsWith(".");
const isVisiblePdf = (d) =>
  d.isFile() && !d.name.startsWith(".") && /\.pdf$/i.test(d.name);

// Pregledaj disk i složi popis arhive
async function buildArchive() {
  // Baca grešku ako arhiva nije dostupna, pa se prazan popis ne sprema u keš
  await fs.promises.access(DATA_DIR);

  const descriptions = await loadDescriptions();
  let totalIssues = 0;
  let totalPublications = 0;
  const archive = [];

  // Prikazuju se samo predviđene kategorije
  for (const catName of DEFAULT_CATEGORIES) {
    const catPath = path.join(DATA_DIR, catName);
    const entries = await readDir(catPath);
    const publications = [];

    if (FLAT_CATEGORIES.includes(catName)) {
      const count = entries.filter(isVisiblePdf).length;
      if (count > 0) {
        totalIssues += count;
        totalPublications += 1;
        publications.push({
          name: catName,
          years: [FLAT_PLACEHOLDER],
          info: findDescription(catName, descriptions),
        });
      }
    } else {
      for (const pub of entries.filter(isVisibleDir)) {
        const pubPath = path.join(catPath, pub.name);
        const years = (await readDir(pubPath))
          .filter(isVisibleDir)
          .map((d) => d.name);

        for (const year of years) {
          const files = await readDir(path.join(pubPath, year));
          totalIssues += files.filter(isVisiblePdf).length;
        }

        totalPublications += 1;
        publications.push({
          name: pub.name,
          years: years.sort((a, b) => parseInt(a) - parseInt(b)),
          info: findDescription(pub.name, descriptions),
        });
      }
    }

    archive.push({ category: catName, publications });
  }

  return {
    stats: { publications: totalPublications, issues: totalIssues },
    categories: archive,
  };
}

// Istovremeno se izvodi najviše jedno osvježavanje keša
function refreshArchive() {
  if (!refreshPromise) {
    refreshPromise = buildArchive()
      .then((data) => {
        archiveCache = data;
        archiveCacheTime = Date.now();
        return data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// API: Dohvati cijelu arhivu + metapodatke i statistiku (s keširanjem)
app.get("/api/archive", async (req, res) => {
  try {
    if (!archiveCache) {
      return res.json(await refreshArchive());
    }
    // Zastarjeli keš poslužuje se odmah, a osvježava se u pozadini
    if (Date.now() - archiveCacheTime >= CACHE_TTL_MS) {
      refreshArchive().catch((e) =>
        console.error("Greška pri osvježavanju arhive:", e),
      );
    }
    res.json(archiveCache);
  } catch (error) {
    console.error("Greška u /api/archive:", error);
    res.status(500).json({ error: "Greška na serveru." });
  }
});

// API: Dohvati brojeve za odabranu kategoriju, publikaciju i godinu
app.get("/api/archive/:category/:publication/:year", async (req, res) => {
  const { category, publication, year } = req.params;

  if (!DEFAULT_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Nepoznata kategorija." });
  }

  // Parametri ne smiju sadržavati separatore niti počinjati točkom (npr. "..")
  const isSafe = (v) => !v.startsWith(".") && !/[\/\\\0]/.test(v);
  if (!isSafe(publication) || !isSafe(year)) {
    return res.status(400).json({ error: "Neispravna putanja." });
  }

  const isFlat =
    FLAT_CATEGORIES.includes(category) && year === FLAT_PLACEHOLDER;

  const targetPath = isFlat
    ? path.join(DATA_DIR, category)
    : path.join(DATA_DIR, category, publication, year);

  // Zaštita od proboja direktorija (Path Traversal)
  const resolvedBase = path.resolve(DATA_DIR);
  const resolvedTarget = path.resolve(targetPath);

  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return res.status(400).json({ error: "Neispravna putanja." });
  }

  try {
    const files = (await readDir(resolvedTarget))
      .filter(isVisiblePdf)
      .map((dirent) => {
        const url = isFlat
          ? `/files/${encodeURIComponent(category)}/${encodeURIComponent(dirent.name)}`
          : `/files/${encodeURIComponent(category)}/${encodeURIComponent(publication)}/${encodeURIComponent(year)}/${encodeURIComponent(dirent.name)}`;

        return {
          name: dirent.name.replace(/(\.+pdf)+$/i, ""),
          url: url,
        };
      })
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true }),
      );

    res.json(files);
  } catch (error) {
    console.error("Greška u dohvatu PDF datoteka:", error);
    res.status(500).json({ error: "Greška na serveru." });
  }
});

// Hvatanje neočekivanih grešaka bez otkrivanja internih podataka poslužitelja
app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error("Neočekivana greška:", err);
  if (res.headersSent) return next(err);
  res.status(status).json({
    error: status === 500 ? "Greška na serveru." : "Neispravan zahtjev.",
  });
});

app.listen(PORT, HOST, () => {
  console.log(`INO Virtualna čitaonica radi na http://localhost:${PORT}`);
  // Napuni keš odmah pri pokretanju
  refreshArchive().catch((e) =>
    console.error("Greška pri učitavanju arhive:", e),
  );
});
