/**
 * ConvexityEngine - 反脆弱性の核心ロジック
 *
 * 凸性（Convexity）の実装：
 * - 成功時：報酬が逓増する（上に凸な応答）
 * - 失敗時：損失は上限でキャップされる
 * - ゆらぎが大きいほど、平均リターンが上がる設計
 */

class ConvexityEngine {
    constructor() {
        // 凸性ボーナスの初期値
        this.convexityMultiplier = 1.0;

        // 学習レベル（失敗から学んだ回数）
        this.learningLevel = 1;

        // 失敗カウンター（連続失敗で学習が加速）
        this.consecutiveFailures = 0;

        // 成功カウンター
        this.totalSuccesses = 0;
        this.totalFailures = 0;

        // 知識データベース（解放される知識）
        this.unlockedKnowledge = [];

        // 知識リスト（失敗で段階的に解放される）
        this.knowledgeDatabase = [
            {
                id: 'failure_cap',
                requiredFailures: 1,
                title: '損失の上限',
                description: '失敗しても損失は一定額までしか出ないことを発見した！',
                bonus: 0.05
            },
            {
                id: 'volatility_benefit',
                requiredFailures: 3,
                title: 'ゆらぎの恩恵',
                description: '試行回数が多いほど、良い結果に当たる確率が上がることに気づいた！',
                bonus: 0.1
            },
            {
                id: 'compound_growth',
                requiredFailures: 5,
                title: '複利の力',
                description: '小さな成功が積み重なると、後半で大きく伸びることを学んだ！',
                bonus: 0.15
            },
            {
                id: 'risk_management',
                requiredFailures: 7,
                title: 'リスク管理',
                description: '安全と冒険のバランスが最も重要だと理解した！',
                bonus: 0.2
            },
            {
                id: 'antifragility',
                requiredFailures: 10,
                title: '反脆弱性の本質',
                description: '失敗するほど強くなる、真の反脆弱性を体得した！',
                bonus: 0.3
            }
        ];
    }

    /**
     * 安全な行動の結果を計算
     * @param {number} investment - 投資額
     * @returns {object} - 結果オブジェクト
     */
    executeSafeAction(investment) {
        // 安全な行動は確実に1倍のリターン（ゆるやかな成長）
        const baseReturn = investment * 1.0;

        // 学習レベルによる小さなボーナス
        const learningBonus = baseReturn * (this.learningLevel * 0.01);

        const totalReturn = baseReturn + learningBonus;

        return {
            type: 'safe',
            investment: investment,
            return: totalReturn,
            profit: totalReturn - investment,
            message: `🌾 農業で安定した収穫を得た。（+${Math.floor(totalReturn - investment)}）`
        };
    }

    /**
     * リスキーな行動の結果を計算（凸性あり）
     * @param {number} investment - 投資額
     * @returns {object} - 結果オブジェクト
     */
    executeRiskyAction(investment) {
        // 成功判定（60%の成功率）
        const successRoll = Math.random();
        const successThreshold = 0.60;

        if (successRoll < successThreshold) {
            // 成功！凸性ボーナスが適用される
            return this._handleSuccess(investment);
        } else {
            // 失敗...でも損失は限定的
            return this._handleFailure(investment);
        }
    }

    /**
     * 成功時の処理（凸性＝逓増リターン）
     * @private
     */
    _handleSuccess(investment) {
        this.totalSuccesses++;
        this.consecutiveFailures = 0;

        // 基礎リターン（1.5x）
        let baseReturn = investment * 1.5;

        // 凸性ボーナスを適用（成功するほど倍率が上がる）
        const convexityBonus = baseReturn * (this.convexityMultiplier - 1.0);

        // ランダムな上振れ（10-30%のボーナス）
        const randomBonus = baseReturn * (0.1 + Math.random() * 0.2);

        const totalReturn = baseReturn + convexityBonus + randomBonus;

        // 凸性ボーナスを少し上昇させる（成功の複利効果）
        this._increaseConvexityBonus();

        // 大成功判定（20%の確率）
        const isBigSuccess = Math.random() < 0.2;

        if (isBigSuccess) {
            const bigBonus = totalReturn * 0.5;
            return {
                type: 'big_success',
                investment: investment,
                return: totalReturn + bigBonus,
                profit: totalReturn + bigBonus - investment,
                message: `🎉 探索で大発見！凸性ボーナスのおかげで大きな成果！（+${Math.floor(totalReturn + bigBonus - investment)}）`,
                convexityMultiplier: this.convexityMultiplier
            };
        }

        return {
            type: 'success',
            investment: investment,
            return: totalReturn,
            profit: totalReturn - investment,
            message: `✨ 探索に成功！凸性ボーナス ${this.convexityMultiplier.toFixed(2)}x が効いている！（+${Math.floor(totalReturn - investment)}）`,
            convexityMultiplier: this.convexityMultiplier
        };
    }

