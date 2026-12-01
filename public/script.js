let archiveData = [];
let currentCategory = null;

const FLAT_CATEGORIES = ["GODIŠNJACI", "OSTALA GRAĐA"];

const icons = {
  NOVINE:
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>',
  ČASOPISI:
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  GODIŠNJACI:
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  "OSTALA GRAĐA":
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
};

const pubSelect = document.getElementById("pubSelect");
const yearSelect = document.getElementById("yearSelect");
const issueSelect = document.getElementById("issueSelect");
const openPdfBtn = document.getElementById("openPdfBtn");

function isFlatCategory(categoryName) {
  return FLAT_CATEGORIES.includes((categoryName || "").toUpperCase());
}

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

// Popis se gradi preko textContent kako nazivi s diska ne bi bili izvršeni kao HTML
function setBulletText(el, text) {
  const bullet = document.createElement("span");
  bullet.textContent = "•";
  el.replaceChildren(bullet, ` ${text}`);
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function switchTab(tabId) {
  document
    .querySelectorAll(".view-section")
    .forEach((sec) => sec.classList.remove("active"));
  document
    .querySelectorAll(".nav-btn")
    .forEach((btn) => btn.classList.remove("active"));

  document.getElementById(`tab-${tabId}`).classList.add("active");
  const activeBtn = document.querySelector(`.nav-btn[data-tab="${tabId}"]`);
  if (activeBtn) activeBtn.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function init() {
  try {
    const data = await fetchJson("/api/archive");
    archiveData = data.categories || data;

    if (data.stats && data.stats.issues > 0) {
      document.getElementById("statPubs").textContent = data.stats.publications;
      document.getElementById("statIssues").textContent =
        data.stats.issues.toLocaleString("hr-HR");
    }

    renderCategoryCards();
  } catch (err) {
    console.error("Greška pri dohvaćanju arhive:", err);
  }
}

function renderCategoryCards() {
  const homeContainer = document.getElementById("homeCategoriesContainer");
  const gradjaContainer = document.getElementById("gradjaCategoriesContainer");
  homeContainer.innerHTML = "";
  gradjaContainer.innerHTML = "";

  archiveData.forEach((catObj, index) => {
    const count = catObj.publications.length;
    const countText = count === 1 ? "1 naslov" : `${count} naslova`;
    const iconSvg =
      icons[catObj.category.toUpperCase()] || icons["OSTALA GRAĐA"];

    const homeCard = document.createElement("div");
    homeCard.className = "category-card";
    homeCard.innerHTML = `
      <div>
        <div class="cat-icon">${iconSvg}</div>
        <div class="cat-title"></div>
      </div>
      <div class="cat-count">${countText}</div>
    `;
    homeCard.querySelector(".cat-title").textContent = catObj.category;
    homeCard.addEventListener("click", () => {
      switchTab("gradja");
      selectCategory(catObj);
    });
    homeContainer.appendChild(homeCard);

    const gradjaCard = document.createElement("div");
    gradjaCard.className = "category-card";
    gradjaCard.dataset.cat = catObj.category;
    gradjaCard.innerHTML = `
      <div>
        <div class="cat-icon">${iconSvg}</div>
        <div class="cat-title"></div>
      </div>
      <div class="cat-count">${countText}</div>
    `;
    gradjaCard.querySelector(".cat-title").textContent = catObj.category;
    gradjaCard.addEventListener("click", () => selectCategory(catObj));
    gradjaContainer.appendChild(gradjaCard);

    if (index === 0) {
      selectCategory(catObj);
    }
  });
}

async function selectCategory(catObj) {
  document
    .querySelectorAll("#gradjaCategoriesContainer .category-card")
    .forEach((c) => {
      c.classList.toggle("active", c.dataset.cat === catObj.category);
    });

  currentCategory = catObj;
  document.getElementById("selectedCategoryTitle").textContent =
    `Digitalizirana građa - ${catObj.category}`;

  const emptyNotice = document.getElementById("emptyNotice");
  const contentArea = document.getElementById("categoryContentArea");

  if (catObj.publications.length === 0) {
    emptyNotice.style.display = "block";
    contentArea.style.display = "none";
    return;
  }

  emptyNotice.style.display = "none";
  contentArea.style.display = "block";

  const isFlat = isFlatCategory(catObj.category);
  const controlsGrid = document.querySelector(".controls-grid");
  const pubField = pubSelect.closest(".field-group");
  const yearField = yearSelect.closest(".field-group");

  // Za GODIŠNJAKE i OSTALU GRAĐU sakrij izbornike publikacije i godine te prikaži sve PDF-ove direktno u popisu
  if (isFlat) {
    if (pubField) pubField.style.display = "none";
    if (yearField) yearField.style.display = "none";
    if (controlsGrid) controlsGrid.classList.add("compact");
    await renderFlatCategoryList(catObj);
    return;
  } else {
    if (pubField) pubField.style.display = "";
    if (yearField) yearField.style.display = "";
    if (controlsGrid) controlsGrid.classList.remove("compact");
  }

  const pubDirectory = document.getElementById("pubDirectory");
  pubDirectory.innerHTML = "";
  pubSelect.innerHTML = "";

  catObj.publications.forEach((pub) => {
    const infoData = pub.info || getFallbackInfo(pub.name);
    const displayTitle = infoData && infoData.title ? infoData.title : pub.name;

    const dirItem = document.createElement("div");
    dirItem.className = "pub-directory-item";
    dirItem.dataset.pub = pub.name;
    setBulletText(dirItem, displayTitle);
    dirItem.addEventListener("click", () => {
      pubSelect.value = pub.name;
      handlePublicationChange();
    });
    pubDirectory.appendChild(dirItem);

    const opt = document.createElement("option");
    opt.value = pub.name;
    opt.textContent = displayTitle;
    pubSelect.appendChild(opt);
  });

  handlePublicationChange();
}

async function renderFlatCategoryList(catObj) {
  const pubDirectory = document.getElementById("pubDirectory");
  const infoBox = document.getElementById("pubInfoBox");
  const infoTitle = document.getElementById("pubInfoTitle");
  const infoContent = document.getElementById("pubInfoContent");

  pubDirectory.innerHTML =
    '<div style="color: var(--text-muted); padding: 0.4rem;">Učitavanje izdanja...</div>';
  issueSelect.innerHTML = "";
  issueSelect.disabled = true;
  openPdfBtn.disabled = true;
  if (infoBox) infoBox.style.display = "none";

  try {
    let allFiles = [];
    for (const pub of catObj.publications) {
      for (const year of pub.years) {
        const url = `/api/archive/${encodeURIComponent(catObj.category)}/${encodeURIComponent(pub.name)}/${encodeURIComponent(year)}`;
        const files = await fetchJson(url);
        allFiles = allFiles.concat(files);
      }
    }

    pubDirectory.innerHTML = "";
    if (allFiles.length === 0) {
      pubDirectory.innerHTML =
        '<div style="color: var(--text-muted); padding: 0.4rem;">Nema dostupnih PDF izdanja.</div>';
      return;
    }

    const selectFlatFile = (file) => {
      document
        .querySelectorAll("#pubDirectory .pub-directory-item")
        .forEach((el) => {
          el.classList.toggle("selected", el.dataset.url === file.url);
        });
      issueSelect.value = file.url;
      openPdfBtn.disabled = false;

      const infoData = getFallbackInfo(file.name);
      if (infoBox && infoTitle && infoContent) {
        if (infoData && infoData.descriptionHtml) {
          infoTitle.textContent = infoData.title || file.name;
          infoContent.innerHTML = infoData.descriptionHtml;
          infoBox.style.display = "block";
        } else {
          infoBox.style.display = "none";
        }
      }
    };

    allFiles.forEach((file, idx) => {
      const dirItem = document.createElement("div");
      dirItem.className = "pub-directory-item" + (idx === 0 ? " selected" : "");
      dirItem.dataset.url = file.url;
      setBulletText(dirItem, file.name);
      dirItem.addEventListener("click", () => selectFlatFile(file));
      pubDirectory.appendChild(dirItem);

      const opt = document.createElement("option");
      opt.value = file.url;
      opt.textContent = file.name;
      issueSelect.appendChild(opt);
    });

    issueSelect.disabled = false;
    selectFlatFile(allFiles[0]);
  } catch (err) {
    console.error("Greška pri učitavanju građe:", err);
    pubDirectory.innerHTML =
      '<div style="color: #dc2626; padding: 0.4rem;">Greška pri učitavanju popisa građe.</div>';
  }
}

function handlePublicationChange() {
  const selectedPubName = pubSelect.value;
  const pubObj = currentCategory.publications.find(
    (p) => p.name === selectedPubName,
  );

  document.querySelectorAll(".pub-directory-item").forEach((item) => {
    item.classList.toggle("selected", item.dataset.pub === selectedPubName);
  });

  const infoBox = document.getElementById("pubInfoBox");
  const infoTitle = document.getElementById("pubInfoTitle");
  const infoContent = document.getElementById("pubInfoContent");

  const infoData =
    pubObj && pubObj.info && pubObj.info.descriptionHtml
      ? pubObj.info
      : getFallbackInfo(selectedPubName);

  if (infoBox && infoTitle && infoContent) {
    if (infoData && infoData.descriptionHtml) {
      infoTitle.textContent = infoData.title || selectedPubName;
      infoContent.innerHTML = infoData.descriptionHtml;
      infoBox.style.display = "block";
    } else {
      infoBox.style.display = "none";
    }
  }

  yearSelect.innerHTML = "";
  issueSelect.innerHTML = "";
  issueSelect.disabled = true;
  openPdfBtn.disabled = true;

  if (!pubObj || pubObj.years.length === 0) {
    yearSelect.disabled = true;
    return;
  }

  yearSelect.disabled = false;
  pubObj.years.forEach((year) => {
    const opt = document.createElement("option");
    opt.value = year;
    opt.textContent = year;
    yearSelect.appendChild(opt);
  });

  handleYearChange();
}

async function handleYearChange() {
  const pubName = pubSelect.value;
  const year = yearSelect.value;

  issueSelect.innerHTML = "<option>Učitavanje...</option>";
  issueSelect.disabled = true;
  openPdfBtn.disabled = true;

  try {
    const url = `/api/archive/${encodeURIComponent(currentCategory.category)}/${encodeURIComponent(pubName)}/${encodeURIComponent(year)}`;
    const files = await fetchJson(url);

    issueSelect.innerHTML = "";
    if (files.length === 0) {
      issueSelect.innerHTML = "<option>Nema brojeva</option>";
      return;
    }

    files.forEach((file) => {
      const opt = document.createElement("option");
      opt.value = file.url;
      opt.textContent = file.name;
      issueSelect.appendChild(opt);
    });

    issueSelect.disabled = false;
    openPdfBtn.disabled = false;
  } catch (err) {
    console.error(err);
    issueSelect.innerHTML = "<option>Greška</option>";
  }
}

pubSelect.addEventListener("change", handlePublicationChange);
yearSelect.addEventListener("change", handleYearChange);
issueSelect.addEventListener("change", () => {
  if (currentCategory && isFlatCategory(currentCategory.category)) {
    document
      .querySelectorAll("#pubDirectory .pub-directory-item")
      .forEach((el) => {
        el.classList.toggle("selected", el.dataset.url === issueSelect.value);
      });
  }
});
openPdfBtn.addEventListener("click", () => {
  if (issueSelect.value) {
    window.open(issueSelect.value, "_blank", "noopener");
  }
});

document.querySelectorAll("[data-tab]").forEach((el) =>
  el.addEventListener("click", (e) => {
    e.preventDefault();
    switchTab(el.dataset.tab);
  }),
);

init();
