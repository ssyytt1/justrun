class Player {
    constructor() {
        this.GROUND_Y = 0;       // 地面Y坐标（由renderer设置）
        this.WIDTH = 40;
        this.HEIGHT = 55;
        this.DUCK_HEIGHT = 30;

        this.x = 0;              // 屏幕固定X位置
        this.y = 0;              // 当前Y（底部坐标）
        this.vy = 0;             // 纵向速度
        this.GRAVITY = 2200;    // Canvas Y轴向下，重力为正
        this.JUMP_SPEED = -850; // 跳跃向上 = Y减小
        this.MAX_JUMPS = 2;      // 二段跳

        this.jumpCount = 0;
        this.isGrounded = true;
        this.isDucking = false;
        this.duckTimer = 0;
        this.DUCK_DURATION = 0.5;

        this.runFrame = 0;
        this.runTimer = 0;

        this.alive = true;
    }

    jump() {
        if (this.jumpCount < this.MAX_JUMPS) {
            this.vy = this.JUMP_SPEED;
            this.isGrounded = false;
            this.isDucking = false;
            this.jumpCount++;
        }
    }

    duck() {
        if (this.isGrounded && !this.isDucking) {
            this.isDucking = true;
            this.duckTimer = this.DUCK_DURATION;
        }
    }

    handleActions(actions) {
        for (const a of actions) {
            if (a === 'jump') this.jump();
            if (a === 'duck') this.duck();
        }
    }

    update(dt) {
        // 重力
        if (!this.isGrounded) {
            this.vy += this.GRAVITY * dt;
            this.y += this.vy * dt;

            if (this.y >= this.GROUND_Y) {
                this.y = this.GROUND_Y;
                this.vy = 0;
                this.isGrounded = true;
                this.jumpCount = 0;
            }
        }

        // 下蹲计时
        if (this.isDucking) {
            this.duckTimer -= dt;
            if (this.duckTimer <= 0) {
                this.isDucking = false;
            }
        }

        // 跑步帧动画
        this.runTimer += dt;
        if (this.runTimer > 0.08) {
            this.runTimer = 0;
            this.runFrame = (this.runFrame + 1) % 4;
        }
    }

    // 碰撞矩形
    getHitbox() {
        const h = this.isDucking ? this.DUCK_HEIGHT : this.HEIGHT;
        const yTop = this.y - h;
        const shrink = 6; // 缩小碰撞体，手感更好
        return {
            x: this.x + shrink,
            y: yTop + shrink,
            w: this.WIDTH - shrink * 2,
            h: h - shrink * 2
        };
    }

    reset() {
        this.y = this.GROUND_Y;
        this.vy = 0;
        this.jumpCount = 0;
        this.isGrounded = true;
        this.isDucking = false;
        this.duckTimer = 0;
        this.alive = true;
        this.runFrame = 0;
    }
}