    /**
     * 失敗時の処理（損失キャップ）
     * @private
     */
    _handleFailure(investment) {
        this.totalFailures++;
        this.consecutiveFailures++;

        // 損失は投資額の50%まで（損失キャップ）
        const lossCapPercentage = 0.5;
        const loss = investment * lossCapPercentage;

        // 学習レベルを上げる（失敗は学びの機会）
        this._increaseLearningLevel();

        // 新しい知識の解放をチェック
        const newKnowledge = this._checkKnowledgeUnlock();

        let message = `💔 探索は失敗...でも損失は-${Math.floor(loss)}に抑えられた。`;

        if (newKnowledge) {
            message += `\n📚 新しい知識「${newKnowledge.title}」を獲得！`;
        }

        // 連続失敗時の励ましメッセージ
        if (this.consecutiveFailures >= 3) {
            message += `\n💪 ${this.consecutiveFailures}回の失敗で学習レベルが大きく上昇！`;
        }

        return {
            type: 'failure',
            investment: investment,
            return: investment - loss,
            profit: -loss,
            message: message,
            newKnowledge: newKnowledge,
            learningLevel: this.learningLevel
        };
    }

    /**
     * 凸性ボーナスを増加（成功の複利効果）
     * @private
     */
    _increaseConvexityBonus() {
        // 成功ごとに2-5%のボーナス増加
        const increment = 0.02 + Math.random() * 0.03;
        this.convexityMultiplier += increment;

        // 上限は3.0x（バランス調整）
        this.convexityMultiplier = Math.min(this.convexityMultiplier, 3.0);
    }

    /**
     * 学習レベルを増加（失敗から学ぶ）
     * @private
     */
    _increaseLearningLevel() {
        // 連続失敗時は学習が加速
        const increment = 1 + (this.consecutiveFailures * 0.5);
        this.learningLevel += increment;

        // 知識ボーナスを適用
        const knowledgeBonus = this.unlockedKnowledge.reduce((sum, k) => sum + k.bonus, 0);
        this.learningLevel += knowledgeBonus;
    }

    /**
     * 新しい知識の解放チェック
     * @private
     */
    _checkKnowledgeUnlock() {
        for (const knowledge of this.knowledgeDatabase) {
            // まだ解放されていない & 条件を満たしている
            const isUnlocked = this.unlockedKnowledge.some(k => k.id === knowledge.id);

            if (!isUnlocked && this.totalFailures >= knowledge.requiredFailures) {
                this.unlockedKnowledge.push(knowledge);

                // 凸性ボーナスも少し上昇
                this.convexityMultiplier += knowledge.bonus;

                return knowledge;
            }
        }

        return null;
    }

    /**
     * バーベル戦略の期待値を計算
     * @param {number} totalResources - 総リソース
     * @param {number} riskyPercentage - リスキーな投資の割合（0-100）
     * @returns {object} - 期待値とリスクの情報
     */
    calculateBarbellExpectation(totalResources, riskyPercentage) {
        const riskyInvestment = totalResources * (riskyPercentage / 100);
        const safeInvestment = totalResources - riskyInvestment;

        // 安全側の期待値
        const safeExpected = safeInvestment * 1.0;

        // リスキー側の期待値（成功率60% × 凸性ボーナス）
        const successRate = 0.6;
        const failRate = 0.4;
        const avgSuccessReturn = riskyInvestment * 1.5 * this.convexityMultiplier;
        const avgFailLoss = riskyInvestment * 0.5;

        const riskyExpected = (successRate * avgSuccessReturn) + (failRate * (riskyInvestment - avgFailLoss));

        // 総期待値
        const totalExpected = safeExpected + riskyExpected;

        // 最大損失（リスキー側のみ）
        const maxLoss = riskyInvestment * 0.5;

        // 最大利益（大成功時）
        const maxProfit = (safeExpected - safeInvestment) + (avgSuccessReturn * 1.5 - riskyInvestment);

        return {
            safeInvestment: Math.floor(safeInvestment),
            riskyInvestment: Math.floor(riskyInvestment),
            safeExpected: Math.floor(safeExpected - safeInvestment),
            riskyExpectedMin: Math.floor(riskyExpected * 0.5 - riskyInvestment),
            riskyExpectedMax: Math.floor(riskyExpected * 2.0 - riskyInvestment),
            totalExpected: Math.floor(totalExpected - totalResources),
            maxLoss: Math.floor(maxLoss),
            maxProfit: Math.floor(maxProfit)
        };
    }

    /**
     * 現在の状態を取得
     */
    getState() {
        return {
            convexityMultiplier: this.convexityMultiplier,
            learningLevel: Math.floor(this.learningLevel),
            totalSuccesses: this.totalSuccesses,
            totalFailures: this.totalFailures,
            consecutiveFailures: this.consecutiveFailures,
            unlockedKnowledge: this.unlockedKnowledge,
            knowledgeCount: this.unlockedKnowledge.length
        };
    }

    /**
     * 凸性スコアを計算（データ計測用）
     * 分散が大きいほど平均リターンが上がるかを測定
     */
    calculateConvexityScore(results) {
        if (results.length < 2) return 0;

        // 平均リターン
        const avgReturn = results.reduce((sum, r) => sum + r.profit, 0) / results.length;

        // 分散
        const variance = results.reduce((sum, r) => {
            return sum + Math.pow(r.profit - avgReturn, 2);
        }, 0) / results.length;

        // 凸性スコア：分散と平均リターンの正の相関
        // 高いほど「ゆらぎが利益になっている」
        return avgReturn / Math.sqrt(variance + 1);
    }
}
