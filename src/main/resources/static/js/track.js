function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
}

class Track {
    constructor() {
        this.obstacles = [];
        this.coins = [];
        this.obstacleFactory = new ObstacleFactory();
        this.coinFactory = new CoinFactory();
    }

    update(speed, dt, screenW, groundY) {
        for (const o of this.obstacles) o.update(speed, dt);
        for (const c of this.coins) c.update(speed, dt);

        this.obstacles = this.obstacles.filter(o => o.active);
        this.coins = this.coins.filter(c => c.active);

        this.obstacles.push(...this.obstacleFactory.generate(screenW, speed, groundY));
        this.coins.push(...this.coinFactory.generate(screenW, speed, groundY));
    }

    checkCollisions(player) {
        const pBox = player.getHitbox();

        for (const o of this.obstacles) {
            if (!o.active) continue;
            if (rectsOverlap(pBox, o.getHitbox())) {
                return 'hit';
            }
        }

        let collected = 0;
        for (const c of this.coins) {
            if (!c.active || c.collected) continue;
            if (rectsOverlap(pBox, c.getHitbox())) {
                c.collected = true;
                collected++;
            }
        }
        return collected;
    }

    reset() {
        this.obstacles = [];
        this.coins = [];
        this.obstacleFactory.reset();
        this.coinFactory.reset();
    }
}
