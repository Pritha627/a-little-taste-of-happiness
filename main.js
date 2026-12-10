
import { destinations } from "./destinations.js";
import { createWorld } from "./world.js";
import { renderDestinations, openFoodShop } from "./food.js";
import { addToBasket, updateBasket, getBasket } from "./basket.js";
import { setupMusic } from "./music.js";
import { openLetter } from "./letter.js";

const welcomeScreen = document.getElementById("welcome-screen");
const gameContainer = document.getElementById("game-container");
const playButton = document.getElementById("play-button");

const mapButton = document.getElementById("map-button");
const basketButton = document.getElementById("basket-button");
const musicButton = document.getElementById("music-button");

const mapModal = document.getElementById("map-modal");
const mapContent = document.getElementById("map-content");
const basketModal = document.getElementById("basket-modal");
const basketContent = document.getElementById("basket-content");

const loading = document.getElementById("loading");
const destinationMenu = document.querySelector(".destination-menu");

let visitedDestinations = new Set();
let worldStarted = false;

setupMusic(musicButton);

// ---------- START ADVENTURE ----------

playButton.addEventListener("click", () => {
    welcomeScreen.classList.add("hidden");
    gameContainer.classList.remove("hidden");

    if (!worldStarted) {
        worldStarted = true;
        startWorld();
    }

    showFlowerBurst();
});

function startWorld() {
    loading.classList.remove("hidden");

    createWorld(gameContainer, destinations, visitDestination);

    loading.classList.add("hidden");
    renderDestinations(destinations, visitDestination);
}

// ---------- VISIT A DESTINATION ----------

function visitDestination(destination) {
    if (!destination) return;

    visitedDestinations.add(destination.id);

    openFoodShop(destination, food => {
        addToBasket(food);
        updateBasket();
        checkAdventureCompletion();
    });

    checkAdventureCompletion();
}

// ---------- MAP ----------

function showMap() {
    mapModal.classList.remove("hidden");
    backButton.style.display = "block";

    mapContent.innerHTML = `
        <h2>🗺️ Your Little World</h2>
        <p>Places you've discovered on your journey.</p>
        ${destinations.map(destination => `
            <button class="map-option" data-destination="${destination.id}">
                ${destination.emoji} ${destination.name}
                ${visitedDestinations.has(destination.id) ? " ✓" : " ○"}
            </button>
        `).join("")}
        <p>${visitedDestinations.size} of ${destinations.length} places discovered.</p>
    `;

    mapContent.querySelectorAll(".map-option").forEach(button => {
        button.addEventListener("click", () => {
            const destination = destinations.find(
                item => item.id === button.dataset.destination
            );

            mapModal.classList.add("hidden");
            visitDestination(destination);
        });
    });
}

mapButton.addEventListener("click", showMap);

// ---------- BASKET ----------

function showBasket() {
    basketModal.classList.remove("hidden");
    backButton.style.display = "block";

    const basket = getBasket();

    basketContent.innerHTML = `
        <h2>🧺 Your Little Basket</h2>
        <p>A collection of delicious memories.</p>
        ${basket.length === 0
            ? "<p>Your basket is waiting for its first treat! 🌷</p>"
            : basket.map(food => `
                <div class="food-option">
                    ${food.emoji} <strong>${food.name}</strong>
                </div>
            `).join("")
        }
    `;
}

basketButton.addEventListener("click", showBasket);

// ---------- EXTRA MENU BUTTONS ----------

document.getElementById("extra-map")?.addEventListener("click", showMap);

document.getElementById("extra-basket")?.addEventListener("click", showBasket);

document.getElementById("extra-sweets")?.addEventListener("click", () => {
    const sweetDestination = destinations.find(destination =>
        /cloud|sweet|dessert/i.test(
            destination.id + " " + destination.name
        )
    );

    if (sweetDestination) {
        visitDestination(sweetDestination);
    } else {
        alert("A little sweetness is waiting in your adventure! 🍰");
    }
});

document.getElementById("extra-music")?.addEventListener("click", () => {
    musicButton.click();
});

document.getElementById("extra-letter")?.addEventListener("click", () => {
    if (visitedDestinations.size === destinations.length) {
        openLetter();
    } else {
        alert("Discover all six places first to unlock your little surprise! 💌");
    }
});

// ---------- BACK TO ADVENTURE ----------

const backButton = document.createElement("button");
backButton.id = "back-to-adventure";
backButton.className = "back-adventure";
backButton.innerHTML = "🌸 Back to Adventure";
backButton.style.display = "none";
document.body.appendChild(backButton);

backButton.addEventListener("click", () => {
    document.querySelectorAll(".modal").forEach(modal => {
        modal.classList.add("hidden");
    });

    backButton.style.display = "none";
    destinationMenu?.classList.remove("hidden");

    showFlowerBurst();
});

// ---------- HEART AND ASCII FLOWERS ----------

function showFlowerBurst() {
    const decorations = [
        "♡",
        "  .-.",
        " (   )",
        "  `-'",
        "  @..@",
        " (----)",
        " ( >__ )",
        "  ^^",
        "✿",
        "❀",
        "♡"
    ];

    const directions = [
        [-160, -120],
        [120, -150],
        [-200, 50],
        [190, 90],
        [-80, 170],
        [80, 190],
        [0, -210],
        [0, 210],
        [-240, -40],
        [240, -50],
        [0, 0]
    ];

    decorations.forEach((decoration, index) => {
        const flower = document.createElement("div");
        flower.className = "flower-burst";
        flower.textContent = decoration;

        flower.style.setProperty("--move-x", directions[index][0] + "px");
        flower.style.setProperty("--move-y", directions[index][1] + "px");

        document.body.appendChild(flower);

        setTimeout(() => flower.remove(), 1800);
    });
}

// ---------- LETTER UNLOCK ----------

function checkAdventureCompletion() {
    if (
        visitedDestinations.size === destinations.length &&
        !document.getElementById("letter-button")
    ) {
        const button = document.createElement("button");

        button.id = "letter-button";
        button.textContent = "💌 Open Your Surprise Letter";

        button.className = "explore-button letter-unlock";

        button.addEventListener("click", openLetter);

        document.body.appendChild(button);

        showFlowerBurst();
    }
}

// ---------- CLOSE MODALS ----------

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        button.closest(".modal")?.classList.add("hidden");

        backButton.style.display = "none";

        showFlowerBurst();
    });
});
