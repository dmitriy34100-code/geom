const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const progressBar = document.getElementById('progress-bar');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Игровые переменные
let isPlaying = false;
let score = 0;
let level = 1;
let attempts = 1;
let gameSpeed = 6;
let gravity = 0.8;

// Игрок (Куб)
const player = {
    x: 150,
    y: 0,
    size: 40,
    dy: 0,
    jumpForce: -13,
    grounded: false,
    rotation: 0
};

// Препятствия
let obstacles = [];
const floorY = canvas.height - 100;

function createLevel(lvl) {
    obstacles = [];
    gameSpeed = 6 + (lvl * 0.5); // С каждым уровнем быстрее
    
    // Генерация 15 уровней: чем выше lvl, тем чаще и сложнее шипы
    for (let i = 0; i < 50; i++) {
        let x = 800 + (i * (400 - (lvl * 10))); 
        if (Math.random() > 0.4) {
            obstacles.push({ x: x, w: 40, h: 40, type: 'spike' });
        }
    }
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x + player.size / 2, player.y + player.size / 2);
    ctx.rotate(player.rotation);
    
    // Тело куба с неоновым свечением
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#00f2ff";
    ctx.fillStyle = "#00f2ff";
    ctx.fillRect(-player.size / 2, -player.size / 2, player.size, player.size);
    
    // Глаза куба
    ctx.fillStyle = "black";
    ctx.fillRect(5, -10, 8, 8);
    ctx.fillRect(18, -10, 8, 8);
    
    ctx.restore();
}

function drawObstacles() {
    obstacles.forEach(obs => {
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#ff0055";
        ctx.fillStyle = "#ff0055";
        
        // Рисуем шип (треугольник)
        ctx.beginPath();
        ctx.moveTo(obs.x, floorY);
        ctx.lineTo(obs.x + obs.w / 2, floorY - obs.h);
        ctx.lineTo(obs.x + obs.w, floorY);
        ctx.fill();
    });
}

function update() {
    if (!isPlaying) return;

    // Физика игрока
    player.dy += gravity;
    player.y += player.dy;

    if (player.y + player.size > floorY) {
        player.y = floorY - player.size;
        player.dy = 0;
        player.grounded = true;
        // Округляем вращение до 90 градусов при приземлении
        player.rotation = Math.round(player.rotation / (Math.PI/2)) * (Math.PI/2);
    } else {
        player.grounded = false;
        player.rotation += 0.1; // Вращение в прыжке
    }

    // Движение препятствий
    obstacles.forEach(obs => {
        obs.x -= gameSpeed;

        // Коллизия (столкновение)
        if (player.x < obs.x + obs.w &&
            player.x + player.size > obs.x &&
            player.y < floorY &&
            player.y + player.size > floorY - obs.h) {
            resetGame();
        }
    });

    // Прогресс уровня
    let lastObs = obstacles[obstacles.length - 1];
    let progress = Math.min(100, Math.max(0, ((player.x - 800) / (lastObs.x - 800 + 2000)) * -100));
    progressBar.style.width = (100 + progress) + "%";

    if (100 + progress >= 100) {
        nextLevel();
    }
}

function nextLevel() {
    level++;
    if (level > 15) {
        alert("ВЫ ПРОШЛИ ВСЕ УРОВНИ! ГЕНИЙ!");
        level = 1;
    }
    document.getElementById('lvl-num').innerText = level;
    createLevel(level);
}

function resetGame() {
    attempts++;
    document.getElementById('attempts').innerText = attempts;
    player.y = 0;
    player.dy = 0;
    createLevel(level);
}

function startGame() {
    document.getElementById('menu').style.display = 'none';
    isPlaying = true;
    createLevel(level);
    animate();
}

function jump() {
    if (player.grounded) {
        player.dy = player.jumpForce;
    }
}

// Управление
window.addEventListener('keydown', (e) => { if (e.code === 'Space') jump(); });
window.addEventListener('touchstart', jump);
window.addEventListener('mousedown', jump);

function animate() {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Пол
    ctx.strokeStyle = "#333";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(canvas.width, floorY);
    ctx.stroke();

    update();
    drawPlayer();
    drawObstacles();
    
    requestAnimationFrame(animate);
}
