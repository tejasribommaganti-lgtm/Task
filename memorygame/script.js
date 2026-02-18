const gameBoard = document.getElementById('game-board');
const movesElement = document.getElementById('moves');
const timeElement = document.getElementById('time');
const restartBtn = document.getElementById('restart');
const modal = document.getElementById('modal');
const finalMovesElement = document.getElementById('final-moves');
const finalTimeElement = document.getElementById('final-time');
const playAgainBtn = document.getElementById('play-again');

const icons = [
    'fa-anchor', 'fa-anchor',
    'fa-bicycle', 'fa-bicycle',
    'fa-bolt', 'fa-bolt',
    'fa-bomb', 'fa-bomb',
    'fa-cube', 'fa-cube',
    'fa-gem', 'fa-gem',
    'fa-leaf', 'fa-leaf',
    'fa-paper-plane', 'fa-paper-plane'
];

let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let timer;
let seconds = 0;
let isGameActive = false;
let lockBoard = false;

// Shuffle function (Fisher-Yates)
function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex != 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

function initGame() {
    // Reset state
    matchedPairs = 0;
    moves = 0;
    seconds = 0;
    isGameActive = false;
    lockBoard = false;
    flippedCards = [];
    clearInterval(timer);

    // Update UI
    movesElement.textContent = moves;
    timeElement.textContent = '00:00';
    modal.classList.add('hidden');
    gameBoard.innerHTML = '';

    // Generate cards
    const shuffledIcons = shuffle([...icons]);
    shuffledIcons.forEach(icon => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.icon = icon;
        card.innerHTML = `
            <div class="front"><i class="fas fa-question"></i></div>
            <div class="back"><i class="fas ${icon}"></i></div>
        `;
        card.addEventListener('click', flipCard);
        gameBoard.appendChild(card);
    });
}

function flipCard() {
    if (lockBoard) return;
    if (this === flippedCards[0]) return; // Minimize double clicking same card

    if (!isGameActive) {
        startTimer();
        isGameActive = true;
    }

    this.classList.add('flip');
    flippedCards.push(this);

    if (flippedCards.length === 2) {
        moves++;
        movesElement.textContent = moves;
        checkForMatch();
    }
}

function checkForMatch() {
    lockBoard = true;
    const [card1, card2] = flippedCards;
    const isMatch = card1.dataset.icon === card2.dataset.icon;

    if (isMatch) {
        disableCards();
    } else {
        unflipCards();
    }
}

function disableCards() {
    flippedCards[0].classList.add('matched');
    flippedCards[1].classList.add('matched');

    // Remove event listeners? Or just rely on logic. 
    // Logic: matched cards stay matched.

    flippedCards = [];
    matchedPairs++;
    lockBoard = false;

    if (matchedPairs === icons.length / 2) {
        endGame();
    }
}

function unflipCards() {
    setTimeout(() => {
        flippedCards[0].classList.remove('flip');
        flippedCards[1].classList.remove('flip');
        flippedCards = [];
        lockBoard = false;
    }, 1000);
}

function startTimer() {
    timer = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        timeElement.textContent = `${mins}:${secs}`;
    }, 1000);
}

function endGame() {
    clearInterval(timer);
    finalMovesElement.textContent = moves;
    finalTimeElement.textContent = timeElement.textContent;
    setTimeout(() => {
        modal.classList.remove('hidden');
    }, 500);
}

restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);

// Start game on load
initGame();
