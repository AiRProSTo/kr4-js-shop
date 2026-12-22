// =================================
// 1. Получение элементов формы
// =================================

const checkoutForm =
  document.querySelector("#checkout-form");

const productSelect =
  document.querySelector("#product-select");

const nameInput =
  document.querySelector("#checkout-name");

const emailInput =
  document.querySelector("#checkout-email");

const phoneInput =
  document.querySelector("#checkout-phone");

const addressInput =
  document.querySelector("#checkout-address");

const consentInput =
  document.querySelector("#checkout-consent");

const checkoutMessage =
  document.querySelector("#checkout-message");

const selectedPrice =
  document.querySelector("#selected-price");

const submitButton =
  checkoutForm.querySelector('[type="submit"]');

// Получение элементов корзины

const checkoutCart =
  document.querySelector("#checkout-cart");

const checkoutCartList =
  document.querySelector("#checkout-cart-list");

const productField =
  document.querySelector("#product-field");

// Определение режима оформления заказа

const orderParams =
  new URLSearchParams(window.location.search);

const isCartMode =
  orderParams.get("mode") === "cart";


// =================================
// 2. Формирование списка товаров
// =================================

function renderProductOptions() {

  products.forEach((product) => {

    const option = document.createElement("option");

    option.value = product.id;

    option.textContent =
      `${product.title} — ${product.price.toLocaleString("ru-RU")} ₽`;

    if (!product.isAvailable) {
      option.disabled = true;
      option.textContent += " (Нет в наличии)";
    }

    productSelect.append(option);

  });
}


// =================================
// 3. Получение выбранного товара
// =================================

function getSelectedProduct() {

  const productId = Number(productSelect.value);

  return products.find((product) => {
    return product.id === productId;
  });

}


// =================================
// 4. Обновление стоимости заказа
// =================================

function updatePrice() {

  const product = getSelectedProduct();

  if (product && product.isAvailable) {

    selectedPrice.textContent =
      `Стоимость заказа: ${product.price.toLocaleString("ru-RU")} ₽`;

  } else {

    selectedPrice.textContent = "Стоимость заказа: 0 ₽";

  }

}


// =================================
// 5. Автоматический выбор товара
// =================================

function selectProductFromURL() {

  const params = new URLSearchParams(window.location.search);

  const productParam = params.get("product");

  // Поддержка старых ссылок из КР №3

  const legacyIds = {
    "akko3098n": 1,
    "akko-3098n": 1,
    "dm4-evo": 4,
    "buds-fe": 7
  };

  const productId = Object.hasOwn(legacyIds, productParam)
    ? legacyIds[productParam]
    : Number(productParam);

  const product = products.find((item) => {
    return item.id === productId;
  });

  if (product && product.isAvailable) {
    productSelect.value = product.id;
  }

  updatePrice();

}


// =================================
// 6. Отображение ошибок
// =================================

function showError(field, errorId, message) {

  const errorElement = document.querySelector(errorId);

  field.classList.add("input-error");

  field.setAttribute("aria-invalid", "true");

  errorElement.textContent = message;

}


// =================================
// 7. Удаление ошибок
// =================================

function clearError(field) {

  const errorId = field.getAttribute("aria-describedby");

  field.classList.remove("input-error");

  field.removeAttribute("aria-invalid");

  if (errorId) {

    const errorElement = document.getElementById(errorId);

    if (errorElement) {
      errorElement.textContent = "";
    }

  }

}


// =================================
// 8. Очистка всех ошибок
// =================================

const formFields = checkoutForm.querySelectorAll(
  "input, select, textarea"
);

function clearAllErrors() {

  formFields.forEach((field) => {
    clearError(field);
  });

}

// =================================
// Отображение состава заказа
// =================================

function renderCheckoutCart() {

  checkoutCart.hidden = false;

  productField.hidden = true;

  productSelect.disabled = true;

  checkoutCartList.replaceChildren();

  if (cart.length === 0) {

    const emptyItem = document.createElement("li");

    emptyItem.textContent = "Ваша корзина пуста.";

    checkoutCartList.append(emptyItem);

    selectedPrice.textContent = "Стоимость заказа: 0 ₽";

    submitButton.disabled = true;

    return;
  }

  cart.forEach((item) => {

    const product = products.find((product) => {
      return product.id === item.id;
    });

    if (!product) {
      return;
    }

    const listItem = document.createElement("li");

    listItem.classList.add("checkout-cart__item");

    const subtotal = product.price * item.quantity;

    listItem.textContent =
      `${product.title} — ${item.quantity} шт. — ` +
      `${subtotal.toLocaleString("ru-RU")} ₽`;

    checkoutCartList.append(listItem);

  });

  selectedPrice.textContent =
    `Стоимость заказа: ${calculateTotal()
      .toLocaleString("ru-RU")} ₽`;

  submitButton.disabled = false;
}


