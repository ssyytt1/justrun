class Game {
    constructor(canvas, inputManager, onGameOver) {
        this.canvas = canvas;
        this.input = inputManager;
        this.onGameOver = onGameOver;

        this.renderer = new Renderer(canvas);
        this.player = new Player();
        this.track = new Track();

        this.state = 'menu';
        this.speed = 300;       // 像素/秒
        this.score = 0;
        this.time = 0;
        this.lastTime = 0;
        this.running = false;
    }

    start() {
        this.player.reset();
        this.track.reset();
        this.state = 'playing';
        this.speed = 300;
        this.score = 0;
        this.time = 0;
        this.lastTime = 0;

        // 同步地面Y
        this.player.GROUND_Y = this.renderer.GROUND_Y;
        this.player.y = this.renderer.GROUND_Y;
        this.player.x = this.renderer.W * 0.15;

        this.running = true;
        requestAnimationFrame((t) => this.loop(t));
    }

    loop(timestamp) {
        if (!this.running) return;

        if (this.lastTime === 0) this.lastTime = timestamp;
        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
        this.lastTime = timestamp;

        this.update(dt);
        this.render(dt);

        if (this.state === 'playing') {
            requestAnimationFrame((t) => this.loop(t));
        }
    }

    update(dt) {
        if (this.state !== 'playing') return;

        this.player.handleActions(this.input.consume());
        this.player.update(dt);

        // 加速
        this.speed += dt * 8;
        this.time += dt;

        this.track.update(this.speed, dt, this.renderer.W, this.renderer.GROUND_Y);

        const result = this.track.checkCollisions(this.player);
        if (result === 'hit') {
            this.gameOver();
            return;
        }
        if (typeof result === 'number' && result > 0) {
            this.score += result * 10;
        }

        // 距离分
        this.score += dt * this.speed * 0.05;
    }

    render(dt) {
        this.renderer.render(this.player, this.track, this.score, this.time, this.speed, dt);
    }

    gameOver() {
        this.state = 'over';
        this.running = false;
        this.score = Math.floor(this.score);
        this.time = Math.floor(this.time);
        if (this.onGameOver) {
            this.onGameOver(this.score, this.time);
        }
    }

    stop() {
        this.running = false;
    }
}
