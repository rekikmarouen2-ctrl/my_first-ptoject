const game = document.getElementById("game");
const world = document.getElementById("world");
const mover = document.getElementById("mover");
const screenBox = document.getElementById("screen");

let floors = [];
let lives = 9;
let points = 0;
let x = 0;              // swinging floor: distance from the middle
let direction = 1;      // 1 = right, -1 = left
let falling = false;
let playing = false;
let timer;

// one floor of the tower
class Floor {
  constructor(number, x) {
    this.x = x;
    this.element = document.createElement("div");
    this.element.classList.add("floor", `look${number % 4}`);
    this.element.style.left = `calc(50% + ${x - 90}px)`;
    this.element.style.bottom = `${40 + number * 75}px`;
    world.appendChild(this.element);
  }
}

// where the top floor is (the base is at 0)
function topX() {
  if (floors.length === 0) {
    return 0;
  }
  return floors[floors.length - 1].x;
}

function newFloor() {
  falling = false;
  mover.classList.remove("hidden", "falling", "look0", "look1", "look2", "look3");
  mover.classList.add(`look${floors.length % 4}`);
  mover.style.top = "60px";
}

// move left and right
function swing() {
  if (falling) {
    return;
  }
  const limit = 90 + Math.abs(topX());
  x += 4 * direction;
  if (x > limit) {
    direction = -1;
  }
  if (x < -limit) {
    direction = 1;
  }
  mover.style.left = `calc(50% + ${x - 90}px)`;
}

function drop() {
  if (!playing || falling) {
    return;
  }
  falling = true;
  mover.classList.add("falling");

  if (Math.abs(x - topX()) < 90) {
    // hit: stop on top of the tower
    const under = Math.min(floors.length, 2) + 1;
    mover.style.top = `calc(100% - ${40 + under * 75}px)`;
    setTimeout(land, 350);
  } else {
    // miss: fall off the screen
    mover.style.top = "100%";
    setTimeout(miss, 350);
  }
}

function land() {
  if (Math.abs(x - topX()) < 15) {
    points += 3;        // near-perfect
  } else {
    points += 1;
  }
  floors.push(new Floor(floors.length, x));
  update();
  newFloor();
}

function miss() {
  lives--;
  update();
  if (lives === 0) {
    endGame();
  } else {
    newFloor();
  }
}

// signs, camera and background
function update() {
  document.getElementById("points").textContent = points;
  document.getElementById("height").textContent = floors.length * 3;
  document.getElementById("lives").textContent = lives;

  world.style.transform = `translateY(${Math.max(0, floors.length - 2) * 75}px)`;

  // a new background every 10 floors
  const number = Math.min(4, Math.floor(floors.length / 10));
  game.classList.remove("bg0", "bg1", "bg2", "bg3", "bg4");
  game.classList.add(`bg${number}`);
}

function startGame() {
  for (let i = 0; i < floors.length; i++) {
    floors[i].element.remove();
  }
  floors = [];
  lives = 9;
  points = 0;
  x = 0;
  playing = true;
  screenBox.classList.add("hidden");
  update();
  newFloor();
  clearInterval(timer);
  timer = setInterval(swing, 20);
}

function endGame() {
  playing = false;
  clearInterval(timer);
  mover.classList.add("hidden");
  document.getElementById("info").textContent = `Game over! Floors: ${floors.length}, points: ${points}`;
  document.getElementById("playButton").textContent = "Play again";
  screenBox.classList.remove("hidden");
}

game.addEventListener("mousedown", drop);

document.addEventListener("keydown", (event) => {
  if (playing && event.key === " ") {
    event.preventDefault();
    drop();
  }
});

document.getElementById("playButton").addEventListener("click", startGame);
