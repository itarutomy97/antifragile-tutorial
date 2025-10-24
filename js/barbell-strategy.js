/**
 * BarbellStrategy - バーベル戦略の実装
 *
 * バーベル戦略：
 * - 大部分を安全資産に配分
 * - 小部分を高リスク・高リターンに配分
 * - 中途半端なリスクを避ける
 *
 * これにより：
 * - 損失は限定的
 * - 上振れの恩恵は最大化
 */

class BarbellStrategy {
    constructor() {
        // 推奨される配分（初心者向け）
        this.recommendedSafePercentage = 70;
        this.recommendedRiskyPercentage = 30;

        // 戦略のパフォーマンス履歴
        this.performanceHistory = [];

        // ベスト戦略（最も成果が出た配分）
        this.bestAllocation = {
            safePercentage: 70,
            riskyPercentage: 30,
            totalProfit: 0
        };
    }

    /**
     * バーベル戦略を実行
     * @param {number} totalResources - 総リソース
     * @param {number} riskyPercentage - リスキーな投資の割合（0-100）
     * @param {ConvexityEngine} convexityEngine - 凸性エンジンのインスタンス
     * @returns {object} - 実行結果
     */
    execute(totalResources, riskyPercentage, convexityEngine) {
        const safePercentage = 100 - riskyPercentage;

        // リソースを分割
        const safeInvestment = totalResources * (safePercentage / 100);
        const riskyInvestment = totalResources * (riskyPercentage / 100);

        // 安全な行動を実行
        const safeResult = convexityEngine.executeSafeAction(safeInvestment);

        // リスキーな行動を実行
        const riskyResult = convexityEngine.executeRiskyAction(riskyInvestment);

        // 総合結果
        const totalReturn = safeResult.return + riskyResult.return;
        const totalProfit = totalReturn - totalResources;

        // パフォーマンスを記録
        this._recordPerformance(safePercentage, riskyPercentage, totalProfit);

        // ベスト戦略を更新
        if (totalProfit > this.bestAllocation.totalProfit) {
            this.bestAllocation = {
                safePercentage: safePercentage,
                riskyPercentage: riskyPercentage,
                totalProfit: totalProfit
            };
        }

        return {
            safeResult: safeResult,
            riskyResult: riskyResult,
            totalReturn: totalReturn,
            totalProfit: totalProfit,
            allocation: {
                safe: safePercentage,
                risky: riskyPercentage
            }
        };
    }

    /**
     * パフォーマンスを記録
     * @private
     */
    _recordPerformance(safePercentage, riskyPercentage, profit) {
        this.performanceHistory.push({
            safePercentage: safePercentage,
            riskyPercentage: riskyPercentage,
            profit: profit,
            timestamp: Date.now()
        });

        // 履歴は直近100件まで
        if (this.performanceHistory.length > 100) {
            this.performanceHistory.shift();
        }
    }

    /**
     * 推奨配分を動的に調整
     * パフォーマンス履歴から学習
     */
    updateRecommendation() {
        if (this.performanceHistory.length < 5) {
            return; // データが少ない場合は調整しない
        }

        // 直近10回の平均を計算
        const recentHistory = this.performanceHistory.slice(-10);

        // 利益が出ている配分の平均を取る
        const profitableAllocations = recentHistory.filter(h => h.profit > 0);

        if (profitableAllocations.length > 0) {
            const avgRiskyPercentage = profitableAllocations.reduce(
                (sum, h) => sum + h.riskyPercentage, 0
            ) / profitableAllocations.length;

            // 推奨を少しずつ調整（急激な変更を避ける）
            this.recommendedRiskyPercentage = Math.round(
                this.recommendedRiskyPercentage * 0.7 + avgRiskyPercentage * 0.3
            );

            this.recommendedSafePercentage = 100 - this.recommendedRiskyPercentage;
        }
    }

