import { generate } from "https://esm.sh/openzeloku";

const today = new Date().toISOString().slice(0, 10);
document.getElementById("date-label").textContent = `Puzzle for ${today}`;

// "hard" = fewer givens, still unique solution
const puzzle = generate({ size: 6, difficulty: "hard", seed: today });
const grid = puzzle.grid;
const solution = puzzle.solution;

const gridEl = document.getElementById("grid");
const messageEl = document.getElementById("message");
const inputs = [];

for (let i = 0; i < 36; i++) {
  const cell = document.createElement("input");
  cell.type = "text";
  cell.maxLength = 1;
  cell.classList.add("cell");
  cell.dataset.index = i;

  if (grid[i] !== 0) {
    cell.value = grid[i];
    cell.readOnly = true;
    cell.classList.add("given"); // still locked, but visually identical to empty
    cell.tabIndex = -1;
  } else {
    cell.addEventListener("input", (e) => {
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
    messageEl.textContent = "🎉 Completed! Come back tomorrow.";
    messageEl.classList.add("success");
    inputs.forEach(inp => { inp.readOnly = true; inp.tabIndex = -1; });
  } else {
    messageEl.textContent = "Some numbers are wrong.";
  }
}
