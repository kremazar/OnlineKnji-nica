const express = require("express");
const fs = require("fs");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = 3000;

const DATA_DIR = path.join(__dirname, "Ino_skinuto");
const DESC_FILE = path.join(__dirname, "descriptions.json");

const DEFAULT_CATEGORIES = ["NOVINE", "ČASOPISI", "GODIŠNJACI", "OSTALA GRAĐA"];
const FLAT_CATEGORIES = ["GODIŠNJACI", "OSTALA GRAĐA"];
const FLAT_PLACEHOLDER = "Svi brojevi";

// Keširanje popisa arhive u memoriji (5 minuta) radi rasterećenja NFS diska
const CACHE_TTL_MS = 5 * 60 * 1000;
let archiveCache = null;
let archiveCacheTime = 0;

// Ako je aplikacija iza Nginx reverse proxyja, koristi stvarnu IP adresu posjetitelja
app.set("trust proxy", 1);

// Ukloni zaglavlje koje otkriva Express i postavi sigurnosna HTTP zaglavlja
app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: false,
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
app.use("/files", express.static(DATA_DIR, { dotfiles: "ignore" }));

// Učitaj opise publikacija ako postoje
function loadDescriptions() {
  try {
    if (fs.existsSync(DESC_FILE)) {
      return JSON.parse(fs.readFileSync(DESC_FILE, "utf8"));
    }
  } catch (e) {
    console.error("Greška pri čitanju descriptions.json:", e);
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

// API: Dohvati cijelu arhivu + metapodatke i statistiku (s keširanjem)
app.get("/api/archive", (req, res) => {
  try {
    const now = Date.now();
    if (archiveCache && now - archiveCacheTime < CACHE_TTL_MS) {
      return res.json(archiveCache);
    }

    const descriptions = loadDescriptions();
    let totalIssues = 0;
    let totalPublications = 0;

    if (!fs.existsSync(DATA_DIR)) {
      return res.json({
        stats: { publications: 0, issues: 0 },
        categories: DEFAULT_CATEGORIES.map((cat) => ({
          category: cat,
          publications: [],
        })),
      });
    }

    const existingFolders = fs
      .readdirSync(DATA_DIR, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory() && !dirent.name.startsWith("."))
      .map((dirent) => dirent.name);

    const allCategories = [
      ...new Set([...DEFAULT_CATEGORIES, ...existingFolders]),
    ];
    const archive = [];

    for (const catName of allCategories) {
      const catPath = path.join(DATA_DIR, catName);
      const publications = [];

      if (fs.existsSync(catPath) && fs.statSync(catPath).isDirectory()) {
        if (FLAT_CATEGORIES.includes(catName)) {
          const pdfFiles = fs
            .readdirSync(catPath, { withFileTypes: true })
            .filter((dirent) => dirent.isFile() && /\.pdf$/i.test(dirent.name));

          if (pdfFiles.length > 0) {
            totalIssues += pdfFiles.length;
            totalPublications += 1;
            publications.push({
              name: catName,
              years: [FLAT_PLACEHOLDER],
              info: findDescription(catName, descriptions),
            });
          }
        } else {
          const pubFolders = fs
            .readdirSync(catPath, { withFileTypes: true })
            .filter(
              (dirent) => dirent.isDirectory() && !dirent.name.startsWith("."),
            )
            .map((dirent) => dirent.name);

          for (const pubName of pubFolders) {
            const pubPath = path.join(catPath, pubName);
            const yearFolders = fs
              .readdirSync(pubPath, { withFileTypes: true })
              .filter(
                (dirent) =>
                  dirent.isDirectory() && !dirent.name.startsWith("."),
              )
              .map((dirent) => dirent.name);

            yearFolders.forEach((y) => {
              const yPath = path.join(pubPath, y);
              const count = fs
                .readdirSync(yPath)
                .filter((f) => /\.pdf$/i.test(f)).length;
              totalIssues += count;
            });

            totalPublications += 1;
            publications.push({
              name: pubName,
              years: yearFolders.sort((a, b) => parseInt(a) - parseInt(b)),
              info: findDescription(pubName, descriptions),
            });
          }
        }
      }

      archive.push({
        category: catName,
        publications: publications,
      });
    }

    const responseData = {
      stats: {
        publications: totalPublications,
        issues: totalIssues,
      },
      categories: archive,
    };

    archiveCache = responseData;
    archiveCacheTime = now;

    res.json(responseData);
  } catch (error) {
    console.error("Greška u /api/archive:", error);
    res.status(500).json({ error: "Greška na serveru." });
  }
});

// API: Dohvati brojeve za odabranu kategoriju, publikaciju i godinu
app.get("/api/archive/:category/:publication/:year", (req, res) => {
  const { category, publication, year } = req.params;

  if (!DEFAULT_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Nepoznata kategorija." });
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
    if (
      !fs.existsSync(resolvedTarget) ||
      !fs.statSync(resolvedTarget).isDirectory()
    ) {
      return res.json([]);
    }

    const files = fs
      .readdirSync(resolvedTarget, { withFileTypes: true })
      .filter((dirent) => dirent.isFile() && /\.pdf$/i.test(dirent.name))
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
  console.error("Neočekivana greška:", err);
  res.status(500).json({ error: "Greška na serveru." });
});

app.listen(PORT, () =>
  console.log(`INO Virtualna čitaonica radi na http://localhost:${PORT}`),
);
