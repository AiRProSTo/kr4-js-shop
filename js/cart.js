// =================================
// 1. Настройки корзины и промокода
// =================================

const CART_KEY = "shopProjectCart";
const PROMO_KEY = "shopProjectPromo";

const PROMO_CODE = "MIREA10";
const DISCOUNT_PERCENT = 10;


// =================================
// 2. Загрузка корзины из localStorage
// =================================

function loadCart() {

  try {

    const savedCart = localStorage.getItem(CART_KEY);

    const items = savedCart ? JSON.parse(savedCart) : [];

    if (!Array.isArray(items)) {
      return [];
    }

    return items.filter((item) => {

      return item &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0 &&
        products.some((product) => {
          return product.id === item.id && product.isAvailable;
        });

    });

  } catch {

    return [];

  }

}

let cart = loadCart();


// =================================
// 3. Загрузка и сохранение промокода
// =================================

function loadPromo() {

  try {

    return cart.length > 0 &&
      localStorage.getItem(PROMO_KEY) === PROMO_CODE;

  } catch {

    return false;

  }

}

let promoApplied = loadPromo();


function savePromo() {

  try {

    if (promoApplied) {

      localStorage.setItem(PROMO_KEY, PROMO_CODE);

    } else {

      localStorage.removeItem(PROMO_KEY);

    }

  } catch {

    showCartMessage(
      "Не удалось сохранить состояние промокода."
    );

  }

}


// =================================
// 4. Сохранение корзины
// =================================

function saveCart() {

  if (cart.length === 0) {

    promoApplied = false;

    savePromo();

  }

  try {

    localStorage.setItem(CART_KEY, JSON.stringify(cart));

  } catch {

    showCartMessage(
      "Не удалось сохранить корзину в браузере."
    );

  }

  updateCartCount();

}


// =================================
// 5. Счётчик товаров
// =================================

function updateCartCount() {

  const counters = document.querySelectorAll(".cart-count");

  const quantity = cart.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  counters.forEach((counter) => {
    counter.textContent = quantity;
  });

}


// =================================
// 6. Вывод сообщений
// =================================

function showCartMessage(message) {

  const messageElement =
    document.querySelector("#cart-message");

  if (!messageElement) {
    return;
  }

  messageElement.textContent = message;
  messageElement.hidden = false;

}


// =================================
// 7. Добавление товара
// =================================

function addToCart(productId) {

  const product = products.find((item) => {
    return item.id === productId;
  });

  if (!product || !product.isAvailable) {
    return;
  }

  const existingItem = cart.find((item) => {
    return item.id === productId;
  });

  if (existingItem) {

    existingItem.quantity++;

  } else {

    cart.push({
      id: productId,
      quantity: 1
    });

  }

  showCartMessage(
    `${product.title} добавлен в корзину.`
  );

  saveCart();

}


// =================================
// 8. Удаление товара
// =================================

function removeFromCart(productId) {

  cart = cart.filter((item) => {
    return item.id !== productId;
  });

  showCartMessage("Товар удалён из корзины.");

  saveCart();

  renderCart();

}


// =================================
// 9. Изменение количества
// =================================

function changeQuantity(productId, amount) {

  const item = cart.find((item) => {
    return item.id === productId;
  });

  if (!item) {
    return;
  }

  item.quantity += amount;

  if (item.quantity <= 0) {

    removeFromCart(productId);

    return;
  }

  showCartMessage("Количество товара изменено.");

  saveCart();

  renderCart();

}


// =================================
// 10. Расчёт стоимости и скидки
// =================================

// Стоимость без скидки

function calculateSubtotal() {

  return cart.reduce((total, item) => {

    const product = products.find((product) => {
      return product.id === item.id;
    });

    if (!product) {
      return total;
    }

    return total + product.price * item.quantity;

  }, 0);

}


// Размер скидки

function calculateDiscount() {

  if (!promoApplied) {
    return 0;
  }

  return Math.round(
    calculateSubtotal() * DISCOUNT_PERCENT
  ) / 100;

}


// Итоговая стоимость

function calculateTotal() {

  return Math.round(
    (calculateSubtotal() - calculateDiscount()) * 100
  ) / 100;

}


// =================================
// 11. Создание кнопок корзины
// =================================

function createCartButton(text, action, product) {

  const button = document.createElement("button");

  button.type = "button";

  button.classList.add("button");

  button.textContent = text;

  button.dataset.action = action;

  button.dataset.id = product.id;

  const labels = {
    increase: "Увеличить количество",
    decrease: "Уменьшить количество",
    remove: "Удалить"
  };

  button.setAttribute(
    "aria-label",
    `${labels[action]} ${product.title}`
  );

  return button;

}


// =================================
// 12. Отображение корзины
// =================================

