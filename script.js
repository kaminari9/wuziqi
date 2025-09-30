document.addEventListener('DOMContentLoaded', () => {
    // 游戏配置
    const config = {
        boardSize: 15, // 15x15的棋盘
        cellSize: 0,   // 动态计算
        padding: 20,   // 棋盘边距
    };

    // 游戏状态
    const gameState = {
        board: Array(config.boardSize).fill().map(() => Array(config.boardSize).fill(null)),
        currentPlayer: 'black', // 'black' 或 'white'
        gameOver: false
    };

    // DOM元素
    const boardElement = document.getElementById('board');
    const currentPlayerElement = document.getElementById('current-player');
    const restartButton = document.getElementById('restart-btn');
    const fullscreenButton = document.getElementById('fullscreen-btn');
    const gameMessage = document.getElementById('game-message');
    const messageContent = document.getElementById('message-content');
    const messageClose = document.getElementById('message-close');

    // 初始化游戏
    function initGame() {
        // 重置游戏状态
        gameState.board = Array(config.boardSize).fill().map(() => Array(config.boardSize).fill(null));
        gameState.currentPlayer = 'black';
        gameState.gameOver = false;
        currentPlayerElement.textContent = '黑子';

        // 清空棋盘
        boardElement.innerHTML = '';
        
        // 调整棋盘大小
        resizeBoard();

        // 绘制棋盘网格
        drawBoard();
    }

    // 调整棋盘大小
    function resizeBoard() {
        const boardContainer = document.querySelector('.board-container');
        const containerWidth = boardContainer.clientWidth;
        const containerHeight = boardContainer.clientHeight;
        
        // 计算棋盘的大小（取较小的一边，保持正方形）
        const size = Math.min(containerWidth, containerHeight) - 2 * config.padding;
        
        // 计算每个格子的大小
        config.cellSize = size / (config.boardSize - 1);
        
        // 设置棋盘大小
        boardElement.style.width = `${size}px`;
        boardElement.style.height = `${size}px`;
        boardElement.style.backgroundSize = `${config.cellSize}px ${config.cellSize}px`;
    }

    // 绘制棋盘
    function drawBoard() {
        // 棋盘已经通过CSS的background-image绘制了网格线
        // 这里可以添加额外的视觉元素，如星位等
    }

    // 放置棋子
    function placeStone(row, col) {
        if (gameState.gameOver || gameState.board[row][col] !== null) {
            return; // 游戏结束或该位置已有棋子
        }

        // 更新游戏状态
        gameState.board[row][col] = gameState.currentPlayer;

        // 创建棋子元素
        const stone = document.createElement('div');
        stone.className = `stone ${gameState.currentPlayer}`;
        stone.style.width = `${config.cellSize * 0.9}px`;
        stone.style.height = `${config.cellSize * 0.9}px`;
        stone.style.left = `${col * config.cellSize}px`;
        stone.style.top = `${row * config.cellSize}px`;
        boardElement.appendChild(stone);

        // 检查是否获胜
        if (checkWin(row, col)) {
            gameState.gameOver = true;
            showMessage(`${gameState.currentPlayer === 'black' ? '黑子' : '白子'}获胜！`);
            return;
        }

        // 切换玩家
        gameState.currentPlayer = gameState.currentPlayer === 'black' ? 'white' : 'black';
        currentPlayerElement.textContent = gameState.currentPlayer === 'black' ? '黑子' : '白子';
    }

    // 检查是否获胜
    function checkWin(row, col) {
        const directions = [
            [1, 0],  // 水平
            [0, 1],  // 垂直
            [1, 1],  // 对角线
            [1, -1]  // 反对角线
        ];

        const currentPlayer = gameState.board[row][col];

        for (const [dx, dy] of directions) {
            let count = 1; // 当前位置已经有一个棋子

            // 正方向检查
            for (let i = 1; i <= 4; i++) {
                const newRow = row + i * dx;
                const newCol = col + i * dy;

                if (
                    newRow >= 0 && newRow < config.boardSize &&
                    newCol >= 0 && newCol < config.boardSize &&
                    gameState.board[newRow][newCol] === currentPlayer
                ) {
                    count++;
                } else {
                    break;
                }
            }

            // 反方向检查
            for (let i = 1; i <= 4; i++) {
                const newRow = row - i * dx;
                const newCol = col - i * dy;

                if (
                    newRow >= 0 && newRow < config.boardSize &&
                    newCol >= 0 && newCol < config.boardSize &&
                    gameState.board[newRow][newCol] === currentPlayer
                ) {
                    count++;
                } else {
                    break;
                }
            }

            if (count >= 5) {
                return true; // 五子连珠，获胜
            }
        }

        return false;
    }

    // 处理棋盘点击/触摸事件
    function handleBoardInteraction(event) {
        if (gameState.gameOver) return;

        // 获取点击/触摸位置相对于棋盘的坐标
        const rect = boardElement.getBoundingClientRect();
        let clientX, clientY;

        if (event.type === 'touchstart') {
            // 阻止默认行为以防止滚动
            event.preventDefault();
            clientX = event.touches[0].clientX;
            clientY = event.touches[0].clientY;
        } else {
            clientX = event.clientX;
            clientY = event.clientY;
        }

        const x = clientX - rect.left;
        const y = clientY - rect.top;

        // 计算最接近的交叉点
        const col = Math.round(x / config.cellSize);
        const row = Math.round(y / config.cellSize);

        // 确保在棋盘范围内
        if (row >= 0 && row < config.boardSize && col >= 0 && col < config.boardSize) {
            placeStone(row, col);
        }
    }

    // 显示消息
    function showMessage(message) {
        messageContent.textContent = message;
        gameMessage.style.display = 'flex';
    }

    // 切换全屏
    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`全屏错误: ${err.message}`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }

    // 事件监听器
    boardElement.addEventListener('mousedown', handleBoardInteraction);
    boardElement.addEventListener('touchstart', handleBoardInteraction, { passive: false });
    restartButton.addEventListener('click', initGame);
    fullscreenButton.addEventListener('click', toggleFullscreen);
    messageClose.addEventListener('click', () => {
        gameMessage.style.display = 'none';
    });

    // 窗口大小改变时调整棋盘
    window.addEventListener('resize', () => {
        resizeBoard();
        
        // 重新绘制所有棋子
        const stones = document.querySelectorAll('.stone');
        stones.forEach(stone => {
            boardElement.removeChild(stone);
        });
        
        // 重新放置所有棋子
        for (let row = 0; row < config.boardSize; row++) {
            for (let col = 0; col < config.boardSize; col++) {
                if (gameState.board[row][col]) {
                    const stone = document.createElement('div');
                    stone.className = `stone ${gameState.board[row][col]}`;
                    stone.style.width = `${config.cellSize * 0.9}px`;
                    stone.style.height = `${config.cellSize * 0.9}px`;
                    stone.style.left = `${col * config.cellSize}px`;
                    stone.style.top = `${row * config.cellSize}px`;
                    boardElement.appendChild(stone);
                }
            }
        }
    });

    // 监听全屏变化
    document.addEventListener('fullscreenchange', () => {
        if (document.fullscreenElement) {
            document.body.classList.add('fullscreen');
        } else {
            document.body.classList.remove('fullscreen');
        }
        
        // 调整棋盘大小
        setTimeout(resizeBoard, 100); // 延迟一点以确保全屏转换完成
    });

    // 初始化游戏
    initGame();
});