// =================================
// 9. Валидация формы
// =================================

function validateForm() {

  let isValid = true;

  clearAllErrors();

  // Проверка товара или корзины

if (isCartMode) {

  if (cart.length === 0) {

    renderCheckoutCart();

    isValid = false;

  }

} else {

  const product = getSelectedProduct();

  if (!product || !product.isAvailable) {

    showError(
      productSelect,
      "#product-error",
      "Выберите товар, который есть в наличии."
    );

    isValid = false;

  }

}

  // Проверка имени

  if (nameInput.value.trim().length < 2) {

    showError(
      nameInput,
      "#name-error",
      "Имя должно содержать не менее двух символов."
    );

    isValid = false;
  }

  // Проверка электронной почты

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (
    !emailPattern.test(emailInput.value.trim()) ||
    !emailInput.validity.valid
  ) {

    showError(
      emailInput,
      "#email-error",
      "Введите корректный адрес электронной почты."
    );

    isValid = false;
  }

  // Проверка телефона

  const phonePattern = /^(\+7|8)[0-9]{10}$/;

  if (!phonePattern.test(phoneInput.value.trim())) {

    showError(
      phoneInput,
      "#phone-error",
      "Введите телефон в формате +79991234567 или 89991234567."
    );

    isValid = false;
  }

  // Проверка адреса

  if (addressInput.value.trim().length < 5) {

    showError(
      addressInput,
      "#address-error",
      "Укажите адрес доставки не короче пяти символов."
    );

    isValid = false;
  }

  // Проверка согласия

  if (!consentInput.checked) {

    showError(
      consentInput,
      "#consent-error",
      "Необходимо подтвердить согласие."
    );

    isValid = false;
  }

  return isValid;

}


// =================================
// 10. Обработка отправки формы
// =================================

checkoutForm.addEventListener("submit", (event) => {

  event.preventDefault();

  checkoutMessage.hidden = true;

  if (!validateForm()) {

    const firstError =
      checkoutForm.querySelector(".input-error");

    if (firstError) {
      firstError.focus();
    }

    return;
  }

  const customerName = nameInput.value.trim();

  let message = "";

  // Оформление заказа из корзины

  if (isCartMode) {

    const total = calculateTotal();

    const quantity = cart.reduce((sum, item) => {
      return sum + item.quantity;
    }, 0);

    message =
      `${customerName}, заказ успешно подготовлен! ` +
      `Количество товаров: ${quantity}. ` +
      `Общая стоимость: ${total.toLocaleString("ru-RU")} ₽. ` +
      `Демонстрационный режим.`;

    // Очистка корзины после оформления

    cart = [];

    saveCart();

    renderCheckoutCart();

  } else {

    // Оформление одного товара

    const product = getSelectedProduct();

    message =
      `${customerName}, заявка успешно подготовлена! ` +
      `Товар: ${product.title}. ` +
      `Стоимость: ${product.price.toLocaleString("ru-RU")} ₽. ` +
      `Демонстрационный режим.`;

  }

  checkoutForm.reset();

  checkoutMessage.textContent = message;

  checkoutMessage.hidden = false;

  checkoutMessage.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });

});

// =================================
// 11. Очистка формы
// =================================

checkoutForm.addEventListener("reset", () => {

  clearAllErrors();

  checkoutMessage.hidden = true;

  if (isCartMode) {

    renderCheckoutCart();

  } else {

    selectedPrice.textContent = "Стоимость заказа: 0 ₽";

  }

});

// =================================
// 12. Обработка изменения полей
// =================================

formFields.forEach((field) => {

  field.addEventListener("input", () => {

    clearError(field);

    checkoutMessage.hidden = true;

  });

  field.addEventListener("change", () => {

    clearError(field);

    checkoutMessage.hidden = true;

  });

});

productSelect.addEventListener("change", updatePrice);

// =================================
// 13. Инициализация страницы
// =================================

if (isCartMode) {

  renderCheckoutCart();

  window.addEventListener("pageshow", () => {
    renderCheckoutCart();
  });

} else {

  renderProductOptions();

  selectProductFromURL();

  submitButton.disabled = false;

}