function renderCart() {

  const container = document.querySelector("#cart-items");

  const emptyMessage = document.querySelector("#cart-empty");

  const summary = document.querySelector("#cart-summary");

  const totalElement = document.querySelector("#cart-total");

  const quantityElement =
    document.querySelector("#cart-quantity");

  if (!container) {
    return;
  }

  container.replaceChildren();

  emptyMessage.hidden = cart.length !== 0;

  summary.hidden = cart.length === 0;

  cart.forEach((item) => {

    const product = products.find((product) => {
      return product.id === item.id;
    });

    if (!product) {
      return;
    }

    const card = document.createElement("article");

    card.classList.add("cart-item");

    // Изображение товара

    const image = document.createElement("img");

    image.src = product.image;
    image.alt = product.title;

    image.classList.add("cart-item__image");

    // Информация о товаре

    const content = document.createElement("div");

    content.classList.add("cart-item__content");

    const title = document.createElement("h2");

    title.textContent = product.title;

    const price = document.createElement("p");

    price.textContent =
      `Цена: ${product.price.toLocaleString("ru-RU")} ₽`;

    const subtotal = document.createElement("p");

    subtotal.classList.add("product-card__price");

    subtotal.textContent =
      `Сумма: ${(product.price * item.quantity)
        .toLocaleString("ru-RU")} ₽`;

    // Управление количеством

    const controls = document.createElement("div");

    controls.classList.add("cart-item__controls");

    const decreaseButton =
      createCartButton("−", "decrease", product);

    const increaseButton =
      createCartButton("+", "increase", product);

    const removeButton =
      createCartButton("Удалить", "remove", product);

    const quantity = document.createElement("span");

    quantity.textContent = item.quantity;

    controls.append(
      decreaseButton,
      quantity,
      increaseButton,
      removeButton
    );

    content.append(
      title,
      price,
      subtotal,
      controls
    );

    card.append(image, content);

    container.append(card);

  });

  // Общая стоимость

  totalElement.textContent =
    `Общая стоимость: ${calculateTotal()
      .toLocaleString("ru-RU")} ₽`;

  // Общее количество

  const totalQuantity = cart.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  quantityElement.textContent =
    `Количество товаров: ${totalQuantity}`;

  updatePromoDisplay();

}


// =================================
// 13. Обработчики событий
// =================================

document.addEventListener("click", (event) => {

  const addButton =
    event.target.closest("[data-add-to-cart]");

  if (addButton) {

    const productId = Number(addButton.dataset.addToCart);

    addToCart(productId);

    return;
  }

  const button =
    event.target.closest("#cart-items [data-action]");

  if (!button) {
    return;
  }

  const productId = Number(button.dataset.id);

  const action = button.dataset.action;

  if (action === "increase") {
    changeQuantity(productId, 1);
  }

  if (action === "decrease") {
    changeQuantity(productId, -1);
  }

  if (action === "remove") {
    removeFromCart(productId);
  }

});


// =================================
// 14. Полная очистка корзины
// =================================

const clearCartButton = document.querySelector("#clear-cart");

if (clearCartButton) {

  clearCartButton.addEventListener("click", () => {

    cart = [];

    showCartMessage("Корзина очищена.");

    saveCart();

    renderCart();

  });

}


// =================================
// 15. Работа с промокодами
// =================================

const promoInput =
  document.querySelector("#promo-input");

const applyPromoButton =
  document.querySelector("#apply-promo");

const removePromoButton =
  document.querySelector("#remove-promo");

const promoMessage =
  document.querySelector("#promo-message");


// Применение промокода

function applyPromo() {

  const enteredCode =
    promoInput.value.trim().toUpperCase();

  if (enteredCode === "") {

    promoMessage.textContent =
      "Введите промокод.";

    promoMessage.className =
      "promo__message promo__message--error";

    return;
  }

  if (enteredCode !== PROMO_CODE) {

    promoMessage.textContent =
      "Промокод недействителен.";

    promoMessage.className =
      "promo__message promo__message--error";

    return;
  }

  promoApplied = true;

  savePromo();

  renderCart();

}


// Отмена промокода

function removePromo() {

  promoApplied = false;

  savePromo();

  promoInput.value = "";

  renderCart();

}


// Обновление интерфейса промокода

function updatePromoDisplay() {

  if (!promoInput) {
    return;
  }

  const originalPrice =
    document.querySelector("#cart-original-price");

  const discountElement =
    document.querySelector("#cart-discount");

  promoInput.disabled = promoApplied;

  applyPromoButton.hidden = promoApplied;

  removePromoButton.hidden = !promoApplied;

  originalPrice.hidden = !promoApplied;

  discountElement.hidden = !promoApplied;

  if (promoApplied) {

    promoInput.value = PROMO_CODE;

    promoMessage.textContent =
      `Промокод применён. Скидка ${DISCOUNT_PERCENT}%.`;

    promoMessage.className =
      "promo__message promo__message--success";

    originalPrice.textContent =
      `Стоимость без скидки: ${calculateSubtotal()
        .toLocaleString("ru-RU")} ₽`;

    discountElement.textContent =
      `Ваша скидка: ${calculateDiscount()
        .toLocaleString("ru-RU")} ₽`;

  } else {

    promoInput.value = "";

    promoMessage.textContent = "";

    promoMessage.className = "promo__message";

  }

}


// =================================
// 16. Обработчики событий промокода
// =================================

if (applyPromoButton && removePromoButton && promoInput) {

  applyPromoButton.addEventListener("click", applyPromo);

  removePromoButton.addEventListener("click", removePromo);

  promoInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

      event.preventDefault();

      applyPromo();

    }

  });

}


// =================================
// 17. Инициализация
// =================================

updateCartCount();

renderCart();

window.addEventListener("pageshow", () => {

  cart = loadCart();

  promoApplied = loadPromo();

  updateCartCount();

  renderCart();

});