/**
 * AntiFragile Adventure Game - メインゲームロジック
 *
 * 中学生でも楽しく反脆弱性を学べるゲーム
 */

class AntiFragileGame {
    constructor() {
        // ゲームエンジン
        this.convexityEngine = new ConvexityEngine();
        this.barbellStrategy = new BarbellStrategy();

        // ゲーム状態
        this.prosperity = 1000; // 村の繁栄度（初期値）
        this.days = 0;
        this.dailyResources = 100; // 毎日使えるリソース
        this.currentRiskyPercentage = 30; // 初期配分

        // 履歴
        this.prosperityHistory = [1000];
        this.convexityHistory = [1.0];
        this.resultsHistory = [];

        // 目標
        this.targetProsperity = 5000;

        // UI要素
        this.initializeUI();

        // チャート
        this.chart = null;
        this.initializeChart();

        // イベントリスナー
        this.setupEventListeners();

        // チュートリアル表示
        this.showTutorial();
    }

    /**
     * UI要素の初期化
     */
    initializeUI() {
        // Stats
        this.prosperityEl = document.getElementById('prosperity');
        this.convexityBonusEl = document.getElementById('convexity-bonus');
        this.daysEl = document.getElementById('days');
        this.learningLevelEl = document.getElementById('learning-level');

        // Barbell UI
        this.allocationSlider = document.getElementById('allocation-slider');
        this.sliderValue = document.getElementById('slider-value');
        this.safeBar = document.getElementById('safe-bar');
        this.riskyBar = document.getElementById('risky-bar');
        this.safePercentage = document.getElementById('safe-percentage');
        this.riskyPercentage = document.getElementById('risky-percentage');

        // Expected Outcomes
        this.safeInvestmentEl = document.getElementById('safe-investment');
        this.safeExpectedEl = document.getElementById('safe-expected');
        this.riskyInvestmentEl = document.getElementById('risky-investment');
        this.riskyExpectedEl = document.getElementById('risky-expected');
        this.maxLossEl = document.getElementById('max-loss');

        // Buttons
        this.executeDayBtn = document.getElementById('execute-day');
        this.startGameBtn = document.getElementById('start-game');
        this.playAgainBtn = document.getElementById('play-again');
        this.helpBtn = document.getElementById('help-btn');

        // Event Log
        this.eventLog = document.getElementById('event-log');

        // Knowledge List
        this.knowledgeList = document.getElementById('knowledge-list');

        // Modals
        this.tutorialModal = document.getElementById('tutorial-modal');
        this.victoryModal = document.getElementById('victory-modal');
    }

    /**
     * イベントリスナーのセットアップ
     */
    setupEventListeners() {
        // スライダー変更
        this.allocationSlider.addEventListener('input', (e) => {
            this.currentRiskyPercentage = parseInt(e.target.value);
            this.updateBarbellUI();
        });

        // 実行ボタン
        this.executeDayBtn.addEventListener('click', () => {
            this.executeDay();
        });

        // スタートボタン
        this.startGameBtn.addEventListener('click', () => {
            this.hideTutorial();
        });

        // もう一度プレイ
        this.playAgainBtn.addEventListener('click', () => {
            this.resetGame();
        });

        // ヘルプボタン
        this.helpBtn.addEventListener('click', () => {
            this.showHelp();
        });
    }

    /**
     * チュートリアル表示
     */
    showTutorial() {
        this.tutorialModal.classList.remove('hidden');
    }

    /**
     * チュートリアル非表示
     */
    hideTutorial() {
        this.tutorialModal.classList.add('hidden');
        this.updateBarbellUI();
    }

    /**
     * ヘルプ表示
     */
    showHelp() {
        alert(`【反脆弱な冒険者 - ヘルプ】

🎯 ゲームの目的
村の繁栄度を${this.targetProsperity}まで成長させよう！

📊 バーベル戦略
・安全な農業：確実だけど成長は遅い
・リスキーな探索：失敗もあるけど成功すると大きい
・バランスが重要！

💡 凸性ボーナス
・成功するほど次回の報酬が増える
・これが「反脆弱性」の核心！

📚 失敗は学び
・失敗すると学習レベルが上がる
・新しい知識が解放される
・失敗の損失は上限があるので安心

✨ コツ
・最初は安全70%：冒険30%がおすすめ
・たくさん試すほど良い結果に当たる
・凸性ボーナスを育てよう`);
    }

