import { generate } from "https://esm.sh/openzeloku";

const today = new Date().toISOString().slice(0, 10);
document.getElementById("date-label").textContent = `Puzzle for ${today}`;

// State (memory only — no localStorage)
let playerName = "";
let timerInterval = null;
let seconds = 0;
let timerStarted = false;
let gridBuilt = false;

const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const nameInput = document.getElementById("name-input");
const startBtn = document.getElementById("start-btn");
const playerNameEl = document.getElementById("player-name");
const timerEl = document.getElementById("timer");
const gridEl = document.getElementById("grid");
const messageEl = document.getElementById("message");

// Generate deterministic puzzle for today
const puzzle = generate({ size: 6, difficulty: "hard", seed: today });
const grid = puzzle.grid;
const solution = puzzle.solution;

const inputs = [];

// --- Start game ---
function startGame() {
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.focus();
    return;
  }

  playerName = name;
  playerNameEl.textContent = playerName;

  // Hide start screen, show game screen
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  if (!gridBuilt) {
    buildGrid();
    gridBuilt = true;
  }
}

startBtn.addEventListener("click", startGame);

// Allow pressing Enter in the name input
nameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    startGame();
  }
});

// --- Timer ---
function startTimer() {
  if (timerStarted) return;
  timerStarted = true;
  timerInterval = setInterval(() => {
    seconds++;
    updateTimerDisplay();
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function updateTimerDisplay() {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  timerEl.textContent = `${m}:${s}`;
}

// --- Grid ---
function buildGrid() {
  for (let i = 0; i < 36; i++) {
    const cell = document.createElement("input");
    cell.type = "text";
    cell.maxLength = 1;
    cell.classList.add("cell");
    cell.dataset.index = i;
    cell.inputMode = "numeric";

    if (grid[i] !== 0) {
      cell.value = grid[i];
      cell.readOnly = true;
      cell.classList.add("given");
      cell.tabIndex = -1;
    } else {
      cell.addEventListener("input", (e) => {
        // Start timer on first user input
        startTimer();

        const val = e.target.value.replace(/[^1-6]/g, "");
        e.target.value = val;
        e.target.classList.remove("wrong");

        if (val && Number(val) !== solution[i]) {
          e.target.classList.add("wrong");
        }

        checkComplete();
      });
    }

    gridEl.appendChild(cell);
    inputs.push(cell);
  }
}

function checkComplete() {
  const allFilled = inputs.every((inp, i) => {
    if (grid[i] !== 0) return true;
    return inp.value !== "";
  });

  if (!allFilled) {
    messageEl.textContent = "";
    messageEl.classList.remove("success");
    return;
  }

  const correct = inputs.every((inp, i) => Number(inp.value) === solution[i]);

  if (correct) {
    stopTimer();
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    messageEl.textContent = `🎉 ${playerName}, done in ${m}:${s}! Screenshot this and share it with friends.`;
    messageEl.classList.add("success");
    inputs.forEach((inp) => {
      inp.readOnly = true;
      inp.tabIndex = -1;
    });
  } else {
    messageEl.textContent = "Some numbers are wrong.";
  }
}
