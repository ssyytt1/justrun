class InputManager {
    constructor() {
        this.actions = []; // 'jump' | 'duck'
        this._touchStart = null;

        document.addEventListener('keydown', (e) => {
            switch (e.code) {
                case 'ArrowUp': case 'KeyW': case 'Space':
                    e.preventDefault();
                    this.actions.push('jump');
                    break;
                case 'ArrowDown': case 'KeyS':
                    this.actions.push('duck');
                    break;
            }
        });

        document.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                this._touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
            }
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            if (!this._touchStart) return;
            const end = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY, t: Date.now() };
            const dy = end.y - this._touchStart.y;
            const dx = end.x - this._touchStart.x;
            const dt = end.t - this._touchStart.t;

            if (dt < 400) {
                if (dy > 40) {
                    this.actions.push('duck');
                } else {
                    // 点击或上滑都算跳跃（方便操作）
                    this.actions.push('jump');
                }
            }
            this._touchStart = null;
        }, { passive: true });
    }

    consume() {
        const a = this.actions.slice();
        this.actions.length = 0;
        return a;
    }
}
