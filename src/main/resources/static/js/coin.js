class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.r = 10;
        this.active = true;
        this.collected = false;
        this.rotation = Math.random() * Math.PI * 2;
        this.collectAnim = 0; // 拾取动画
    }

    update(speed, dt) {
        this.x -= speed * dt;
        this.rotation += dt * 5;
        if (this.x < -20) this.active = false;
        if (this.collected) {
            this.collectAnim += dt;
            if (this.collectAnim > 0.3) this.active = false;
        }
    }

    getHitbox() {
        return { x: this.x - this.r, y: this.y - this.r, w: this.r * 2, h: this.r * 2 };
    }
}

class CoinFactory {
    constructor() {
        this.nextSpawnX = 400;
    }

    generate(screenW, speed, groundY) {
        const result = [];
        const gap = Math.max(120, 250 - speed * 3);

        this.nextSpawnX -= speed * 0.016;
        if (this.nextSpawnX <= screenW) {
            // 随机高度: 地面附近、跳跃高度、二段跳高度
            const heights = [groundY - 30, groundY - 70, groundY - 130];
            const baseY = heights[Math.floor(Math.random() * heights.length)];
            const count = 3 + Math.floor(Math.random() * 5);

            for (let i = 0; i < count; i++) {
                result.push(new Coin(screenW + 50 + i * 30, baseY));
            }

            this.nextSpawnX = screenW + gap + Math.random() * gap;
        }
        return result;
    }

    reset() {
        this.nextSpawnX = 400;
    }
}
