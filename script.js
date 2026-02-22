let currentId = 1;
let currentRegion = null;

/* =========================
   CERCA POKEMON
========================= */
async function searchPokemon(idOrName) {
  const value = idOrName || document.getElementById("input").value.toLowerCase();
  if (!value) return;

  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${value}`);
    if (!response.ok) throw new Error("Not found");

    const data = await response.json();
    currentId = data.id;

    document.getElementById("name").textContent =
      `#${data.id} - ${data.name.toUpperCase()}`;

    const types = data.types.map(t => t.type.name);
    document.getElementById("type").textContent =
      "Tipo: " + types.join(", ");

    document.getElementById("image").src =
      data.sprites.other["official-artwork"].front_default;

    changeCardColor(types[0]);
    renderStats(data.stats);
    updateFavButton();

  } catch (error) {
    alert("Pokemon non trovato!");
  }
}

/* =========================
   STATISTICHE
========================= */
function renderStats(stats) {
  const statsDiv = document.getElementById("stats");
  statsDiv.innerHTML = "";

  stats.forEach(stat => {
    const statValue = stat.base_stat;

    statsDiv.innerHTML += `
      <div class="stat">
        <small>${stat.stat.name.toUpperCase()} - ${statValue}</small>
        <div class="bar">
          <div class="fill" style="width:${statValue}%"></div>
        </div>
      </div>
    `;
  });
}

/* =========================
   NAVIGAZIONE
========================= */
function nextPokemon() {
  const card = document.getElementById("card");

  card.classList.add("slide-out-left");

  setTimeout(() => {
    currentId++;
    checkRegionLimit("next");
    searchPokemon(currentId);

    card.classList.remove("slide-out-left");
    card.classList.add("slide-in-right");

    setTimeout(() => {
      card.classList.remove("slide-in-right");
    }, 300);
  }, 300);
}

function prevPokemon() {
  if (currentId <= 1) return;

  const card = document.getElementById("card");

  card.classList.add("slide-out-right");

  setTimeout(() => {
    currentId--;
    checkRegionLimit("prev");
    searchPokemon(currentId);

    card.classList.remove("slide-out-right");
    card.classList.add("slide-in-left");

    setTimeout(() => {
      card.classList.remove("slide-in-left");
    }, 300);
  }, 300);
}

/* =========================
   COLORE DINAMICO
========================= */
function changeCardColor(type) {
  const card = document.getElementById("card");

  const colors = {
    fire: "#e84118",
    water: "#0097e6",
    grass: "#4cd137",
    electric: "#fbc531",
    psychic: "#9c88ff",
    ice: "#00a8ff",
    dragon: "#8c7ae6",
    dark: "#353b48",
    fairy: "#ff9ff3",
    normal: "#7f8fa6",
    fighting: "#c23616",
    poison: "#8e44ad",
    ground: "#e1b12c",
    flying: "#74b9ff",
    bug: "#44bd32",
    rock: "#8c7ae6",
    ghost: "#273c75",
    steel: "#718093"
  };

  card.style.background = colors[type] || "#2f3640";
}

/* =========================
   PREFERITI
========================= */
function toggleFavorite() {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  if (favorites.includes(currentId)) {
    favorites = favorites.filter(id => id !== currentId);
  } else {
    favorites.push(currentId);
  }

  localStorage.setItem("favorites", JSON.stringify(favorites));
  updateFavButton();
}

function updateFavButton() {
  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  const btn = document.getElementById("favBtn");

  if (favorites.includes(currentId)) {
    btn.textContent = "💔 Rimuovi dai preferiti";
  } else {
    btn.textContent = "❤️ Aggiungi ai preferiti";
  }
}

function showFavorites() {
  document.getElementById("favoritesList").classList.remove("hidden");

  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  const list = document.getElementById("favoritesList");
  list.innerHTML = "";

  if (favorites.length === 0) {
    list.innerHTML = "<p>Nessun preferito</p>";
    return;
  }

  favorites.forEach(id => {
    list.innerHTML += `
      <div onclick="searchPokemon(${id}); showPokedex()">
        Pokémon #${id}
      </div>
    `;
  });
}

function showPokedex() {
  document.getElementById("favoritesList").classList.add("hidden");
}

/* =========================
   REGIONI
========================= */
function filterByRegion() {
  const region = document.getElementById("regionSelect").value;

  const regions = {
    kanto: [1, 151],
    johto: [152, 251],
    hoenn: [252, 386],
    sinnoh: [387, 493],
    unova: [494, 649],
    kalos: [650, 721],
    alola: [722, 809],
    galar: [810, 905],
    paldea: [906, 1025]
  };

  if (region === "all") {
    currentRegion = null;
    return;
  }

  currentRegion = regions[region];
  currentId = currentRegion[0];
  searchPokemon(currentId);
}

function checkRegionLimit(direction) {
  if (!currentRegion) return;

  const [start, end] = currentRegion;

  if (currentId < start) currentId = start;
  if (currentId > end) currentId = end;
}