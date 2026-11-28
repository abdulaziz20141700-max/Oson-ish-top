
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const jobQuery = $("#jobQuery");
const regionSelect = $("#regionSelect");
const toast = $("#toast");

const SOURCES = {
  hh: {
    name: "HeadHunter",
    url: "https://hh.uz/vacancies"
  },
  olx: {
    name: "OLX Ish",
    url: "https://www.olx.uz/rabota/"
  },
  national: {
    name: "Milliy vakansiyalar bazasi",
    url: "https://ish.mehnat.uz/"
  },
  argos: {
    name: "ARGOS",
    url: "https://vacancy.argos.uz/"
  },
  ishkop: {
    name: "Ishkop",
    url: "https://ishkop.uz/"
  },
  ishbor: {
    name: "ISH-BOR",
    url: "https://ish-bor.uz/"
  }
};






function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}






function makeSearchUrl(key, query, region, type) {

  const searchWords = [
    query,
    region,
    type === "remote" ? "masofaviy" : "",
    type === "part" ? "yarim stavka" : "",
    type === "full" ? "to'liq stavka" : ""
  ].filter(Boolean).join(" ");

  const encoded = encodeURIComponent(searchWords);

  if (key === "hh") {
    return `https://hh.uz/search/vacancy?text=${encoded}`;
  }

  if (key === "olx") {
    return `https://www.olx.uz/rabota/q-${encodeURIComponent(
      searchWords.replace(/\s+/g, "-")
    )}/`;
  }

  return SOURCES[key].url;
}










function runSearch(query, region, type) {

  const cleanQuery = query.trim();
  const cleanRegion = region.trim();

  if (!cleanQuery && !cleanRegion && !type) {
    showToast("Avval kasb yoki hududni tanlang.");
    jobQuery.focus();
    return;
  }

  const title = [
    cleanQuery || "Barcha vakansiyalar",
    cleanRegion
  ].filter(Boolean).join(" • ");

  $("#searchResultTitle").textContent = title;

  $("#searchResultText").textContent =
    "Tanlangan so‘z va hudud bo‘yicha quyidagi platformalarda qidirishingiz mumkin.";

  const actions = $("#resultActions");
  actions.innerHTML = "";

  ["hh", "olx", "national", "ishkop"].forEach(key => {

    const link = document.createElement("a");

    link.href = makeSearchUrl(
      key,
      cleanQuery,
      cleanRegion,
      type
    );

    link.target = "_blank";
    link.rel = "noopener noreferrer";

    link.textContent = SOURCES[key].name + " ↗";

    actions.appendChild(link);
  });

  $("#searchResult").hidden = false;

  $("#searchResult").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}






$("#searchForm").addEventListener("submit", function(event) {

  event.preventDefault();

  runSearch(
    jobQuery.value,
    regionSelect.value,
    ""
  );

});







$$("[data-query]").forEach(button => {

  button.addEventListener("click", () => {

    jobQuery.value = button.dataset.query;

    runSearch(
      jobQuery.value,
      regionSelect.value,
      ""
    );

  });

});






$$(".career-card").forEach(card => {

  card.addEventListener("click", () => {

    jobQuery.value = card.dataset.query;

    runSearch(
      jobQuery.value,
      regionSelect.value,
      ""
    );

  });

});






$$(".region-card").forEach(card => {

  card.addEventListener("click", () => {

    $$(".region-card").forEach(item => {
      item.classList.remove("selected");
    });

    card.classList.add("selected");

    const region = card.dataset.region;

    sourceRegion.value = region;

    regionSelect.value =
      region === "Toshkent"
        ? "Toshkent shahri"
        : region;

    jobQuery.value = "";

    runSearch("", region, "");

    $("#mapLink").href =
      `https://www.google.com/maps/search/jobs+in+${encodeURIComponent(
        region + ", Uzbekistan"
      )}/`;

  });

});





const sourceRegion = $("#sourceRegion");
const sourceType = $("#sourceType");
const sourceSearch = $("#sourceSearch");

$("#applySourceFilters").addEventListener("click", () => {

  runSearch(
    sourceSearch.value,
    sourceRegion.value,
    sourceType.value
  );

});






sourceSearch.addEventListener("keydown", event => {

  if (event.key === "Enter") {

    runSearch(
      sourceSearch.value,
      sourceRegion.value,
      sourceType.value
    );

  }

});





$("#mobileMenu").addEventListener("click", () => {

  const nav = $("#mainNav");

  nav.classList.toggle("open");

  $("#mobileMenu").setAttribute(
    "aria-expanded",
    nav.classList.contains("open") ? "true" : "false"
  );

});

// Menyu bosilganda yopiladi
$$("#mainNav a").forEach(link => {

  link.addEventListener("click", () => {

    $("#mainNav").classList.remove("open");

  });

});






const savedSourcesKey = "ishtop_saved_sources";

function getSavedSources() {

  try {

    return JSON.parse(
      localStorage.getItem(savedSourcesKey) || "[]"
    );

  } catch {

    return [];

  }

}

function saveSource(key) {

  const saved = getSavedSources();

  if (!saved.includes(key)) {

    saved.push(key);

    localStorage.setItem(
      savedSourcesKey,
      JSON.stringify(saved)
    );

    showToast(SOURCES[key].name + " saqlandi.");

  } else {

    localStorage.setItem(
      savedSourcesKey,
      JSON.stringify(
        saved.filter(item => item !== key)
      )
    );

    showToast(SOURCES[key].name + " saqlanganlardan olindi.");

  }

}



$$(".source-card").forEach(card => {

  const key = card.dataset.source;

  const meta = card.querySelector(".source-meta");

  const button = document.createElement("button");

  button.type = "button";

  button.className = "save-source";

  button.style.cssText = `
    border:0;
    background:transparent;
    color:#07864f;
    font-size:9px;
    font-weight:800;
    cursor:pointer;
    padding:8px 0 0;
  `;

  function updateButton() {

    button.textContent = getSavedSources().includes(key)
      ? "♥ Saqlangan"
      : "♡ Saqlash";

  }

  updateButton();

  button.addEventListener("click", () => {

    saveSource(key);

    updateButton();

  });

  meta.insertAdjacentElement("afterend", button);

});


$("#year").textContent = new Date().getFullYear();

console.log("IshTop.uz muvaffaqiyatli ishga tushdi!");
