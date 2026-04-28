class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());

        this.bgOffset1 = 0;
        this.bgOffset2 = 0;
        this.groundOffset = 0;
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.W = this.canvas.width;
        this.H = this.canvas.height;
        this.GROUND_Y = this.H * 0.78;
    }

    updateOffsets(speed, dt) {
        this.bgOffset1 += speed * 0.1 * dt;
        this.bgOffset2 += speed * 0.3 * dt;
        this.groundOffset += speed * dt;
    }

    render(player, track, score, time, speed, dt) {
        this.updateOffsets(speed, dt);
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.W, this.H);

        this.drawSky();
        this.drawFarMountains();
        this.drawNearBuildings();
        this.drawGround();
        this.drawCoins(track.coins);
        this.drawObstacles(track.obstacles);
        this.drawPlayer(player);
    }

    drawSky() {
        const ctx = this.ctx;
        const grad = ctx.createLinearGradient(0, 0, 0, this.GROUND_Y);
        grad.addColorStop(0, '#1a1a3e');
        grad.addColorStop(0.5, '#2d2b55');
        grad.addColorStop(1, '#3d3a6e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.W, this.GROUND_Y);

        // 星星
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        for (let i = 0; i < 30; i++) {
            const sx = (i * 137.5 + 50) % this.W;
            const sy = (i * 73.1 + 20) % (this.GROUND_Y * 0.5);
            ctx.fillRect(sx, sy, 1.5, 1.5);
        }
    }

    drawFarMountains() {
        const ctx = this.ctx;
        const offset = this.bgOffset1 % 400;
        ctx.fillStyle = '#252545';
        for (let x = -offset; x < this.W + 400; x += 400) {
            ctx.beginPath();
            ctx.moveTo(x, this.GROUND_Y);
            ctx.lineTo(x + 100, this.GROUND_Y - 100);
            ctx.lineTo(x + 200, this.GROUND_Y - 60);
            ctx.lineTo(x + 300, this.GROUND_Y - 120);
            ctx.lineTo(x + 400, this.GROUND_Y);
            ctx.closePath();
            ctx.fill();
        }
    }

    drawNearBuildings() {
        const ctx = this.ctx;
        const offset = this.bgOffset2 % 300;
        ctx.fillStyle = '#1e1e3a';
        for (let x = -offset; x < this.W + 300; x += 60) {
            const h = 40 + Math.abs(Math.sin(x * 0.05)) * 60;
            ctx.fillRect(x, this.GROUND_Y - h, 50, h);
            // 窗户
            ctx.fillStyle = 'rgba(255,200,50,0.15)';
            for (let wy = this.GROUND_Y - h + 8; wy < this.GROUND_Y - 8; wy += 14) {
                for (let wx = x + 6; wx < x + 44; wx += 12) {
                    ctx.fillRect(wx, wy, 6, 8);
                }
            }
            ctx.fillStyle = '#1e1e3a';
        }
    }

    drawGround() {
        const ctx = this.ctx;
        // 地面
        const grad = ctx.createLinearGradient(0, this.GROUND_Y, 0, this.H);
        grad.addColorStop(0, '#4a4a4a');
        grad.addColorStop(1, '#333');
        ctx.fillStyle = grad;
        ctx.fillRect(0, this.GROUND_Y, this.W, this.H - this.GROUND_Y);

        // 地面线
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.GROUND_Y);
        ctx.lineTo(this.W, this.GROUND_Y);
        ctx.stroke();

        // 滚动纹理
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        const gap = 50;
        const off = this.groundOffset % gap;
        for (let x = -off; x < this.W + gap; x += gap) {
            ctx.beginPath();
            ctx.moveTo(x, this.GROUND_Y + 5);
            ctx.lineTo(x, this.H);
            ctx.stroke();
        }
    }

    drawPlayer(player) {
        const ctx = this.ctx;
        const px = player.x;
        const py = player.GROUND_Y; // 地面基准
        player.GROUND_Y = this.GROUND_Y; // 同步地面Y给player

        const footY = player.y;
        const isDucking = player.isDucking;
        const bodyH = isDucking ? 25 : 45;
        const bodyW = isDucking ? 45 : 30;
        const headR = 12;

        const bodyBottom = footY;
        const bodyTop = bodyBottom - bodyH;
        const headY = bodyTop - headR + 2;

        // 阴影
        const shadowScale = Math.max(0.3, 1 - (py - footY) / 200);
        ctx.fillStyle = `rgba(0,0,0,${0.25 * shadowScale})`;
        ctx.beginPath();
        ctx.ellipse(px + bodyW / 2, py + 2, bodyW * shadowScale * 0.6, 4 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // 腿
        ctx.fillStyle = '#2c3e50';
        if (isDucking) {
            // 滑铲姿势 - 腿前伸
            ctx.fillRect(px - 10, bodyBottom - 10, bodyW + 20, 10);
        } else if (!player.isGrounded) {
            // 空中 - 腿收起
            ctx.fillRect(px + 2, bodyBottom - 12, 10, 12);
            ctx.fillRect(px + bodyW - 12, bodyBottom - 12, 10, 12);
        } else {
            // 跑步帧
            const f = player.runFrame;
            const legOffset = [0, 5, 0, -5][f];
            ctx.fillRect(px + 3, bodyBottom - 12 + legOffset, 9, 12);
            ctx.fillRect(px + bodyW - 12, bodyBottom - 12 - legOffset, 9, 12);
        }

        // 身体
        ctx.fillStyle = isDucking ? '#29b6f6' : '#4fc3f7';
        ctx.fillRect(px, bodyTop, bodyW, bodyH);

        // 头
        ctx.beginPath();
        ctx.arc(px + bodyW / 2, headY, headR, 0, Math.PI * 2);
        ctx.fillStyle = '#e0e0e0';
        ctx.fill();

        // 眼睛
        ctx.fillStyle = '#333';
        ctx.fillRect(px + bodyW / 2 + 3, headY - 2, 3, 3);
    }

    drawObstacles(obstacles) {
        const ctx = this.ctx;
        for (const o of obstacles) {
            if (!o.active) continue;

            if (o.type === 'ground') {
                // 地面刺/箱子
                ctx.fillStyle = o.color;
                ctx.fillRect(o.x, o.y, o.w, o.h);
                // 顶部高亮
                ctx.fillStyle = o.colorDark;
                ctx.fillRect(o.x, o.y, o.w, 4);
                // 刺效果
                ctx.fillStyle = o.color;
                const spikeW = o.w / 3;
                for (let i = 0; i < 3; i++) {
                    ctx.beginPath();
                    ctx.moveTo(o.x + i * spikeW, o.y);
                    ctx.lineTo(o.x + i * spikeW + spikeW / 2, o.y - 8);
                    ctx.lineTo(o.x + (i + 1) * spikeW, o.y);
                    ctx.closePath();
                    ctx.fill();
                }
            } else {
                // 飞行障碍 - 鸟/无人机
                ctx.fillStyle = o.color;
                ctx.fillRect(o.x, o.y, o.w, o.h);
                // 翅膀
                const wingY = Math.sin(o.wingPhase) * 5;
                ctx.fillStyle = o.colorDark;
                ctx.beginPath();
                ctx.moveTo(o.x + o.w * 0.3, o.y + o.h / 2);
                ctx.lineTo(o.x + o.w * 0.5, o.y - 10 + wingY);
                ctx.lineTo(o.x + o.w * 0.7, o.y + o.h / 2);
                ctx.closePath();
                ctx.fill();
                // 眼睛
                ctx.fillStyle = '#fff';
                ctx.fillRect(o.x + o.w - 7, o.y + 4, 4, 4);
            }
        }
    }

    drawCoins(coins) {
        const ctx = this.ctx;
        for (const c of coins) {
            if (!c.active) continue;

            if (c.collected) {
                // 拾取动画 - 上浮淡出
                ctx.globalAlpha = 1 - c.collectAnim / 0.3;
                ctx.fillStyle = '#ffd700';
                ctx.font = `bold ${16}px sans-serif`;
                ctx.fillText('+10', c.x - 8, c.y - 20 - c.collectAnim * 60);
                ctx.globalAlpha = 1;
                continue;
            }

            const scaleX = Math.abs(Math.cos(c.rotation));
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.scale(scaleX, 1);
            ctx.beginPath();
            ctx.arc(0, 0, c.r, 0, Math.PI * 2);
            ctx.fillStyle = '#ffd700';
            ctx.fill();
            ctx.strokeStyle = '#ffab00';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
        }
    }
}
