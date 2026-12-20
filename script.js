const tabs = [...document.querySelectorAll(".tab")];
const panels = [...document.querySelectorAll(".panel")];

function activateTab(name) {
  tabs.forEach((tab) => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  panels.forEach((panel) => {
    const active = panel.id === name;
    panel.hidden = !active;
    panel.classList.toggle("is-active", active);
  });

  history.replaceState(null, "", `#${name}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
  requestAnimationFrame(observePanel);
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => activateTab(tab.dataset.tab));
});

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => activateTab(button.dataset.go));
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const name = link.getAttribute("href").slice(1);
    if (panels.some((panel) => panel.id === name)) {
      event.preventDefault();
      activateTab(name);
    }
  });
});

document.querySelector("#backTop").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.querySelector("#year").textContent = new Date().getFullYear();

let revealObserver;
function observePanel() {
  if (revealObserver) revealObserver.disconnect();
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".panel.is-active .reveal").forEach((element) => {
    revealObserver.observe(element);
  });
}

const initialTab = window.location.hash.slice(1);
if (panels.some((panel) => panel.id === initialTab)) {
  activateTab(initialTab);
} else {
  observePanel();
  document.querySelectorAll(".panel.is-active .reveal").forEach((element, index) => {
    setTimeout(() => element.classList.add("is-visible"), 80 + index * 90);
  });
}

const gameStart = document.querySelector("#game-start");
const gameCanvas = document.querySelector("#snake-canvas");
const gameContext = gameCanvas.getContext("2d");
const gameScore = document.querySelector("#game-score");
const gameBest = document.querySelector("#game-best");
const gameMessage = document.querySelector("#game-message");

const gridSize = 20;
const cellSize = gameCanvas.width / gridSize;
let snake = [];
let food = { x: 15, y: 10 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let bestScore = Number(localStorage.getItem("snakeBest") || 0);
let snakeTimer = null;

gameBest.textContent = String(bestScore);

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize)
    };
  } while (snake.some((part) => part.x === food.x && part.y === food.y));
}

function drawSnakeGame() {
  gameContext.fillStyle = "#11182b";
  gameContext.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  gameContext.strokeStyle = "rgba(185,216,255,.055)";
  gameContext.lineWidth = 1;
  for (let i = 0; i <= gridSize; i += 1) {
    gameContext.beginPath();
    gameContext.moveTo(i * cellSize, 0);
    gameContext.lineTo(i * cellSize, gameCanvas.height);
    gameContext.stroke();
    gameContext.beginPath();
    gameContext.moveTo(0, i * cellSize);
    gameContext.lineTo(gameCanvas.width, i * cellSize);
    gameContext.stroke();
  }

  gameContext.fillStyle = "#91a1f5";
  gameContext.beginPath();
  gameContext.arc(
    food.x * cellSize + cellSize / 2,
    food.y * cellSize + cellSize / 2,
    cellSize * .32,
    0,
    Math.PI * 2
  );
  gameContext.fill();

  snake.forEach((part, index) => {
    gameContext.fillStyle = index === snake.length - 1 ? "#7187ef" : "#556ee6";
    gameContext.fillRect(
      part.x * cellSize + 2,
      part.y * cellSize + 2,
      cellSize - 4,
      cellSize - 4
    );
  });
}

function endSnakeGame() {
  clearInterval(snakeTimer);
  snakeTimer = null;
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("snakeBest", String(bestScore));
    gameBest.textContent = String(bestScore);
  }
  gameMessage.textContent = `Partie terminée — ${score} point${score > 1 ? "s" : ""}`;
  gameMessage.style.display = "block";
  gameStart.textContent = "Rejouer";
  gameStart.disabled = false;
}

function moveSnake() {
  direction = nextDirection;
  const head = snake[snake.length - 1];
  const newHead = { x: head.x + direction.x, y: head.y + direction.y };

  const hitWall = newHead.x < 0 || newHead.x >= gridSize || newHead.y < 0 || newHead.y >= gridSize;
  const hitSnake = snake.some((part) => part.x === newHead.x && part.y === newHead.y);
  if (hitWall || hitSnake) {
    endSnakeGame();
    return;
  }

  snake.push(newHead);
  if (newHead.x === food.x && newHead.y === food.y) {
    score += 1;
    gameScore.textContent = String(score);
    placeFood();
  } else {
    snake.shift();
  }
  drawSnakeGame();
}

function setDirection(name) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const proposed = directions[name];
  if (proposed && !(proposed.x === -direction.x && proposed.y === -direction.y)) {
    nextDirection = proposed;
  }
}

gameStart.addEventListener("click", () => {
  clearInterval(snakeTimer);
  snake = [{ x: 8, y: 10 }, { x: 9, y: 10 }, { x: 10, y: 10 }];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  gameScore.textContent = "0";
  gameMessage.style.display = "none";
  gameStart.textContent = "Partie en cours";
  gameStart.disabled = true;
  placeFood();
  drawSnakeGame();
  snakeTimer = setInterval(moveSnake, 130);
});

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => setDirection(button.dataset.direction));
});

document.addEventListener("keydown", (event) => {
  if (document.querySelector("#programmer").hidden) return;
  const controls = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };
  if (controls[event.key]) {
    event.preventDefault();
    setDirection(controls[event.key]);
  }
});

function createChristmasDecorations() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const lights = document.createElement("div");
  lights.className = "christmas-lights";
  lights.setAttribute("aria-hidden", "true");

  const colors = ["#c83b45", "#ffd166", "#4db676", "#ffffff", "#e7a82e"];
  for (let index = 0; index < 24; index += 1) {
    const light = document.createElement("span");
    light.className = "christmas-light";
    light.style.setProperty("--light-color", colors[index % colors.length]);
    light.style.setProperty("--light-delay", `${(index % 5) * -.22}s`);
    lights.appendChild(light);
  }
  document.body.prepend(lights);

  const snowfall = document.createElement("div");
  snowfall.className = "snowfall";
  snowfall.setAttribute("aria-hidden", "true");

  for (let index = 0; index < 42; index += 1) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.setProperty("--size", `${3 + Math.random() * 5}px`);
    flake.style.setProperty("--duration", `${8 + Math.random() * 9}s`);
    flake.style.setProperty("--delay", `${Math.random() * -17}s`);
    flake.style.setProperty("--drift", `${-45 + Math.random() * 90}px`);
    snowfall.appendChild(flake);
  }
  document.body.appendChild(snowfall);
}

createChristmasDecorations();
