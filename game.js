// Oyun Değişkenleri
let score = 0;
const targetScore = 20;
let timeLeft = 30;
let gameInterval;
let heartInterval;
let timerInterval;
let isGameRunning = false;

// Müzik
const winMusic = new Audio('secret.mp3');
winMusic.loop = true;

// DOM Elementleri
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const winScreen = document.getElementById('win-screen');
const loseScreen = document.getElementById('lose-screen');
const startBtn = document.getElementById('start-btn');
const replayBtn = document.getElementById('replay-btn');
const retryBtn = document.getElementById('retry-btn');
const basket = document.getElementById('basket');
const gameArea = document.getElementById('game-area');
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');

// Kalp emojileri ve fotoğraflar
const heartEmojis = ['💖', '💕', '💗', '💝'];
const photos = ['ayse.png', 'sefa.png'];

// Sepet pozisyonu
let basketX = window.innerWidth / 2;

// Event Listeners
startBtn.addEventListener('click', startGame);
replayBtn.addEventListener('click', startGame);
retryBtn.addEventListener('click', startGame);

// Klavye kontrolü
document.addEventListener('keydown', (e) => {
    if (!isGameRunning) return;

    const speed = 40;
    const basketWidth = 80;

    if (e.key === 'ArrowLeft' || e.key === 'a') {
        basketX = Math.max(basketWidth / 2, basketX - speed);
    } else if (e.key === 'ArrowRight' || e.key === 'd') {
        basketX = Math.min(window.innerWidth - basketWidth / 2, basketX + speed);
    }

    updateBasketPosition();
});

// Mouse kontrolü
document.addEventListener('mousemove', (e) => {
    if (!isGameRunning) return;
    basketX = e.clientX;
    updateBasketPosition();
});

// Touch kontrolü (mobil için)
document.addEventListener('touchmove', (e) => {
    if (!isGameRunning) return;
    e.preventDefault();
    basketX = e.touches[0].clientX;
    updateBasketPosition();
}, { passive: false });

function updateBasketPosition() {
    basket.style.left = basketX + 'px';
}

function startGame() {
    // Müziği başlat
    winMusic.currentTime = 0;
    winMusic.play().catch(e => console.log('Muzik baslatilamadi'));

    // Reset
    score = 0;
    timeLeft = 30;
    isGameRunning = true;
    basketX = window.innerWidth / 2;

    // UI güncelle
    scoreDisplay.textContent = score;
    timerDisplay.textContent = timeLeft;
    updateBasketPosition();

    // Ekranları değiştir
    hideAllScreens();
    gameScreen.classList.remove('hidden');

    // Varolan kalpleri temizle
    document.querySelectorAll('.heart').forEach(h => h.remove());

    // Kalp oluşturmayı başlat
    heartInterval = setInterval(createHeart, 600);

    // Zamanlayıcıyı başlat
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            endGame(false);
        }
    }, 1000);

    // Çarpışma kontrolü
    gameInterval = setInterval(checkCollisions, 50);
}

function createHeart() {
    if (!isGameRunning) return;

    const heart = document.createElement('div');
    heart.className = 'heart';

    // %50 ihtimalle fotoğraf, %50 ihtimalle kalp emoji
    if (Math.random() > 0.5) {
        const img = document.createElement('img');
        img.src = photos[Math.floor(Math.random() * photos.length)];
        img.className = 'falling-photo';
        heart.appendChild(img);
        heart.classList.add('photo-heart');
    } else {
        heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    }

    // Rastgele pozisyon
    const x = Math.random() * (window.innerWidth - 80);
    heart.style.left = x + 'px';
    heart.style.top = '-80px';

    // Rastgele düşme hızı (2.5-4 saniye)
    const duration = 2.5 + Math.random() * 1.5;
    heart.style.animationDuration = duration + 's';

    gameArea.appendChild(heart);

    // Animasyon bitince kaldır
    setTimeout(() => {
        if (heart.parentNode) {
            heart.remove();
        }
    }, duration * 1000);
}

function checkCollisions() {
    if (!isGameRunning) return;

    const basketRect = basket.getBoundingClientRect();
    const hearts = document.querySelectorAll('.heart:not(.caught)');

    hearts.forEach(heart => {
        const heartRect = heart.getBoundingClientRect();

        // Çarpışma kontrolü
        if (
            heartRect.bottom >= basketRect.top &&
            heartRect.top <= basketRect.bottom &&
            heartRect.right >= basketRect.left &&
            heartRect.left <= basketRect.right
        ) {
            // Kalp yakalandı!
            catchHeart(heart);
        }
    });
}

function catchHeart(heart) {
    heart.classList.add('caught');
    score++;
    scoreDisplay.textContent = score;

    // Animasyon sonrası kaldır
    setTimeout(() => heart.remove(), 300);

    // Kazandı mı?
    if (score >= targetScore) {
        endGame(true);
    }
}

function endGame(won) {
    isGameRunning = false;

    // Intervalleri temizle
    clearInterval(heartInterval);
    clearInterval(timerInterval);
    clearInterval(gameInterval);

    // Kalpleri temizle
    document.querySelectorAll('.heart').forEach(h => h.remove());

    // Biraz bekle ve sonuç ekranını göster
    setTimeout(() => {
        hideAllScreens();
        if (won) {
            winScreen.classList.remove('hidden');
            createConfetti();
            // Müzik zaten çalıyor, devam etsin
        } else {
            // Kaybedince müziği durdur
            winMusic.pause();
            loseScreen.classList.remove('hidden');
        }
    }, 500);
}

function hideAllScreens() {
    startScreen.classList.add('hidden');
    gameScreen.classList.add('hidden');
    winScreen.classList.add('hidden');
    loseScreen.classList.add('hidden');
}

// Konfeti efekti
function createConfetti() {
    const colors = ['#ff6b6b', '#ff8e8e', '#ffb3b3', '#ffd6d6', '#fff'];

    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * 100}vw;
                top: -10px;
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                pointer-events: none;
                z-index: 1000;
                animation: confettiFall ${2 + Math.random() * 2}s linear forwards;
            `;

            document.body.appendChild(confetti);

            setTimeout(() => confetti.remove(), 4000);
        }, i * 30);
    }
}

// Konfeti animasyonu için CSS ekle
const style = document.createElement('style');
style.textContent = `
    @keyframes confettiFall {
        to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Pencere boyutu değişince sepeti ortala
window.addEventListener('resize', () => {
    if (isGameRunning) {
        basketX = Math.min(basketX, window.innerWidth - 40);
        updateBasketPosition();
    }
});
