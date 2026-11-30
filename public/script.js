const FLAT_CATEGORIES = ["GODIŠNJACI", "OSTALA GRAĐA"];
const FLAT_PLACEHOLDER = "Svi brojevi";

const FALLBACK_DESCRIPTIONS = {
  "nasa sloga": {
    title: "Naša sloga (1870. – 1915.)",
    descriptionHtml:
      "<p>Prve hrvatske novine u Istri, pokrenute 1. lipnja 1870. u Trstu pod geslom <em>„Slogom rastu male stvari, a neslogom se i najveće raspadaju“</em>. Od 1899. izlaze u Puli i predstavljaju temeljni izvor za proučavanje hrvatskog narodnog preporoda, političkog, gospodarskog i kulturnog života istarskih Hrvata.</p>",
  },
  listria: {
    title: "L'Istria (1846. – 1852.)",
    descriptionHtml:
      "<p>Tjednik koji je u Trstu uređivao i izdavao istaknuti istarski povjesničar, arheolog i pravnik Pietro Kandler. Sadrži iznimno vrijedne priloge o povijesti, epigrafici, topografiji i kulturnoj baštini Istre.</p>",
  },
  brioni: {
    title: "Brioni Insel-Zeitung (1910. – 1913.)",
    descriptionHtml:
      "<p>Ilustrirani tjednik na njemačkom jeziku koji je izlazio na Brijunima u razdoblju kada je Paul Kupelwieser razvijao otočje u mondeno austrougarsko klimatsko lječilište. Donosi vijesti o gostima, kulturnim događanjima, meteorološke podatke i zanimljivosti iz života otočja.</p>",
  },
  giornaletto: {
    title: "Il Giornaletto di Pola (1900. – 1918.)",
    descriptionHtml:
      "<p>Pulski dnevnik na talijanskom jeziku koji je pratio svakodnevni gradski, komunalni, pomorski i kulturni život Pule početkom 20. stoljeća te zbivanja tijekom Prvog svjetskog rata.</p>",
  },
  "polaer tagblatt": {
    title: "Polaer Tagblatt (1905. – 1918.)",
    descriptionHtml:
      "<p>Dnevni list na njemačkom jeziku tiskan u Puli, glavnoj ratnoj luci Austro-Ugarske Monarhije. Bilježi vijesti iz mornarice, gradske uprave, gospodarstva i društvenog života.</p>",
  },
  "hrvatski list": {
    title: "Hrvatski list (1915. – 1918.)",
    descriptionHtml:
      "<p>Politički i informativni dnevnik na hrvatskom jeziku koji je izlazio u Puli tijekom Prvog svjetskog rata nakon prestanka izlaženja <em>Naše sloge</em>.</p>",
  },
  godisnjaci: {
    title: "Godišnjaci, kalendari i školski izvještaji",
    descriptionHtml:
      "<p>Zbirka povijesnih godišnjaka, narodnih koledara (poput <em>Franine i Jurine</em>), pomorskih almanaha (<em>Almanach für die k. und k. Kriegsmarine</em>) te godišnjih izvještaja pulskih gimnazija i realnih škola.</p>",
  },
  "ostala grada": {
    title: "Ostala digitalizirana građa",
    descriptionHtml:
      "<p>Posebna zbirka digitaliziranih monografija, prigodnih publikacija, vodiča, kataloga i drugih rijetkih tiskanih izdanja iz fonda Sveučilišne knjižnice u Puli.</p>",
  },
};

const CATEGORY_ICONS = {
  NOVINE: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>`,
  ČASOPISI: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  GODIŠNJACI: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  "OSTALA GRAĐA": `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
};

let archiveData = [];
let currentCategoryObj = null;
let currentPublicationObj = null;

function normalizeKey(str) {
  return (str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .trim();
}

function resolvePublicationInfo(pubObj, fallbackTitle) {
  if (pubObj && pubObj.info && pubObj.info.descriptionHtml) {
    return {
      title: pubObj.info.title || fallbackTitle,
      html: pubObj.info.descriptionHtml,
    };
  }

  const norm = normalizeKey(fallbackTitle);
  for (const [key, value] of Object.entries(FALLBACK_DESCRIPTIONS)) {
    if (norm.includes(key) || key.includes(norm)) {
      return {
        title: value.title,
        html: value.descriptionHtml,
      };
    }
  }
  return null;
}

function cleanDisplayName(file) {
  const raw =
    file.name || decodeURIComponent((file.url || "").split("/").pop() || "");
  return raw.replace(/(\.+pdf)+$/i, "");
}

function showView(viewId) {
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.remove("active");
  });

  const target =
    document.getElementById(viewId) ||
    document.getElementById(`view-${viewId}`);
  if (target) {
    target.classList.add("active");
  }

  document.querySelectorAll("nav button").forEach((btn) => {
    const btnTarget = btn.dataset.view || btn.dataset.section || "";
    btn.classList.toggle(
      "active",
      btnTarget === viewId || `view-${btnTarget}` === viewId,
    );
  });
}

