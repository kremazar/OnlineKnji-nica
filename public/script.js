let archiveData = [];
let currentCategory = null;
let requestId = 0; // zanemaruje odgovore na zastarjele zahtjeve

const FLAT_CATEGORIES = ["GODIŠNJACI", "OSTALA GRAĐA"];
const INO_CATEGORIES = ["NOVINE", "ČASOPISI", "GODIŠNJACI"];
const CATEGORY_NAMES = {
  NOVINE: "Novine",
  ČASOPISI: "Časopisi",
  GODIŠNJACI: "Godišnjaci",
  "OSTALA GRAĐA": "Ostala građa",
};

const $ = (id) => document.getElementById(id);
const pubSelect = $("pubSelect");
const yearSelect = $("yearSelect");
const issueSelect = $("issueSelect");
const openPdfBtn = $("openPdfBtn");

const isFlatCategory = (name) => FLAT_CATEGORIES.includes(name);

function getFallbackInfo(pubName) {
  if (!pubName || typeof fallbackDescriptions === "undefined") return null;
  const normalize = (str) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "");

  const normPub = normalize(pubName);
  const keys = Object.keys(fallbackDescriptions).sort(
    (a, b) => b.length - a.length,
  );

  for (const key of keys) {
    if (normPub.includes(normalize(key))) {
      return fallbackDescriptions[key];
    }
  }
  return null;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const filesUrl = (category, pub, year) =>
  `/api/archive/${[category, pub, year].map(encodeURIComponent).join("/")}`;

// Opis sa servera ima prednost pred ugrađenim opisom
const infoFor = (pub) =>
  pub.info && pub.info.descriptionHtml ? pub.info : getFallbackInfo(pub.name);

const titleFor = (pub) => (infoFor(pub) || {}).title || pub.name;

// Naslov u adresi: bez godina u zagradi, razmaci pretvoreni u _ (npr. Brioni_Insel-Zeitung)
const ascii = (text) =>
  text
    .replace(/đ/g, "dj")
    .replace(/Đ(?=[A-ZČĆŠŽĐ])|(?<=[A-ZČĆŠŽĐ])Đ/g, "DJ")
    .replace(/Đ/g, "Dj")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const catSlug = (cat) => ascii(cat).replace(/\s+/g, "_");
const slugOf = (pub) =>
  ascii(titleFor(pub))
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim()
    .replace(/\s+/g, "_");

// Adresu osvježava bez ponovnog učitavanja stranice
function syncHash() {
  if (!currentCategory || isFlatCategory(currentCategory.category)) return;
  const pub = currentCategory.publications.find(
    (p) => p.name === pubSelect.value,
  );
  if (!pub) return;
  const parts = [catSlug(currentCategory.category), slugOf(pub)].map(
    encodeURIComponent,
  );
  history.replaceState(null, "", `#digitalizirano/${parts.join("/")}`);
}

function fillSelect(select, items) {
  select.replaceChildren(
    ...items.map(([value, text]) => new Option(text, value)),
  );
  select.disabled = items.length === 0;
}

function showInfo(info, fallbackTitle) {
  const visible = Boolean(info && info.descriptionHtml);
  $("pubInfoBox").hidden = !visible;
  if (!visible) return;
  $("pubInfoTitle").textContent = info.title || fallbackTitle;
  $("pubInfoContent").innerHTML = info.descriptionHtml;
}

