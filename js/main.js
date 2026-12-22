// =================================
// 1. Получение элементов страницы
// =================================

const dialog = document.querySelector("#order-dialog");

const orderButtons = document.querySelectorAll(".order-button");

const closeButton = document.querySelector("#close-dialog");

const orderForm = document.querySelector("#order-form");


// =================================
// 2. Инициализация модального окна
// =================================

if (dialog && orderForm && closeButton) {

  const formFields = orderForm.querySelectorAll(
    "input, textarea"
  );

  // Создание сообщения об успехе

  const successMessage = document.createElement("p");

  successMessage.classList.add("success-message");

  successMessage.setAttribute("role", "status");

  successMessage.hidden = true;

  dialog.append(successMessage);


  // =================================
  // 3. Открытие модального окна
  // =================================

  orderButtons.forEach((button) => {

    button.addEventListener("click", () => {

      successMessage.hidden = true;

      dialog.showModal();

    });

  });


  // =================================
  // 4. Закрытие модального окна
  // =================================

  closeButton.addEventListener("click", () => {

    dialog.close();

  });


  // =================================
  // 5. Проверка полей формы
  // =================================

  formFields.forEach((field) => {

    field.addEventListener("invalid", () => {

      field.setAttribute("aria-invalid", "true");

    });

    field.addEventListener("input", () => {

      if (field.checkValidity()) {

        field.removeAttribute("aria-invalid");

      }

      successMessage.hidden = true;

    });

  });


  // =================================
  // 6. Обработка отправки заявки
  // =================================

  orderForm.addEventListener("submit", (event) => {

    event.preventDefault();

    if (!orderForm.reportValidity()) {
      return;
    }

    orderForm.reset();

    clearValidationErrors();

    successMessage.textContent =
      "Заявка успешно подготовлена! Демонстрационный режим.";

    successMessage.hidden = false;

    successMessage.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });

  });


  // =================================
  // 7. Очистка ошибок
  // =================================

  function clearValidationErrors() {

    formFields.forEach((field) => {

      field.removeAttribute("aria-invalid");

    });

  }


  // =================================
  // 8. Сброс после закрытия окна
  // =================================

  dialog.addEventListener("close", () => {

    orderForm.reset();

    clearValidationErrors();

    successMessage.hidden = true;

  });

}