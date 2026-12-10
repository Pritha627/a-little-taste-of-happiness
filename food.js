
export function renderDestinations(destinations, onVisit) {
    const container = document.getElementById("destination-list");

    container.innerHTML = "";

    destinations.forEach(destination => {
        const card = document.createElement("button");

        card.className = "destination-card";

        card.innerHTML = `
            <div class="emoji">${destination.emoji}</div>
            <h3>${destination.name}</h3>
            <p>${destination.description}</p>
            <span class="visit">EXPLORE SHOP →</span>
        `;

        card.addEventListener("click", () => {
            onVisit(destination);
        });

        container.appendChild(card);
    });
}

export function openFoodShop(destination, onCollect) {
    const modal = document.getElementById("food-modal");
    const content = document.getElementById("food-content");

    content.innerHTML = `
        <p class="eyebrow">${destination.country}</p>
        <h2>${destination.emoji} ${destination.name}</h2>
        <p>${destination.description}</p>
        <h3 style="margin:20px 0 10px;">Today's delicious menu</h3>

        <div id="shop-menu"></div>
    `;

    const menu = document.getElementById("shop-menu");

    destination.foods.forEach(food => {
        const item = document.createElement("button");

        item.className = "food-option";

        item.innerHTML = `
            <div style="font-size:25px">${food.emoji}</div>
            <div style="flex:1">
                <strong>${food.name}</strong>
                <p style="font-size:12px;font-weight:400">
                    ${food.description}
                </p>
            </div>
            <span>＋</span>
        `;

        item.addEventListener("click", () => {
            onCollect({
                ...food,
                shop: destination.name
            });

            item.querySelector("span").textContent = "✓";
            item.disabled = true;
            item.style.opacity = "0.6";
        });

        menu.appendChild(item);
    });

    modal.classList.remove("hidden");
}