// Nazivi s diska ispisuju se preko textContent kako se ne bi izvršili kao HTML
function directoryButton(key, text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.key = key;
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function markSelected(key) {
  document.querySelectorAll("#pubDirectory button").forEach((b) => {
    const selected = b.dataset.key === key;
    b.classList.toggle("selected", selected);
    b.setAttribute("aria-pressed", selected);
  });
}

function directoryMessage(text) {
  const p = document.createElement("p");
  p.textContent = text;
  $("pubDirectory").replaceChildren(p);
}

/* Čitaonica */
function openCategory(name, pubName, year) {
  const isIno = INO_CATEGORIES.includes(name);
  $("readerTitle").textContent = isIno ? "INO" : CATEGORY_NAMES[name];
  $("readerLead").textContent = isIno
    ? "Istarske novine online: odaberite naslov, godinu i broj."
    : "Odaberite dokument koji želite otvoriti.";

  $("categoryTabs").replaceChildren(
    ...(isIno ? INO_CATEGORIES : []).map((cat) => {
      const a = document.createElement("a");
      a.href = `#digitalizirano/${catSlug(cat)}`;
      a.textContent = CATEGORY_NAMES[cat];
      if (cat === name) a.setAttribute("aria-current", "page");
      return a;
    }),
  );

  requestId += 1;
  currentCategory = archiveData.find((c) => c.category === name);
  const empty = !currentCategory || currentCategory.publications.length === 0;
  $("emptyNotice").hidden = !empty;
  $("emptyNotice").textContent = archiveData.length
    ? "U ovoj kategoriji još nema publikacija."
    : "Arhiva se učitava. Ako se ne pojavi, osvježite stranicu.";
  $("reader").hidden = empty;
  if (empty) return;

  const flat = isFlatCategory(name);
  $("pubField").hidden = flat;
  $("yearField").hidden = flat;
  if (flat) return renderFlatList();

  const pubs = currentCategory.publications;
  fillSelect(
    pubSelect,
    pubs.map((p) => [p.name, titleFor(p)]),
  );
  $("pubDirectory").replaceChildren(
    ...pubs.map((p) =>
      directoryButton(p.name, titleFor(p), () => {
        pubSelect.value = p.name;
        showPublication();
        syncHash();
      }),
    ),
  );
  const wanted = pubs.find((p) => p.name === pubName || slugOf(p) === pubName);
  if (wanted) pubSelect.value = wanted.name;
  showPublication(year);
}

function showPublication(year) {
  const pub = currentCategory.publications.find(
    (p) => p.name === pubSelect.value,
  );
  markSelected(pub.name);
  showInfo(infoFor(pub), pub.name);
  fillSelect(
    yearSelect,
    pub.years.map((y) => [y, y]),
  );
  if (pub.years.includes(year)) yearSelect.value = year;
  showYear();
}

async function showYear() {
  const id = ++requestId;
  fillSelect(issueSelect, []);
  openPdfBtn.disabled = true;
  if (!yearSelect.value) return;
  issueSelect.add(new Option("Učitavanje..."));

  try {
    const files = await fetchJson(
      filesUrl(currentCategory.category, pubSelect.value, yearSelect.value),
    );
    if (id !== requestId) return;
    fillSelect(
      issueSelect,
      files.map((f) => [f.url, f.name]),
    );
    if (files.length === 0) issueSelect.add(new Option("Nema brojeva", ""));
    openPdfBtn.disabled = files.length === 0;
  } catch (err) {
    console.error(err);
    if (id !== requestId) return;
    issueSelect.replaceChildren(
      new Option("Učitavanje nije uspjelo. Odaberite godinu ponovno.", ""),
    );
  }
}

async function loadFlatFiles(category) {
  const lists = await Promise.all(
    category.publications.flatMap((pub) =>
      pub.years.map((y) => fetchJson(filesUrl(category.category, pub.name, y))),
    ),
  );
  return lists.flat();
}

async function renderFlatList() {
  const id = requestId;
  directoryMessage("Učitavanje izdanja...");
  fillSelect(issueSelect, []);
  openPdfBtn.disabled = true;
  showInfo(null);

  try {
    const files = await loadFlatFiles(currentCategory);
    if (id !== requestId) return;
    if (files.length === 0) return directoryMessage("Nema PDF izdanja.");

    const select = (file) => {
      issueSelect.value = file.url;
      markSelected(file.url);
      showInfo(getFallbackInfo(file.name), file.name);
      openPdfBtn.disabled = false;
    };
    fillSelect(
      issueSelect,
      files.map((f) => [f.url, f.name]),
    );
    $("pubDirectory").replaceChildren(
      ...files.map((f) => directoryButton(f.url, f.name, () => select(f))),
    );
    select(files[0]);
  } catch (err) {
    console.error("Greška pri učitavanju građe:", err);
    if (id === requestId) {
      directoryMessage("Popis se nije učitao. Osvježite stranicu.");
    }
  }
}

/* Pretraga po naslovima, opisima, godinama i nazivima dokumenata */
const simplify = (text) =>
  text
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const plainText = (html) =>
  new DOMParser().parseFromString(html || "", "text/html").body.textContent;

async function search(query) {
  const id = ++requestId;
  const words = simplify(query).split(/\s+/).filter(Boolean);
  const matches = (text) => words.every((w) => simplify(text).includes(w));
  const results = [];
  $("searchInput").value = query;
  $("searchResults").replaceChildren();
  $("searchStatus").textContent = "Pretraživanje...";

  try {
    for (const cat of words.length ? archiveData : []) {
      const catName = CATEGORY_NAMES[cat.category];
      if (isFlatCategory(cat.category)) {
        for (const file of await loadFlatFiles(cat)) {
          if (matches(file.name)) {
            results.push({
              title: file.name,
              note: `${catName}, PDF`,
              href: file.url,
              external: true,
            });
          }
        }
        continue;
      }
      for (const pub of cat.publications) {
        const info = infoFor(pub) || {};
        const text = [
          pub.name,
          titleFor(pub),
          plainText(info.descriptionHtml),
          ...pub.years,
        ].join(" ");
        if (!matches(text)) continue;
        const year = pub.years.find((y) => words.includes(simplify(y))) || "";
        results.push({
          title: titleFor(pub),
          note: year ? `${catName}, ${year}` : catName,
          href: `#digitalizirano/${[catSlug(cat.category), slugOf(pub)].map(encodeURIComponent).join("/")}`,
        });
      }
    }
  } catch (err) {
    console.error(err);
    if (id === requestId) {
      $("searchStatus").textContent =
        "Pretraga nije uspjela. Pokušajte ponovno.";
    }
    return;
  }
  if (id !== requestId) return;

  $("searchStatus").textContent = !words.length
    ? "Upišite naslov, godinu ili pojam."
    : results.length
      ? `Broj rezultata za „${query}”: ${results.length}. Pretražuju se naslovi i opisi, ne tekst unutar PDF-ova.`
      : `Nema rezultata za „${query}”. Pokušajte s naslovom ili godinom.`;

  $("searchResults").replaceChildren(
    ...results.map((r) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      const title = document.createElement("strong");
      const note = document.createElement("span");
      title.textContent = r.title;
      note.textContent = r.note;
      a.href = r.href;
      if (r.external) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      a.append(title, note);
      li.append(a);
      return li;
    }),
  );
}