    /**
     * バーベルUIの更新
     */
    updateBarbellUI() {
        const safePercent = 100 - this.currentRiskyPercentage;

        // スライダー値
        this.sliderValue.textContent = this.currentRiskyPercentage;

        // パーセンテージ表示
        this.safePercentage.textContent = `${safePercent}%`;
        this.riskyPercentage.textContent = `${this.currentRiskyPercentage}%`;

        // バーのサイズ調整（視覚的フィードバック）
        this.safeBar.style.flex = safePercent;
        this.riskyBar.style.flex = this.currentRiskyPercentage;

        // 期待値計算
        const expectations = this.convexityEngine.calculateBarbellExpectation(
            this.dailyResources,
            this.currentRiskyPercentage
        );

        // 期待値表示
        this.safeInvestmentEl.textContent = expectations.safeInvestment;
        this.safeExpectedEl.textContent = `+${expectations.safeExpected}`;

        this.riskyInvestmentEl.textContent = expectations.riskyInvestment;
        this.riskyExpectedEl.textContent =
            `+${expectations.riskyExpectedMin} 〜 +${expectations.riskyExpectedMax}`;
        this.maxLossEl.textContent = expectations.maxLoss;

        // 戦略評価
        const evaluation = this.barbellStrategy.evaluateStrategy(this.currentRiskyPercentage);

        // ボタンのツールチップとして表示
        this.executeDayBtn.title = evaluation.message;
    }

    /**
     * 1日を実行
     */
    executeDay() {
        // ボタンを一時的に無効化
        this.executeDayBtn.disabled = true;
        this.executeDayBtn.textContent = '実行中...';

        // アニメーション後に実行
        setTimeout(() => {
            this._executeDay();
            this.executeDayBtn.disabled = false;
            this.executeDayBtn.textContent = '⏱️ 今日を実行する';
        }, 500);
    }

    /**
     * 1日の実行（内部処理）
     */
    _executeDay() {
        this.days++;

        // バーベル戦略を実行
        const result = this.barbellStrategy.execute(
            this.dailyResources,
            this.currentRiskyPercentage,
            this.convexityEngine
        );

        // 繁栄度を更新
        this.prosperity += result.totalProfit;

        // 結果を記録
        this.resultsHistory.push(result);
        this.prosperityHistory.push(this.prosperity);
        this.convexityHistory.push(this.convexityEngine.convexityMultiplier);

        // UIを更新
        this.updateStats();
        this.updateEventLog(result);
        this.updateKnowledgePanel();
        this.updateChart();

        // 推奨配分を更新
        this.barbellStrategy.updateRecommendation();

        // 勝利判定
        if (this.prosperity >= this.targetProsperity) {
            this.showVictory();
        }

        // 敗北判定（繁栄度が0以下）
        if (this.prosperity <= 0) {
            this.showDefeat();
        }
    }

    /**
     * 統計表示の更新
     */
    updateStats() {
        this.prosperityEl.textContent = Math.floor(this.prosperity);
        this.convexityBonusEl.textContent =
            `${this.convexityEngine.convexityMultiplier.toFixed(2)}x`;
        this.daysEl.textContent = this.days;
        this.learningLevelEl.textContent = this.convexityEngine.getState().learningLevel;

        // アニメーション
        this.prosperityEl.classList.add('highlight');
        setTimeout(() => {
            this.prosperityEl.classList.remove('highlight');
        }, 600);
    }

    /**
     * イベントログの更新
     */
    updateEventLog(result) {
        // 安全な行動のログ
        this._addEventLog(result.safeResult);

        // リスキーな行動のログ
        this._addEventLog(result.riskyResult);

        // 総合結果
        const totalMessage = result.totalProfit > 0
            ? `📈 今日の収支: +${Math.floor(result.totalProfit)} （繁栄度: ${Math.floor(this.prosperity)}）`
            : `📉 今日の収支: ${Math.floor(result.totalProfit)} （繁栄度: ${Math.floor(this.prosperity)}）`;

        this._addEventLog({
            type: result.totalProfit > 0 ? 'success' : 'failure',
            message: totalMessage
        });

        // スクロールを最新に
        this.eventLog.scrollTop = this.eventLog.scrollHeight;
    }

