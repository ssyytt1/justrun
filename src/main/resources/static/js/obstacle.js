// 障碍物类型:
// ground - 地面障碍(刺/箱子), 需要跳跃躲避
// flying - 飞行障碍(鸟/无人机), 需要下蹲躲避
class Obstacle {
    constructor(type, x, groundY) {
        this.type = type;  // ground | flying
        this.x = x;
        this.active = true;

        if (type === 'ground') {
            this.w = 30 + Math.random() * 15;
            this.h = 30 + Math.random() * 20;
            this.y = groundY - this.h;
            this.color = '#f44336';
            this.colorDark = '#b71c1c';
        } else {
            // 飞行物在头部高度
            this.w = 35;
            this.h = 20;
            this.y = groundY - 75; // 站立时头部高度
            this.color = '#ff9800';
            this.colorDark = '#e65100';
            this.wingPhase = 0;
        }
    }

    update(speed, dt) {
        this.x -= speed * dt;
        if (this.x < -60) this.active = false;
        if (this.type === 'flying') {
            this.wingPhase += dt * 8;
            this.y += Math.sin(this.wingPhase) * 0.5; // 轻微上下浮动
        }
    }

    getHitbox() {
        return { x: this.x, y: this.y, w: this.w, h: this.h };
    }
}

class ObstacleFactory {
    constructor() {
        this.nextSpawnX = 600;
    }

    generate(screenW, speed, groundY) {
        const result = [];
        const gap = Math.max(180, 350 - speed * 5);

        this.nextSpawnX -= speed * 0.016; // 粗略用一帧的位移
        if (this.nextSpawnX <= screenW) {
            const type = Math.random() < 0.35 ? 'flying' : 'ground';
            result.push(new Obstacle(type, screenW + 50, groundY));

            // 偶尔连续两个地面障碍
            if (type === 'ground' && Math.random() < 0.25) {
                result.push(new Obstacle('ground', screenW + 50 + 50 + Math.random() * 30, groundY));
            }

            this.nextSpawnX = screenW + gap + Math.random() * gap * 0.5;
        }
        return result;
    }

    reset() {
        this.nextSpawnX = 600;
    }
}
