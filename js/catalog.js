// =================================
// 1. Получение элементов страницы
// =================================

const productsContainer =
  document.querySelector("#products-container");

const searchInput =
  document.querySelector("#search-input");

const categoryFilter =
  document.querySelector("#category-filter");

const sortSelect =
  document.querySelector("#sort-select");

const availableFilter =
  document.querySelector("#available-filter");

const resetButton =
  document.querySelector("#reset-filters");

const productsCount =
  document.querySelector("#products-count");

const emptyMessage =
  document.querySelector("#empty-message");


// =================================
// 2. Элементы модального окна
// =================================

const productDialog =
  document.querySelector("#product-dialog");

const dialogTitle =
  document.querySelector("#dialog-title");

const dialogImage =
  document.querySelector("#dialog-image");

const dialogDescription =
  document.querySelector("#dialog-description");

const dialogPrice =
  document.querySelector("#dialog-price");

const dialogAvailability =
  document.querySelector("#dialog-availability");

const dialogOrder =
  document.querySelector("#dialog-order");

const closeDialogButton =
  document.querySelector("#close-dialog");


// =================================
// 3. Форматирование цены
// =================================

function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₽";
}


// =================================
// 4. Создание карточки товара
// =================================

function createProductCard(product) {

  const card = document.createElement("article");
  card.classList.add("product-card");
  card.dataset.id = product.id;

  // Изображение

  const image = document.createElement("img");

  image.classList.add("product-card__image");
  image.src = product.image;
  image.alt = product.title;
  image.loading = "lazy";

  // Название товара

  const title = document.createElement("h3");

  title.classList.add("product-card__title");
  title.textContent = product.title;

  // Ссылки на существующие страницы товаров

  const productPages = {
    1: "product.html",
    4: "mouse.html",
    7: "headphones.html"
  };

  if (productPages[product.id]) {
    const link = document.createElement("a");

    link.href = productPages[product.id];
    link.textContent = product.title;

    title.replaceChildren(link);
  }

  // Описание

  const description = document.createElement("p");

  description.classList.add("product-card__description");
  description.textContent = product.description;

  // Цена

  const price = document.createElement("p");

  price.classList.add("product-card__price");
  price.textContent = formatPrice(product.price);

  // Наличие

  const availability = document.createElement("p");

  availability.classList.add("product-card__availability");

  if (product.isAvailable) {
    availability.textContent = "В наличии";
    availability.classList.add("in-stock");
  } else {
    availability.textContent = "Нет в наличии";
    availability.classList.add("out-of-stock");
  }

  // Кнопка просмотра товара

  const button = document.createElement("button");

  button.type = "button";
  button.classList.add("button", "product-card__button");
  button.textContent = "Подробнее";
  button.dataset.productId = product.id;

  // Кнопка добавления в корзину

const cartButton = document.createElement("button");

cartButton.type = "button";

cartButton.classList.add("button", "cart-button");

cartButton.dataset.addToCart = product.id;

if (product.isAvailable) {

  cartButton.textContent = "В корзину";

} else {

  cartButton.textContent = "Нет в наличии";

  cartButton.disabled = true;

}

// Добавление элементов в карточку

card.append(
  image,
  title,
  description,
  price,
  availability,
  button,
  cartButton
);

  return card;
}


// =================================
// 5. Отображение товаров
// =================================

function renderProducts(productList) {

  productsContainer.replaceChildren();

  productsCount.textContent =
    `Найдено товаров: ${productList.length}`;

  emptyMessage.hidden = productList.length !== 0;

  productList.forEach((product) => {

    const card = createProductCard(product);

    productsContainer.append(card);

  });
}


// =================================
// 6. Поиск, фильтрация и сортировка
// =================================

function updateCatalog() {

  const searchValue =
    searchInput.value.trim().toLowerCase();

  const selectedCategory = categoryFilter.value;

  const selectedSort = sortSelect.value;

  let filteredProducts = [...products];

  // Поиск по названию

  filteredProducts = filteredProducts.filter((product) => {
    return product.title
      .toLowerCase()
      .includes(searchValue);
  });

  // Фильтрация по категории

  if (selectedCategory !== "all") {

    filteredProducts = filteredProducts.filter((product) => {
      return product.category === selectedCategory;
    });

  }

  // Фильтрация по наличию

  if (availableFilter.checked) {

    filteredProducts = filteredProducts.filter((product) => {
      return product.isAvailable;
    });

  }

  // Сортировка по возрастанию цены

  if (selectedSort === "price-asc") {
    filteredProducts.sort((a, b) => a.price - b.price);
  }

  // Сортировка по убыванию цены

  if (selectedSort === "price-desc") {
    filteredProducts.sort((a, b) => b.price - a.price);
  }

  // Сортировка по названию

  if (selectedSort === "title") {

    filteredProducts.sort((a, b) => {
      return a.title.localeCompare(b.title, "ru");
    });

  }

  renderProducts(filteredProducts);
}


// =================================
// 7. Сброс фильтров
// =================================

function resetFilters() {

  searchInput.value = "";
  categoryFilter.value = "all";
  sortSelect.value = "default";
  availableFilter.checked = false;

  updateCatalog();
}


// =================================
// 8. Открытие модального окна
// =================================

function openProductDialog(product) {

  dialogTitle.textContent = product.title;

  dialogImage.src = product.image;
  dialogImage.alt = product.title;

  dialogDescription.textContent = product.description;

  dialogPrice.textContent = formatPrice(product.price);

  dialogAvailability.textContent = product.isAvailable
    ? "В наличии"
    : "Нет в наличии";

  dialogOrder.hidden = !product.isAvailable;

  dialogOrder.href = `order.html?product=${product.id}`;

  productDialog.showModal();
}


// =================================
// 9. Делегирование событий
// =================================

productsContainer.addEventListener("click", (event) => {

  const button = event.target.closest("[data-product-id]");

  if (!button) {
    return;
  }

  const productId = Number(button.dataset.productId);

  const selectedProduct = products.find((product) => {
    return product.id === productId;
  });

  if (selectedProduct) {
    openProductDialog(selectedProduct);
  }

});


// =================================
// 10. Обработчики событий
// =================================

searchInput.addEventListener("input", updateCatalog);

categoryFilter.addEventListener("change", updateCatalog);

sortSelect.addEventListener("change", updateCatalog);

availableFilter.addEventListener("change", updateCatalog);

resetButton.addEventListener("click", resetFilters);

closeDialogButton.addEventListener("click", () => {
  productDialog.close();
});


// =================================
// 11. Первоначальное отображение
// =================================

updateCatalog();