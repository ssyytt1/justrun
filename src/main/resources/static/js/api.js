const API = {
    async register(name) {
        const res = await fetch('/api/players', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });
        if (res.status === 409) {
            // 用户名已存在，尝试获取
            const getRes = await fetch('/api/players/' + encodeURIComponent(name));
            if (!getRes.ok) throw new Error('获取玩家失败');
            return getRes.json();
        }
        if (!res.ok) throw new Error('注册失败');
        return res.json();
    },

    async submitScore(playerId, score, duration) {
        const res = await fetch('/api/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerId, score, duration })
        });
        if (!res.ok) throw new Error('提交分数失败');
        return res.json();
    },

    async getRanking(page = 0, size = 10) {
        const res = await fetch(`/api/scores/rank?page=${page}&size=${size}`);
        if (!res.ok) throw new Error('获取排行榜失败');
        return res.json();
    },

    renderRanking(containerId, data) {
        const el = document.getElementById(containerId);
        if (!el || !data.content || data.content.length === 0) {
            if (el) el.innerHTML = '<h3>排行榜</h3><p style="color:#555;font-size:0.85rem">暂无记录</p>';
            return;
        }
        let html = '<h3>排行榜</h3>';
        data.content.forEach((item, i) => {
            html += `<div class="rank-row">
                <span class="rank-pos">${i + 1}</span>
                <span class="rank-name">${item.playerName}</span>
                <span class="rank-score">${item.score}</span>
            </div>`;
        });
        el.innerHTML = html;
    }
};
