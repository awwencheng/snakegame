// 游戏配置
const GAME_CONFIG = {
    CANVAS_SIZE: 400,
    GRID_SIZE: 20,
    INITIAL_SPEED: 150,
    SPEED_INCREMENT: 5,
    COLORS: {
        SNAKE_HEAD: '#4ade80',
        SNAKE_BODY: '#22c55e',
        FOOD: '#ef4444',
        BACKGROUND: '#1f2937'
    }
};

// 游戏状态
class GameState {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.snake = [{ x: 10, y: 10 }];
        this.direction = { x: 0, y: 0 };
        this.food = this.generateFood();
        this.score = 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.speed = GAME_CONFIG.INITIAL_SPEED;
    }
    
    generateFood() {
        const gridCount = GAME_CONFIG.CANVAS_SIZE / GAME_CONFIG.GRID_SIZE;
        let newFood;
        
        do {
            newFood = {
                x: Math.floor(Math.random() * gridCount),
                y: Math.floor(Math.random() * gridCount)
            };
        } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        return newFood;
    }
}

// 游戏渲染器
class GameRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gridSize = GAME_CONFIG.GRID_SIZE;
    }
    
    clear() {
        this.ctx.fillStyle = GAME_CONFIG.COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawSnake(snake) {
        snake.forEach((segment, index) => {
            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            
            // 蛇头使用不同颜色
            this.ctx.fillStyle = index === 0 ? GAME_CONFIG.COLORS.SNAKE_HEAD : GAME_CONFIG.COLORS.SNAKE_BODY;
            this.ctx.fillRect(x, y, this.gridSize - 2, this.gridSize - 2);
            
            // 添加圆角效果
            this.ctx.beginPath();
            this.ctx.roundRect(x, y, this.gridSize - 2, this.gridSize - 2, 4);
            this.ctx.fill();
        });
    }
    
    drawFood(food) {
        const x = food.x * this.gridSize;
        const y = food.y * this.gridSize;
        
        this.ctx.fillStyle = GAME_CONFIG.COLORS.FOOD;
        this.ctx.beginPath();
        this.ctx.arc(
            x + this.gridSize / 2,
            y + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
        
        // 添加光泽效果
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(
            x + this.gridSize / 3,
            y + this.gridSize / 3,
            this.gridSize / 6,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
    }
    
    render(gameState) {
        this.clear();
        this.drawSnake(gameState.snake);
        this.drawFood(gameState.food);
    }
}

// 游戏控制器
class GameController {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.gameState = new GameState();
        this.renderer = new GameRenderer(this.canvas);
        this.gameLoop = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.updateUI();
    }
    
    initializeElements() {
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverElement = document.getElementById('gameOver');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.restartBtn = document.getElementById('restartBtn');
        
        // 从本地存储加载最高分
        this.highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
        this.highScoreElement.textContent = this.highScore;
    }
    
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // 按钮控制
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        
        // 防止方向键滚动页面
        document.addEventListener('keydown', (e) => {
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
        });
    }
    
    handleKeyPress(e) {
        if (!this.gameState.gameRunning || this.gameState.gamePaused) return;
        
        const { direction } = this.gameState;
        
        switch(e.code) {
            case 'ArrowUp':
                if (direction.y === 0) {
                    this.gameState.direction = { x: 0, y: -1 };
                }
                break;
            case 'ArrowDown':
                if (direction.y === 0) {
                    this.gameState.direction = { x: 0, y: 1 };
                }
                break;
            case 'ArrowLeft':
                if (direction.x === 0) {
                    this.gameState.direction = { x: -1, y: 0 };
                }
                break;
            case 'ArrowRight':
                if (direction.x === 0) {
                    this.gameState.direction = { x: 1, y: 0 };
                }
                break;
            case 'Space':
                e.preventDefault();
                this.togglePause();
                break;
        }
    }
    
    startGame() {
        if (this.gameState.gameRunning) return;
        
        this.gameState.gameRunning = true;
        this.gameState.gamePaused = false;
        this.gameOverElement.style.display = 'none';
        
        this.updateUI();
        this.gameLoop = setInterval(() => this.update(), this.gameState.speed);
    }
    
    togglePause() {
        if (!this.gameState.gameRunning) return;
        
        this.gameState.gamePaused = !this.gameState.gamePaused;
        
        if (this.gameState.gamePaused) {
            clearInterval(this.gameLoop);
        } else {
            this.gameLoop = setInterval(() => this.update(), this.gameState.speed);
        }
        
        this.updateUI();
    }
    
    restartGame() {
        this.stopGame();
        this.gameState.reset();
        this.updateUI();
        this.renderer.render(this.gameState);
        this.startGame();
    }
    
    stopGame() {
        this.gameState.gameRunning = false;
        this.gameState.gamePaused = false;
        clearInterval(this.gameLoop);
    }
    
    update() {
        if (!this.gameState.gameRunning || this.gameState.gamePaused) return;
        
        this.moveSnake();
        
        if (this.checkCollision()) {
            this.gameOver();
            return;
        }
        
        if (this.checkFoodCollision()) {
            this.eatFood();
        }
        
        this.renderer.render(this.gameState);
    }
    
    moveSnake() {
        const { snake, direction } = this.gameState;
        const head = { ...snake[0] };
        
        head.x += direction.x;
        head.y += direction.y;
        
        snake.unshift(head);
        
        // 如果没有吃到食物，移除尾部
        if (!this.checkFoodCollision()) {
            snake.pop();
        }
    }
    
    checkCollision() {
        const { snake } = this.gameState;
        const head = snake[0];
        const gridCount = GAME_CONFIG.CANVAS_SIZE / GAME_CONFIG.GRID_SIZE;
        
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= gridCount || head.y < 0 || head.y >= gridCount) {
            return true;
        }
        
        // 检查自身碰撞
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                return true;
            }
        }
        
        return false;
    }
    
    checkFoodCollision() {
        const { snake, food } = this.gameState;
        const head = snake[0];
        
        return head.x === food.x && head.y === food.y;
    }
    
    eatFood() {
        this.gameState.score += 10;
        this.gameState.food = this.gameState.generateFood();
        
        // 增加游戏速度
        if (this.gameState.score % 50 === 0 && this.gameState.speed > 80) {
            this.gameState.speed -= GAME_CONFIG.SPEED_INCREMENT;
            clearInterval(this.gameLoop);
            this.gameLoop = setInterval(() => this.update(), this.gameState.speed);
        }
        
        this.updateScore();
    }
    
    gameOver() {
        this.stopGame();
        
        // 更新最高分
        if (this.gameState.score > this.highScore) {
            this.highScore = this.gameState.score;
            localStorage.setItem('snakeHighScore', this.highScore.toString());
            this.highScoreElement.textContent = this.highScore;
        }
        
        this.finalScoreElement.textContent = this.gameState.score;
        this.gameOverElement.style.display = 'block';
        this.updateUI();
    }
    
    updateScore() {
        this.scoreElement.textContent = this.gameState.score;
    }
    
    updateUI() {
        const { gameRunning, gamePaused } = this.gameState;
        
        this.startBtn.disabled = gameRunning;
        this.pauseBtn.disabled = !gameRunning;
        this.pauseBtn.textContent = gamePaused ? '继续' : '暂停';
        
        this.startBtn.textContent = gameRunning ? '游戏进行中' : '开始游戏';
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    const game = new GameController();
    
    // 初始渲染
    game.renderer.render(game.gameState);
    
    // 添加触摸控制支持（移动设备）
    let touchStartX = 0;
    let touchStartY = 0;
    
    game.canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    });
    
    game.canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        if (!game.gameState.gameRunning || game.gameState.gamePaused) return;
        
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        const minSwipeDistance = 30;
        
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // 水平滑动
            if (Math.abs(deltaX) > minSwipeDistance) {
                if (deltaX > 0 && game.gameState.direction.x === 0) {
                    game.gameState.direction = { x: 1, y: 0 }; // 右
                } else if (deltaX < 0 && game.gameState.direction.x === 0) {
                    game.gameState.direction = { x: -1, y: 0 }; // 左
                }
            }
        } else {
            // 垂直滑动
            if (Math.abs(deltaY) > minSwipeDistance) {
                if (deltaY > 0 && game.gameState.direction.y === 0) {
                    game.gameState.direction = { x: 0, y: 1 }; // 下
                } else if (deltaY < 0 && game.gameState.direction.y === 0) {
                    game.gameState.direction = { x: 0, y: -1 }; // 上
                }
            }
        }
    });
});