const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const rows = 9, cols = 9, size = 40;
const colors = ["#9b5de5", "#00f5d4", "#fca311", "#ef476f"];

let grid = [];
let score = 0;
let level = 1;
let soundOn = true;
let bombMode = false;
let lineMode = false;

function initGame() {
  grid = [];
  for (let r = 0; r < rows; r++) {
    let row = [];
    for (let c = 0; c < cols; c++) {
      row.push(Math.floor(Math.random() * colors.length));
    }
    grid.push(row);
  }
  drawGrid();
  saveProgress();
}

function drawGrid() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = colors[grid[r][c]];
      ctx.fillRect(c * size, r * size, size - 3, size - 3);
    }
  }
}

canvas.addEventListener("click", e => {
  const rect = canvas.getBoundingClientRect();
  const c = Math.floor((e.clientX - rect.left) / size);
  const r = Math.floor((e.clientY - rect.top) / size);

  if (bombMode) {
    bomb(r, c);
    bombMode = false;
    return;
  }
  if (lineMode) {
    clearLine(r);
    lineMode = false;
    return;
  }

  removeBlock(r, c);
});

function removeBlock(r, c) {
  const target = grid[r][c];
  let removed = 0;

  function flood(y, x) {
    if (y < 0 || x < 0 || y >= rows || x >= cols) return;
    if (grid[y][x] !== target) return;
    grid[y][x] = null;
    removed++;
    flood(y+1,x); flood(y-1,x); flood(y,x+1); flood(y,x-1);
  }

  flood(r, c);

  if (removed > 1) {
    score += removed * 10;
    if (score >= level * 500) level++;
    collapse();
  } else {
    initGame();
  }

  updateUI();
}

function collapse() {
  for (let c = 0; c < cols; c++) {
    let stack = [];
    for (let r = 0; r < rows; r++) {
      if (grid[r][c] !== null) stack.push(grid[r][c]);
    }
    for (let r = rows - 1; r >= 0; r--) {
      grid[r][c] = stack.pop() ?? Math.floor(Math.random() * colors.length);
    }
  }
  drawGrid();
}

function bomb(r, c) {
  for (let y = r-1; y <= r+1; y++) {
    for (let x = c-1; x <= c+1; x++) {
      if (grid[y]?.[x] !== undefined) grid[y][x] = null;
    }
  }
  score += 100;
  collapse();
  updateUI();
}

function clearLine(r) {
  for (let c = 0; c < cols; c++) grid[r][c] = null;
  score += 80;
  collapse();
  updateUI();
}

function useBomb() { bombMode = true; }
function useLine() { lineMode = true; }

function updateUI() {
  document.getElementById("score").innerText = score;
  document.getElementById("level").innerText = level;
  saveProgress();
}

function saveProgress() {
  saveGame({ score, level, soundOn });
}

function toggleSound() {
  soundOn = !soundOn;
  saveProgress();
}

function restartGame() {
  score = 0;
  level = 1;
  initGame();
}

document.getElementById("settingsBtn").onclick = () =>
  document.getElementById("settingsModal").style.display = "block";

function closeSettings() {
  document.getElementById("settingsModal").style.display = "none";
}

const saved = loadGame();
if (saved) {
  score = saved.score;
  level = saved.level;
  soundOn = saved.soundOn;
}

initGame();
updateUI();