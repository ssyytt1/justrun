(function () {
    let currentPlayer = null;
    let game = null;

    const loginScreen = document.getElementById('login-screen');
    const gameScreen = document.getElementById('game-screen');
    const overScreen = document.getElementById('over-screen');
    const usernameInput = document.getElementById('username-input');
    const loginBtn = document.getElementById('login-btn');
    const loginError = document.getElementById('login-error');
    const loginRank = document.getElementById('login-rank');
    const hudName = document.getElementById('hud-name');
    const hudScore = document.getElementById('hud-score');
    const hudTime = document.getElementById('hud-time');
    const resultScore = document.getElementById('result-score');
    const resultTime = document.getElementById('result-time');
    const retryBtn = document.getElementById('retry-btn');
    const overRank = document.getElementById('over-rank');
    const canvas = document.getElementById('game-canvas');

    const input = new InputManager();

    async function loadRanking(containerId) {
        try {
            const data = await API.getRanking(0, 10);
            API.renderRanking(containerId, data);
        } catch (e) {
            console.warn('排行榜加载失败', e);
        }
    }

    function showScreen(screen) {
        loginScreen.style.display = 'none';
        gameScreen.style.display = 'none';
        overScreen.style.display = 'none';
        screen.style.display = 'flex';
    }

    loginBtn.addEventListener('click', async () => {
        const name = usernameInput.value.trim();
        if (!name) {
            loginError.textContent = '请输入用户名';
            return;
        }
        loginError.textContent = '';
        loginBtn.disabled = true;
        try {
            currentPlayer = await API.register(name);
            hudName.textContent = currentPlayer.name;
            startGame();
        } catch (e) {
            loginError.textContent = e.message || '登录失败';
        } finally {
            loginBtn.disabled = false;
        }
    });

    usernameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') loginBtn.click();
    });

    function startGame() {
        showScreen(gameScreen);
        if (game) game.stop();
        game = new Game(canvas, input, onGameOver);

        const hudInterval = setInterval(() => {
            if (!game || game.state !== 'playing') {
                clearInterval(hudInterval);
                return;
            }
            hudScore.textContent = Math.floor(game.score);
            hudTime.textContent = Math.floor(game.time) + 's';
        }, 100);

        game.start();
    }

    async function onGameOver(score, time) {
        resultScore.textContent = score;
        resultTime.textContent = time;
        showScreen(overScreen);

        if (currentPlayer) {
            try {
                await API.submitScore(currentPlayer.id, score, time);
            } catch (e) {
                console.warn('提交分数失败', e);
            }
        }
        loadRanking('over-rank');
    }

    retryBtn.addEventListener('click', () => {
        startGame();
    });

    loadRanking('login-rank');
    usernameInput.focus();
})();
