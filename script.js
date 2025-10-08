let animalsData = [];
const gameContainer = document.querySelector('.game-container');
let totalPairs = 6;
let cardPairs = [];
let flippedCards = [];
let matchedCards = 0;

// 🆕 Move & Timer variables
let moves = 0;
let timer = 0;
let timerInterval = null;
let gameStarted = false;

// Offline fallback JSON
const offlineAnimals = [
  { "name": "Water Hashira", "src": "img/G.jpg" },
  { "name": "Love Hashira", "src": "img/L.jpg" },
  { "name": "Wind Hashira", "src": "img/W.jpg" },
  { "name": "Stone Hashira", "src": "img/GY.jpg" },
  { "name": "Serpent Hashira", "src": "img/O.jpg" },
  { "name": "Insect Hashira", "src": "img/S.jpg" },
  { "name": "Mist Hashira", "src": "img/T.jpg" },
  { "name": "Sound Hashira", "src": "img/U.jpg" },
  { "name": "Flame Hashira", "src": "img/R.jpg" }
];

async function loadAnimals() {
  try {
    const response = await fetch('animals.json');
    if (!response.ok) throw new Error("Network response not ok");
    animalsData = await response.json();
  } catch (error) {
    console.warn("⚠️ Could not load animals.json, using offline data.", error.message);
    animalsData = offlineAnimals;
  }
  initGame();
}

function initGame() {
  if (animalsData.length === 0) return;

  const selectedAnimals = animalsData.slice(0, totalPairs);
  cardPairs = [...selectedAnimals, ...selectedAnimals];
  shuffleCards();
  renderCards();
  matchedCards = 0;
  flippedCards = [];

  // 🆕 Reset stats
  moves = 0;
  timer = 0;
  gameStarted = false;
  clearInterval(timerInterval);
  document.getElementById("moves").textContent = moves;
  document.getElementById("timer").textContent = timer;
}

function shuffleCards() {
  for (let i = cardPairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
  }
}

function renderCards() {
  gameContainer.innerHTML = '';
  cardPairs.forEach(pair => {
    gameContainer.appendChild(createCard(pair));
  });
}

function createCard(pair) {
  const card = document.createElement('div');
  card.classList.add('card');
  card.dataset.name = pair.name;

  const inner = document.createElement('div');
  inner.classList.add('card-inner');

  const front = document.createElement('div');
  front.classList.add('card-front');

  const back = document.createElement('div');
  back.classList.add('card-back');
  back.style.backgroundImage = `url(${pair.src})`;

  inner.appendChild(front);
  inner.appendChild(back);
  card.appendChild(inner);

  card.addEventListener('click', () => flipCard(card));
  return card;
}

function flipCard(card) {
  if (
    flippedCards.length < 2 &&
    !card.classList.contains('flipped') &&
    !card.classList.contains('matched')
  ) {
    // 🆕 Start timer on first flip
    if (!gameStarted) {
      gameStarted = true;
      startTimer();
    }

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
      moves++;
      document.getElementById("moves").textContent = moves;
      checkForMatch();
    }
  }
}

function checkForMatch() {
  const [first, second] = flippedCards;

  if (first.dataset.name === second.dataset.name) {
    first.classList.add('matched');
    second.classList.add('matched');
    matchedCards += 2;
    flippedCards = [];

    if (matchedCards === cardPairs.length) {
      clearInterval(timerInterval);
      showOverlay(`🎉 You Win! <br> Time: ${timer} sec <br> Moves: ${moves}`);
    }
  } else {
    setTimeout(() => {
      first.classList.remove('flipped');
      second.classList.remove('flipped');
      flippedCards = [];
    }, 1000);
  }
}

// 🆕 Timer function
function startTimer() {
  timerInterval = setInterval(() => {
    timer++;
    document.getElementById("timer").textContent = timer;
  }, 1000);
}

function addCards() {
  if (totalPairs < 9) {
    totalPairs++;
    initGame();
  } else {
    showOverlay("⚠️ Cannot add more pairs! Maximum is 9.");
  }
}

function removeCards() {
  if (totalPairs > 1) {
    totalPairs--;
    initGame();
  } else {
    showOverlay("⚠️ At least 1 pair must remain.");
  }
}

function showOverlay(message) {
  document.getElementById('overlay-message').innerHTML = message;
  const overlay = document.getElementById('overlay');
  overlay.classList.add("show");
}

function closeOverlay() {
  document.getElementById('overlay').classList.remove("show");
}

document.getElementById('add-pair').addEventListener('click', addCards);
document.getElementById('remove-pair').addEventListener('click', removeCards);

loadAnimals();