window.showView = showView;

document.addEventListener("DOMContentLoaded", () => {
  const controlsGrid =
    document.getElementById("controlsGrid") ||
    document.querySelector(".controls-grid");
  const gridSelects = controlsGrid
    ? Array.from(controlsGrid.querySelectorAll("select"))
    : [];

  const pubSelect =
    document.getElementById("pubSelect") || gridSelects[0] || null;
  const yearSelect =
    document.getElementById("yearSelect") || gridSelects[1] || null;
  const issueSelect =
    document.getElementById("issueSelect") ||
    document.getElementById("pdfSelect") ||
    document.getElementById("numberSelect") ||
    gridSelects[gridSelects.length - 1] ||
    null;

  const openBtn =
    document.getElementById("openBtn") ||
    document.querySelector(".btn-open") ||
    (controlsGrid ? controlsGrid.querySelector("button") : null);

  const pubDirectory =
    document.getElementById("pubDirectory") ||
    document.querySelector(".pub-directory");
  const categoriesGrid =
    document.getElementById("categoriesGrid") ||
    document.querySelector(".categories-grid");
  const panelTitle =
    document.getElementById("panelTitle") ||
    document.querySelector(".panel-header h2");
  const pubInfoBox =
    document.getElementById("pubInfoBox") ||
    document.querySelector(".pub-info-box");

  const pubFieldGroup = pubSelect ? pubSelect.closest(".field-group") : null;
  const yearFieldGroup = yearSelect ? yearSelect.closest(".field-group") : null;

  function setOpenButtonEnabled(enabled) {
    if (!openBtn) return;
    openBtn.disabled = !enabled;
    if (enabled) {
      openBtn.removeAttribute("disabled");
    } else {
      openBtn.setAttribute("disabled", "disabled");
    }
  }

  function openSelectedPdf() {
    if (issueSelect && issueSelect.value) {
      window.open(issueSelect.value, "_blank", "noopener");
    }
  }

  window.openSelectedPdf = openSelectedPdf;
  window.openPdf = openSelectedPdf;
  window.openDocument = openSelectedPdf;

  if (openBtn) {
    openBtn.onclick = openSelectedPdf;
  }

  document.querySelectorAll("nav button").forEach((btn) => {
    const targetView = btn.dataset.view || btn.dataset.section;
    if (targetView) {
      btn.addEventListener("click", () => showView(targetView));
    }
  });

  function renderInfoBox(pubObj, titleFallback) {
    if (!pubInfoBox) return;
    const resolved = resolvePublicationInfo(pubObj, titleFallback);

    if (!resolved) {
      pubInfoBox.style.display = "none";
      return;
    }

    pubInfoBox.style.display = "block";
    pubInfoBox.innerHTML = `
      <h3>${resolved.title}</h3>
      ${resolved.html}
    `;
  }

  function selectFlatItem(url, shouldScroll = false) {
    if (issueSelect) {
      issueSelect.value = url;
    }
    setOpenButtonEnabled(Boolean(url));

    if (pubDirectory) {
      pubDirectory.querySelectorAll(".pub-directory-item").forEach((el) => {
        const isMatch = el.dataset.url === url;
        el.classList.toggle("selected", isMatch);
        if (isMatch && shouldScroll) {
          el.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      });
    }
  }

  async function loadFlatCategoryFiles(categoryName, pubObj) {
    if (pubDirectory) {
      pubDirectory.innerHTML =
        '<div class="pub-directory-item">Učitavanje popisa građe...</div>';
    }
    if (issueSelect) {
      issueSelect.innerHTML = '<option value="">Učitavanje...</option>';
      issueSelect.disabled = true;
    }
    setOpenButtonEnabled(false);
    renderInfoBox(pubObj, categoryName);

    try {
      const url = `/api/archive/${encodeURIComponent(categoryName)}/${encodeURIComponent(categoryName)}/${encodeURIComponent(FLAT_PLACEHOLDER)}`;
      const res = await fetch(url);
      const files = await res.json();

      if (pubDirectory) pubDirectory.innerHTML = "";
      if (issueSelect) issueSelect.innerHTML = "";

      if (!Array.isArray(files) || files.length === 0) {
        if (pubDirectory) {
          pubDirectory.innerHTML =
            '<div class="pub-directory-item">Nema dostupnih PDF datoteka u ovoj kategoriji.</div>';
        }
        if (issueSelect) {
          issueSelect.innerHTML =
            '<option value="">Nema dostupnih dokumenata</option>';
        }
        return;
      }

      files.forEach((file, idx) => {
        const displayName = cleanDisplayName(file);

        if (pubDirectory) {
          const dirItem = document.createElement("div");
          dirItem.className =
            "pub-directory-item" + (idx === 0 ? " selected" : "");
          dirItem.dataset.url = file.url;
          dirItem.title = displayName;
          dirItem.innerHTML = `<span>•</span> ${displayName}`;
          dirItem.addEventListener("click", () => selectFlatItem(file.url));
          dirItem.addEventListener("dblclick", () => {
            selectFlatItem(file.url);
            openSelectedPdf();
          });
          pubDirectory.appendChild(dirItem);
        }

        if (issueSelect) {
          const opt = document.createElement("option");
          opt.value = file.url;
          opt.textContent = displayName;
          issueSelect.appendChild(opt);
        }
      });

      if (issueSelect) {
        issueSelect.disabled = false;
        issueSelect.removeAttribute("disabled");
        issueSelect.value = files[0].url;
      }
      setOpenButtonEnabled(true);
    } catch (err) {
      console.error("Greška pri dohvaćanju ravne kategorije:", err);
      if (pubDirectory) {
        pubDirectory.innerHTML =
          '<div class="pub-directory-item">Greška pri učitavanju popisa.</div>';
      }
    }
  }

  async function handleYearChange() {
    if (!currentCategoryObj || !currentPublicationObj || !yearSelect) return;

    const selectedYear = yearSelect.value;
    if (!selectedYear) return;

    if (issueSelect) {
      issueSelect.innerHTML = '<option value="">Učitavanje brojeva...</option>';
      issueSelect.disabled = true;
    }
    setOpenButtonEnabled(false);

    try {
      const url = `/api/archive/${encodeURIComponent(currentCategoryObj.category)}/${encodeURIComponent(currentPublicationObj.name)}/${encodeURIComponent(selectedYear)}`;
      const res = await fetch(url);
      const files = await res.json();

      if (!issueSelect) return;
      issueSelect.innerHTML = "";

      if (!Array.isArray(files) || files.length === 0) {
        issueSelect.innerHTML =
          '<option value="">Nema dostupnih brojeva</option>';
        return;
      }

      files.forEach((file) => {
        const opt = document.createElement("option");
        opt.value = file.url;
        opt.textContent = cleanDisplayName(file);
        issueSelect.appendChild(opt);
      });

      issueSelect.disabled = false;
      issueSelect.removeAttribute("disabled");
      issueSelect.value = files[0].url;
      setOpenButtonEnabled(true);
    } catch (err) {
      console.error("Greška pri dohvaćanju brojeva:", err);
      if (issueSelect) {
        issueSelect.innerHTML =
          '<option value="">Greška pri učitavanju</option>';
      }
    }
  }

  function selectPublication(pubName) {
    if (!currentCategoryObj) return;
    const pubObj = currentCategoryObj.publications.find(
      (p) => p.name === pubName,
    );
    if (!pubObj) return;

    currentPublicationObj = pubObj;

    if (pubSelect) {
      pubSelect.value = pubObj.name;
    }

    if (pubDirectory) {
      pubDirectory.querySelectorAll(".pub-directory-item").forEach((item) => {
        item.classList.toggle("selected", item.dataset.pub === pubObj.name);
      });
    }

    renderInfoBox(pubObj, pubObj.name);

    if (yearSelect) {
      yearSelect.innerHTML = "";
      pubObj.years.forEach((yr) => {
        const opt = document.createElement("option");
        opt.value = yr;
        opt.textContent = yr;
        yearSelect.appendChild(opt);
      });
      yearSelect.disabled = pubObj.years.length === 0;
      if (pubObj.years.length > 0) {
        yearSelect.removeAttribute("disabled");
      }
    }

    handleYearChange();
  }

  function selectCategory(categoryName) {
    const catObj = archiveData.find(
      (c) => c.category.toUpperCase() === categoryName.toUpperCase(),
    );
    if (!catObj) return;

    currentCategoryObj = catObj;
    currentPublicationObj = null;

    document.querySelectorAll(".category-card").forEach((card) => {
      const cardCat =
        card.dataset.category ||
        (card.querySelector(".cat-title")
          ? card.querySelector(".cat-title").textContent.trim()
          : "");
      card.classList.toggle(
        "active",
        cardCat.toUpperCase() === catObj.category.toUpperCase(),
      );
    });

    if (panelTitle) {
      panelTitle.textContent = `Digitalizirana građa – ${catObj.category}`;
    }

    const isFlat = FLAT_CATEGORIES.includes(catObj.category.toUpperCase());

    if (isFlat) {
      if (controlsGrid) controlsGrid.classList.add("compact");
      if (pubFieldGroup) pubFieldGroup.style.display = "none";
      if (yearFieldGroup) yearFieldGroup.style.display = "none";

      const flatPubObj = catObj.publications[0] || null;
      loadFlatCategoryFiles(catObj.category, flatPubObj);
      return;
    }

    if (controlsGrid) controlsGrid.classList.remove("compact");
    if (pubFieldGroup) pubFieldGroup.style.display = "block";
    if (yearFieldGroup) yearFieldGroup.style.display = "block";

    if (pubDirectory) pubDirectory.innerHTML = "";
    if (pubSelect) pubSelect.innerHTML = "";
    if (yearSelect) {
      yearSelect.innerHTML = "";
      yearSelect.disabled = true;
    }
    if (issueSelect) {
      issueSelect.innerHTML = "";
      issueSelect.disabled = true;
    }
    setOpenButtonEnabled(false);

    if (!catObj.publications || catObj.publications.length === 0) {
      if (pubDirectory) {
        pubDirectory.innerHTML =
          '<div class="pub-directory-item">Trenutno nema dostupnih publikacija u ovoj kategoriji.</div>';
      }
      if (pubInfoBox) pubInfoBox.style.display = "none";
      return;
    }

    catObj.publications.forEach((pub, idx) => {
      if (pubDirectory) {
        const item = document.createElement("div");
        item.className = "pub-directory-item" + (idx === 0 ? " selected" : "");
        item.dataset.pub = pub.name;
        item.title = pub.name;
        item.innerHTML = `<span>•</span> ${pub.name}`;
        item.addEventListener("click", () => selectPublication(pub.name));
        pubDirectory.appendChild(item);
      }

      if (pubSelect) {
        const opt = document.createElement("option");
        opt.value = pub.name;
        opt.textContent = pub.name;
        pubSelect.appendChild(opt);
      }
    });

    if (pubSelect) {
      pubSelect.disabled = false;
      pubSelect.removeAttribute("disabled");
    }
    selectPublication(catObj.publications[0].name);
  }

  window.selectCategory = selectCategory;

  if (pubSelect) {
    pubSelect.addEventListener("change", (e) => {
      selectPublication(e.target.value);
    });
  }

  if (yearSelect) {
    yearSelect.addEventListener("change", handleYearChange);
  }

  if (issueSelect) {
    issueSelect.addEventListener("change", (e) => {
      if (
        currentCategoryObj &&
        FLAT_CATEGORIES.includes(currentCategoryObj.category.toUpperCase())
      ) {
        selectFlatItem(e.target.value, true);
      } else {
        setOpenButtonEnabled(Boolean(e.target.value));
      }
    });
  }

  function renderCategoriesAndStats(data) {
    archiveData = data.categories || [];

    const statPubsEl =
      document.getElementById("statPublications") ||
      document.querySelectorAll(".stat-number")[0];
    const statIssuesEl =
      document.getElementById("statIssues") ||
      document.querySelectorAll(".stat-number")[1];

    if (statPubsEl && data.stats) {
      statPubsEl.textContent = data.stats.publications ?? 0;
    }
    if (statIssuesEl && data.stats) {
      statIssuesEl.textContent = data.stats.issues ?? 0;
    }

    if (categoriesGrid) {
      categoriesGrid.innerHTML = "";

      archiveData.forEach((catObj, idx) => {
        const isFlat = FLAT_CATEGORIES.includes(catObj.category.toUpperCase());
        const countText = isFlat
          ? "Pojedinačna izdanja i zbirke"
          : `${catObj.publications.length} publikacija`;

        const card = document.createElement("div");
        card.className = "category-card" + (idx === 0 ? " active" : "");
        card.dataset.category = catObj.category;
        card.innerHTML = `
          <div class="cat-icon">
            ${CATEGORY_ICONS[catObj.category.toUpperCase()] || CATEGORY_ICONS["OSTALA GRAĐA"]}
          </div>
          <div>
            <div class="cat-title">${catObj.category}</div>
            <div class="cat-count">${countText}</div>
          </div>
        `;
        card.addEventListener("click", () => selectCategory(catObj.category));
        categoriesGrid.appendChild(card);
      });
    }

    if (archiveData.length > 0) {
      selectCategory(archiveData[0].category);
    }
  }

  fetch("/api/archive")
    .then((res) => {
      if (!res.ok) throw new Error("Neuspješno dohvaćanje arhive.");
      return res.json();
    })
    .then((data) => renderCategoriesAndStats(data))
    .catch((err) => {
      console.error("Greška pri inicijalizaciji arhive:", err);
      if (pubDirectory) {
        pubDirectory.innerHTML =
          '<div class="pub-directory-item">Greška pri povezivanju sa serverom.</div>';
      }
    });
});