    /**
     * イベントログにアイテムを追加
     */
    _addEventLog(eventData) {
        const eventItem = document.createElement('div');
        eventItem.className = `event-item ${eventData.type}`;

        const icon = this._getEventIcon(eventData.type);

        eventItem.innerHTML = `
            <span class="event-icon">${icon}</span>
            <span class="event-text">${eventData.message}</span>
        `;

        this.eventLog.appendChild(eventItem);

        // ログが多すぎる場合は古いものを削除
        if (this.eventLog.children.length > 50) {
            this.eventLog.removeChild(this.eventLog.firstChild);
        }
    }

    /**
     * イベントアイコンの取得
     */
    _getEventIcon(type) {
        const icons = {
            'safe': '🌾',
            'success': '✨',
            'big_success': '🎉',
            'failure': '💔',
            'welcome': '🌅'
        };

        return icons[type] || '📝';
    }

    /**
     * 知識パネルの更新
     */
    updateKnowledgePanel() {
        const state = this.convexityEngine.getState();

        // 既存のアイテムをクリア
        this.knowledgeList.innerHTML = '';

        // 解放済み知識を表示
        if (state.unlockedKnowledge.length > 0) {
            state.unlockedKnowledge.forEach(knowledge => {
                const knowledgeItem = document.createElement('div');
                knowledgeItem.className = 'knowledge-item unlocked';
                knowledgeItem.innerHTML = `
                    <span class="knowledge-icon">📚</span>
                    <span class="knowledge-text">
                        <strong>${knowledge.title}</strong><br>
                        ${knowledge.description}
                    </span>
                `;
                this.knowledgeList.appendChild(knowledgeItem);
            });
        }

        // 次の知識のヒント
        const nextKnowledge = this.convexityEngine.knowledgeDatabase.find(k =>
            !state.unlockedKnowledge.some(uk => uk.id === k.id)
        );

        if (nextKnowledge) {
            const hintItem = document.createElement('div');
            hintItem.className = 'knowledge-item locked';
            hintItem.innerHTML = `
                <span class="knowledge-icon">🔒</span>
                <span class="knowledge-text">
                    次の知識：あと${nextKnowledge.requiredFailures - state.totalFailures}回の失敗で解放
                </span>
            `;
            this.knowledgeList.appendChild(hintItem);
        }
    }

    /**
     * チャートの初期化
     */
    initializeChart() {
        const canvas = document.getElementById('prosperity-chart');
        const ctx = canvas.getContext('2d');

        this.chart = {
            canvas: canvas,
            ctx: ctx,
            width: canvas.width,
            height: canvas.height
        };

        this.updateChart();
    }

