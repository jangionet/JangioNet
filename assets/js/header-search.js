const searchInput = document.getElementById("header-search");
const resultsBox = document.getElementById("header-search-results");

let searchPages = [];
let searchLoaded = false;

async function loadSearchIndex() {
    if (searchLoaded) return;

    const response = await fetch("/index.json");
    searchPages = await response.json();
    searchLoaded = true;
}

function normalize(text) {
    return text.toLowerCase();
}

function searchHeader(query) {
    const clean = normalize(query.trim());

    if (!clean) {
        resultsBox.hidden = true;
        resultsBox.innerHTML = "";
        return;
    }

    const matches = searchPages.filter((page) => {
        const title = normalize(page.title);
        const description = normalize(page.description || "");
        const content = normalize(page.content || "");

        return (
            title.includes(clean) ||
            description.includes(clean) ||
            content.includes(clean)
        );
    });

    if (matches.length === 0) {
        resultsBox.innerHTML = "<p class='header-search-empty'>No results</p>";
        resultsBox.hidden = false;
        return;
    }

    resultsBox.innerHTML = matches
    .slice(0, 8)
    .map(
        (page) => `
        <a class="header-search-result" href="${page.url}">
        <span class="header-search-type">${page.type}</span>
        <span class="header-search-title">${page.title}</span>
        </a>
        `
    )
    .join("");

    resultsBox.hidden = false;
}

searchInput.addEventListener("input", async () => {
    await loadSearchIndex();
    searchHeader(searchInput.value);
});

searchInput.addEventListener("focus", async () => {
    await loadSearchIndex();

    if (searchInput.value.trim()) {
        searchHeader(searchInput.value);
    }
});

document.addEventListener("click", (event) => {
    if (!event.target.closest(".header-search")) {
        resultsBox.hidden = true;
    }
});

searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;

    const firstResult = resultsBox.querySelector(".header-search-result");

    if (firstResult) {
        window.location.href = firstResult.getAttribute("href");
    }
});
