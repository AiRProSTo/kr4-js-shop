const feedbackForm = document.querySelector("#feedback-form");
const feedbackSuccess = document.querySelector("#feedback-success");
const submitButton = document.querySelector("#feedback-form .button[type='submit']");

// Обработка отправки формыы
feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!feedbackForm.reportValidity()) {
        return;
    }

    feedbackForm.reset ();
    
    feedbackSuccess.hidden = false;
});

// Очистка формы
feedbackForm.addEventListener("reset", () => {
    feedbackSuccess.hidden = true;
});

// Скрытие сообщения при повторном вводе
feedbackForm.addEventListener("input", () => {
    feedbackSuccess.hidden = true;
});

submitButton.disabled = false;