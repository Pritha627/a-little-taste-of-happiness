
let basket = [];

export function addToBasket(food) {
    if (basket.some(item => item.id === food.id)) {
        return false;
    }

    basket.push(food);
    updateBasket();
    return true;
}

export function updateBasket() {
    const count = document.getElementById("basket-count");
    const content = document.getElementById("basket-content");

    count.textContent = basket.length;

    if (!basket.length) {
        content.innerHTML = `
            <p class="empty">
                Your basket is waiting for its first treat! 🍓
            </p>
        `;
        return;
    }

    content.innerHTML = basket.map(food => `
        <div class="food-option">
            ${food.emoji} ${food.name}
            <small style="display:block;font-weight:400">
                From ${food.shop}
            </small>
        </div>
    `).join("");
}

export function getBasket() {
    return [...basket];
}