    /**
     * チャートの更新
     */
    updateChart() {
        const ctx = this.chart.ctx;
        const width = this.chart.width;
        const height = this.chart.height;

        // クリア
        ctx.clearRect(0, 0, width, height);

        // データがない場合
        if (this.prosperityHistory.length < 2) {
            ctx.fillStyle = '#ccc';
            ctx.font = '16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('まだデータがありません', width / 2, height / 2);
            return;
        }

        // データの正規化
        const maxProsperity = Math.max(...this.prosperityHistory, this.targetProsperity);
        const minProsperity = Math.min(...this.prosperityHistory, 0);
        const maxConvexity = Math.max(...this.convexityHistory);

        // マージン
        const margin = { top: 20, right: 20, bottom: 30, left: 50 };
        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;

        // 軸の描画
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;

        // Y軸
        ctx.beginPath();
        ctx.moveTo(margin.left, margin.top);
        ctx.lineTo(margin.left, height - margin.bottom);
        ctx.stroke();

        // X軸
        ctx.beginPath();
        ctx.moveTo(margin.left, height - margin.bottom);
        ctx.lineTo(width - margin.right, height - margin.bottom);
        ctx.stroke();

        // 目標ライン
        const targetY = height - margin.bottom -
            ((this.targetProsperity - minProsperity) / (maxProsperity - minProsperity)) * chartHeight;

        ctx.strokeStyle = '#ff9800';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(margin.left, targetY);
        ctx.lineTo(width - margin.right, targetY);
        ctx.stroke();
        ctx.setLineDash([]);

        // 繁栄度のライン
        ctx.strokeStyle = '#4caf50';
        ctx.lineWidth = 3;
        ctx.beginPath();

        this.prosperityHistory.forEach((prosperity, index) => {
            const x = margin.left + (index / (this.prosperityHistory.length - 1)) * chartWidth;
            const y = height - margin.bottom -
                ((prosperity - minProsperity) / (maxProsperity - minProsperity)) * chartHeight;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // 凸性ボーナスのライン（右軸）
        ctx.strokeStyle = '#2196f3';
        ctx.lineWidth = 2;
        ctx.beginPath();

        this.convexityHistory.forEach((convexity, index) => {
            const x = margin.left + (index / (this.convexityHistory.length - 1)) * chartWidth;
            const y = height - margin.bottom - ((convexity - 1.0) / (maxConvexity - 1.0)) * chartHeight;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // ラベル
        ctx.fillStyle = '#666';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`繁栄度: ${Math.floor(this.prosperity)}`, margin.left, margin.top);
        ctx.fillText(`目標: ${this.targetProsperity}`, margin.left, margin.top + 15);
    }

    /**
     * 勝利画面
     */
    showVictory() {
        const stats = this.barbellStrategy.getPortfolioStats();
        const convexityScore = this.convexityEngine.calculateConvexityScore(this.resultsHistory);

        const statsHTML = `
            <div style="text-align: left;">
                <p><strong>🎯 達成日数:</strong> ${this.days}日</p>
                <p><strong>📊 最終繁栄度:</strong> ${Math.floor(this.prosperity)}</p>
                <p><strong>✨ 凸性ボーナス:</strong> ${this.convexityEngine.convexityMultiplier.toFixed(2)}x</p>
                <p><strong>📚 学習レベル:</strong> ${this.convexityEngine.getState().learningLevel}</p>
                <p><strong>🏆 解放した知識:</strong> ${this.convexityEngine.getState().knowledgeCount}個</p>
                ${stats ? `<p><strong>📈 平均利益:</strong> ${Math.floor(stats.avgProfit)}</p>` : ''}
                <p><strong>💡 凸性スコア:</strong> ${convexityScore.toFixed(2)}</p>
            </div>
            <p style="margin-top: 20px; color: #667eea; font-weight: bold;">
                あなたは反脆弱性を体験しました！<br>
                失敗から学び、ゆらぎを味方につける力を手に入れました。
            </p>
        `;

        document.getElementById('victory-stats').innerHTML = statsHTML;
        this.victoryModal.classList.remove('hidden');
    }

    /**
     * 敗北画面
     */
    showDefeat() {
        alert(`💔 村の繁栄度が0になりました...

でも大丈夫！失敗から学んだことは残ります。
もう一度チャレンジしましょう！

【学んだこと】
・リスクを取りすぎないこと
・バーベル戦略でバランスを取ること
・失敗は学びの機会

さあ、もう一度挑戦しよう！`);

        this.resetGame();
    }

    /**
     * ゲームのリセット
     */
    resetGame() {
        // 状態をリセット
        this.convexityEngine = new ConvexityEngine();
        this.barbellStrategy = new BarbellStrategy();
        this.prosperity = 1000;
        this.days = 0;
        this.currentRiskyPercentage = 30;
        this.prosperityHistory = [1000];
        this.convexityHistory = [1.0];
        this.resultsHistory = [];

        // UIをリセット
        this.updateStats();
        this.updateBarbellUI();
        this.updateChart();

        // イベントログをクリア
        this.eventLog.innerHTML = `
            <div class="event-item welcome">
                <span class="event-icon">🌅</span>
                <span class="event-text">新しい冒険の始まりです。賢く選択して村を繁栄させましょう！</span>
            </div>
        `;

        // 知識パネルをリセット
        this.knowledgeList.innerHTML = `
            <div class="knowledge-item locked">
                <span class="knowledge-icon">🔒</span>
                <span class="knowledge-text">失敗を経験すると新しい知識が解放されます</span>
            </div>
        `;

        // モーダルを閉じる
        this.victoryModal.classList.add('hidden');
    }
}

// ゲーム起動
document.addEventListener('DOMContentLoaded', () => {
    const game = new AntiFragileGame();
    console.log('🛡️ 反脆弱な冒険者 - ゲームを開始しました！');
});