    /**
     * バーベル戦略の評価
     * 極端な配分（0-10%または90-100%）を評価
     */
    evaluateStrategy(riskyPercentage) {
        let rating = 'good';
        let message = '';

        if (riskyPercentage === 0) {
            rating = 'too_safe';
            message = '⚠️ 全て安全では成長が遅い！少しは冒険してみよう';
        } else if (riskyPercentage >= 1 && riskyPercentage <= 20) {
            rating = 'excellent';
            message = '✅ 理想的なバーベル戦略！安全を確保しつつチャレンジ！';
        } else if (riskyPercentage >= 21 && riskyPercentage <= 40) {
            rating = 'good';
            message = '👍 良いバランス！リスクを取りつつ安定性もある';
        } else if (riskyPercentage >= 41 && riskyPercentage <= 60) {
            rating = 'moderate';
            message = '🤔 中途半端かも？もう少し安全寄りか冒険寄りに';
        } else if (riskyPercentage >= 61 && riskyPercentage <= 80) {
            rating = 'risky';
            message = '⚠️ リスクが高い！大きな失敗に注意';
        } else if (riskyPercentage >= 81 && riskyPercentage <= 100) {
            rating = 'very_risky';
            message = '🔥 危険な配分！凸性ボーナスがあっても破綻のリスク';
        }

        return {
            rating: rating,
            message: message,
            riskyPercentage: riskyPercentage,
            safePercentage: 100 - riskyPercentage
        };
    }

    /**
     * ケリー基準に基づく推奨サイズを計算
     * f* = (p * b - q) / b
     * p: 勝率, q: 負率, b: オッズ
     */
    calculateKellyCriterion(winRate, odds) {
        const loseRate = 1 - winRate;
        const kellyCriterion = (winRate * odds - loseRate) / odds;

        // 安全係数を適用（推奨の50%）
        const safeKelly = Math.max(0, kellyCriterion * 0.5);

        return {
            fullKelly: Math.max(0, kellyCriterion),
            safeKelly: safeKelly,
            recommendedPercentage: Math.round(safeKelly * 100)
        };
    }

    /**
     * ポートフォリオの統計を計算
     */
    getPortfolioStats() {
        if (this.performanceHistory.length === 0) {
            return null;
        }

        const profits = this.performanceHistory.map(h => h.profit);

        // 平均利益
        const avgProfit = profits.reduce((sum, p) => sum + p, 0) / profits.length;

        // 最大ドローダウン
        let maxDrawdown = 0;
        let peak = profits[0];

        for (const profit of profits) {
            if (profit > peak) {
                peak = profit;
            }
            const drawdown = peak - profit;
            if (drawdown > maxDrawdown) {
                maxDrawdown = drawdown;
            }
        }

        // 分散
        const variance = profits.reduce((sum, p) => {
            return sum + Math.pow(p - avgProfit, 2);
        }, 0) / profits.length;

        const standardDeviation = Math.sqrt(variance);

        // シャープレシオ（リスク調整後リターン）
        const sharpeRatio = standardDeviation > 0 ? avgProfit / standardDeviation : 0;

        return {
            avgProfit: avgProfit,
            maxDrawdown: maxDrawdown,
            standardDeviation: standardDeviation,
            sharpeRatio: sharpeRatio,
            totalTrades: this.performanceHistory.length
        };
    }

    /**
     * 学習した教訓を取得
     */
    getLessons() {
        const stats = this.getPortfolioStats();

        if (!stats) {
            return [];
        }

        const lessons = [];

        // シャープレシオに基づくアドバイス
        if (stats.sharpeRatio > 1.5) {
            lessons.push({
                icon: '🏆',
                title: '優秀なリスク管理',
                description: `リスク調整後リターンが excellent！この調子で続けよう。`
            });
        } else if (stats.sharpeRatio < 0.5) {
            lessons.push({
                icon: '📊',
                title: 'バランスを見直そう',
                description: `リスクに対してリターンが小さいかも。配分を調整してみよう。`
            });
        }

        // ベスト戦略のアドバイス
        if (this.bestAllocation.totalProfit > 0) {
            lessons.push({
                icon: '💡',
                title: 'あなたのベスト配分',
                description: `安全${this.bestAllocation.safePercentage}% : 冒険${this.bestAllocation.riskyPercentage}% が最も良い結果でした。`
            });
        }

        return lessons;
    }

    /**
     * 戦略の状態を取得
     */
    getState() {
        return {
            recommendedSafePercentage: this.recommendedSafePercentage,
            recommendedRiskyPercentage: this.recommendedRiskyPercentage,
            bestAllocation: this.bestAllocation,
            performanceHistory: this.performanceHistory,
            portfolioStats: this.getPortfolioStats(),
            lessons: this.getLessons()
        };
    }
}
