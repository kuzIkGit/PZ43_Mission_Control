
"use strict";

const launchButton = document.querySelector("#launch-button");
const resetButton = document.querySelector("#reset-button");
const failCheckbox = document.querySelector("#fail-checkbox");
const secondsText = document.querySelector("#seconds");
const status = document.querySelector("#status");
const result = document.querySelector("#result");

const stages = ["countdown", "systems", "permission"];

let seconds = 5;
let intervalId = null;

function setStage(name, state) {
  document.querySelector(`#stage-${name}`).className = `step-card is-${state}`;
}

function resetStages() {
  stages.forEach(
    (name) =>
      (document.querySelector(`#stage-${name}`).className = "step-card"),
  );
}

// TODO 1. Обратный отсчёт каждые 650 мс
function startCountdown(onDone) {
  clearInterval(intervalId);

  intervalId = setInterval(() => {
    seconds--;
    secondsText.textContent = seconds;

    if (seconds <= 0) {
      clearInterval(intervalId);
      intervalId = null;
      onDone();
    }
  }, 650);
}

// TODO 2. Проверка систем через 800 мс
function checkSystems(onDone) {
  setTimeout(() => {
    onDone();
  }, 800);
}

// TODO 3. Запрос разрешения через Promise
function requestPermission(shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error("Ошибка: разрешение на запуск отклонено!"));
      } else {
        resolve("Разрешение получено. Все системы готовы!");
      }
    }, 900);
  });
}

// TODO 4. Последовательный запуск миссии
async function launchMission() {
  if (launchButton.disabled) return;

  launchButton.disabled = true;
  resetButton.disabled = true;

  resetStages();

  seconds = 5;
  secondsText.textContent = seconds;

  result.textContent = "Подготовка...";
  status.className = "status status--working";

  try {
    // Этап 1. Обратный отсчёт
    setStage("countdown", "active");
    status.textContent = "Идёт отсчёт...";

    await new Promise((resolve) => {
      startCountdown(resolve);
    });

    setStage("countdown", "done");

    // Этап 2. Проверка систем
    setStage("systems", "active");
    status.textContent = "Проверка систем...";

    await new Promise((resolve) => {
      checkSystems(resolve);
    });

    setStage("systems", "done");

    // Этап 3. Запрос разрешения
    setStage("permission", "active");
    status.textContent = "Запрос разрешения...";

    const answer = await requestPermission(failCheckbox.checked);

    setStage("permission", "done");

    // Успешный запуск
    result.textContent = "Миссия запущена!";
    status.className = "status status--success";
    status.textContent = answer;

  } catch (error) {
    // Обработка ошибки
    result.textContent = "Запуск отменён";
    status.className = "status status--error";
    status.textContent = error.message;

  } finally {
    // Возвращаем кнопки в исходное состояние
    launchButton.disabled = false;
    resetButton.disabled = false;
  }
}

// Запуск миссии
launchButton.addEventListener("click", launchMission);

// Сброс миссии
resetButton.addEventListener("click", () => {
  if (launchButton.disabled) return;

  clearInterval(intervalId);
  intervalId = null;

  seconds = 5;
  secondsText.textContent = seconds;

  resetStages();

  status.className = "status";
  status.textContent = "Миссия готова.";

  result.textContent = "Ожидание запуска";
});