/* Navigacija preko adrese (#...), pa radi i gumb "natrag" */
function route() {
  let parts;
  try {
    parts = location.hash.slice(1).split("/").map(decodeURIComponent);
  } catch {
    parts = [];
  }
  const [page = "", ...rest] = parts;
  const soon = { knjige: "Knjige", rukopisi: "Rukopisi" };
  const alias = page === "gradja" ? "digitalizirano" : page;
  let view = [
    "digitalizirano",
    "pretraga",
    "fotografije",
    "projekt",
    "kontakt",
  ].includes(alias)
    ? alias
    : "pocetna";
  if (view === "digitalizirano") view = "gradja";

  if (soon[page]) {
    view = "priprema";
    $("soonTitle").textContent = soon[page];
  }
  if (view === "gradja") {
    const cats = Object.keys(CATEGORY_NAMES);
    rest[0] =
      cats.find((c) => c === rest[0] || catSlug(c) === rest[0]) || "NOVINE";
  }

  document.querySelectorAll(".view").forEach((s) => {
    s.classList.toggle("active", s.id === `view-${view}`);
  });
  $("hero").hidden = !["pocetna", "pretraga"].includes(view);

  const navKey = ["projekt", "kontakt"].includes(view) ? view : "zbirke";
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const current =
      page !== "" && page !== "pocetna" && a.dataset.nav === navKey;
    if (current) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  if (view === "gradja") openCategory(...rest);
  if (view === "pretraga") search(rest.join("/"));

  if (page === "zbirke") $("zbirke").scrollIntoView();
  else window.scrollTo(0, 0);
}

async function init() {
  route();
  try {
    const data = await fetchJson("/api/archive");
    archiveData = data.categories || data;
    if (data.stats && data.stats.issues > 0) {
      $("statPubs").textContent =
        data.stats.publications.toLocaleString("hr-HR");
      $("statIssues").textContent = data.stats.issues.toLocaleString("hr-HR");
    }
    route();
  } catch (err) {
    console.error("Greška pri dohvaćanju arhive:", err);
  }
}

$("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const hash = `#pretraga/${encodeURIComponent($("searchInput").value.trim())}`;
  if (location.hash === hash) route();
  else location.hash = hash;
});
pubSelect.addEventListener("change", () => {
  showPublication();
  syncHash();
});
yearSelect.addEventListener("change", showYear);
issueSelect.addEventListener("change", () => {
  if (!isFlatCategory(currentCategory.category)) return;
  const button = [...document.querySelectorAll("#pubDirectory button")].find(
    (b) => b.dataset.key === issueSelect.value,
  );
  if (button) button.click();
});
openPdfBtn.addEventListener("click", () => {
  if (issueSelect.value) window.open(issueSelect.value, "_blank", "noopener");
});
document.querySelectorAll("[data-card]").forEach((button) => {
  button.addEventListener("click", () => {
    const img = document.querySelector(
      `img[src="img/${button.dataset.card}.webp"]`,
    );
    $("lightboxImg").src = img.src;
    $("lightboxImg").alt = img.alt;
    $("lightbox").showModal();
  });
});
window.addEventListener("hashchange", route);

init();
