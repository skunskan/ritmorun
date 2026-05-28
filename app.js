const KM_PER_MILE = 1.609344;

const modeTabs = document.querySelectorAll(".tab");
const calculator = document.querySelector("#calculator");
const distanceInput = document.querySelector("#distance");
const unitSelect = document.querySelector("#unit");
const timeField = document.querySelector("[data-time-field]");
const paceField = document.querySelector("[data-pace-field]");
const hoursInput = document.querySelector("#hours");
const minutesInput = document.querySelector("#minutes");
const secondsInput = document.querySelector("#seconds");
const paceMinutesInput = document.querySelector("#pace-minutes");
const paceSecondsInput = document.querySelector("#pace-seconds");
const primaryResult = document.querySelector("#primary-result");
const secondaryResult = document.querySelector("#secondary-result");
const resultLabel = document.querySelector("#result-label");
const speedResult = document.querySelector("#speed-result");
const lapResult = document.querySelector("#lap-result");
const convertedResult = document.querySelector("#converted-result");
const splitsList = document.querySelector("#splits-list");
const splitNote = document.querySelector("#split-note");
const installToast = document.querySelector("#install-toast");

let mode = "pace";

function parseNumber(value) {
  return Number(String(value).replace(",", "."));
}

function positiveNumber(value, fallback = 0) {
  const number = parseNumber(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function secondsFromInputs(h, m, s) {
  const hours = Math.max(0, Math.floor(parseNumber(h) || 0));
  const minutes = Math.max(0, Math.floor(parseNumber(m) || 0));
  const seconds = Math.max(0, Math.floor(parseNumber(s) || 0));
  return hours * 3600 + minutes * 60 + seconds;
}

function formatDuration(totalSeconds, showHours = totalSeconds >= 3600) {
  const rounded = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  if (showHours) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatDecimal(value, digits = 2) {
  return value.toLocaleString("es-ES", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

function displayUnit() {
  return unitSelect.value;
}

function distanceInSelectedUnit() {
  return positiveNumber(distanceInput.value, 10);
}

function paceSecondsForSelectedUnit() {
  return secondsFromInputs(0, paceMinutesInput.value, paceSecondsInput.value) || 1;
}

function timeSeconds() {
  return secondsFromInputs(hoursInput.value, minutesInput.value, secondsInput.value) || 1;
}

function setMode(nextMode) {
  mode = nextMode;
  modeTabs.forEach((tab) => {
    const isActive = tab.dataset.mode === mode;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  const needsPaceInput = mode === "time" || mode === "splits";
  paceField.hidden = !needsPaceInput;
  timeField.hidden = needsPaceInput;
  calculate();
}

function calculate() {
  const distance = distanceInSelectedUnit();
  const unit = displayUnit();
  const time = mode === "pace" ? timeSeconds() : distance * paceSecondsForSelectedUnit();
  const pace = time / distance;
  const speed = 3600 / pace;
  const pacePerKm = unit === "km" ? pace : pace / KM_PER_MILE;
  const pacePerMile = unit === "mi" ? pace : pace * KM_PER_MILE;

  if (mode === "pace") {
    resultLabel.textContent = "Ritmo medio";
    primaryResult.textContent = `${formatDuration(pace, false)} /${unit}`;
    secondaryResult.textContent = `${formatDecimal(distance, distance % 1 ? 2 : 0)} ${unit} en ${formatDuration(time)}`;
  } else {
    resultLabel.textContent = mode === "time" ? "Tiempo estimado" : "Tiempo total";
    primaryResult.textContent = formatDuration(time);
    secondaryResult.textContent = `${formatDuration(pace, false)} /${unit} durante ${formatDecimal(distance, distance % 1 ? 2 : 0)} ${unit}`;
  }

  speedResult.textContent = `${formatDecimal(speed, 2)} ${unit}/h`;
  lapResult.textContent = formatDuration(pacePerKm * 0.4, false);
  convertedResult.textContent = unit === "km"
    ? `${formatDuration(pacePerMile, false)} /mi`
    : `${formatDuration(pacePerKm, false)} /km`;

  renderSplits(distance, unit, pace);
}

function renderSplits(distance, unit, pace) {
  const rows = [];
  const wholeSplits = Math.floor(distance);
  const maxRows = Math.min(wholeSplits, 12);

  for (let index = 1; index <= maxRows; index += 1) {
    rows.push({ label: `${index} ${unit}`, seconds: index * pace });
  }

  if (distance % 1 > 0.001 && rows.length < 13) {
    rows.push({ label: `${formatDecimal(distance, 2)} ${unit}`, seconds: distance * pace });
  }

  if (rows.length === 0) {
    rows.push({ label: `${formatDecimal(distance, 2)} ${unit}`, seconds: distance * pace });
  }

  splitNote.textContent = unit === "km" ? "Cada 1 km" : "Cada 1 mi";
  splitsList.innerHTML = rows
    .map((row) => `
      <div class="split-row">
        <span>${row.label}</span>
        <strong>${formatDuration(row.seconds)}</strong>
      </div>
    `)
    .join("");
}

modeTabs.forEach((tab) => {
  tab.addEventListener("click", () => setMode(tab.dataset.mode));
});

calculator.addEventListener("input", calculate);
unitSelect.addEventListener("change", calculate);

document.querySelectorAll("[data-distance]").forEach((button) => {
  button.addEventListener("click", () => {
    distanceInput.value = button.dataset.distance;
    calculate();
  });
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./service-worker.js");
      installToast.hidden = false;
      window.setTimeout(() => {
        installToast.hidden = true;
      }, 2600);
    } catch {
      installToast.hidden = true;
    }
  });
}

calculate();
