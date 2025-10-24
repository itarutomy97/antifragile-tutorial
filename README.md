# 🛡️ 反脆弱な冒険者 (Antifragile Adventure)

**ゆらぎと失敗から学び、強くなる冒険ゲーム**

中学生でも楽しく「反脆弱性（Antifragility）」を体験できる教育ゲームです。

![Game Preview](https://img.shields.io/badge/Status-Playable-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## 🎮 ゲームについて

「反脆弱な冒険者」は、ナシーム・ニコラス・タレブの「反脆弱性」の概念をゲーム化した教育アプリケーションです。プレイヤーは小さな村の冒険者となり、リソース配分と戦略的意思決定を通じて、**失敗するほど強くなる**体験を学びます。

### 🌟 主な特徴

- **凸性エンジン**: 成功時に報酬が逓増し、失敗時は損失が限定される
- **バーベル戦略**: 安全と冒険のバランスを視覚的に学べる
- **失敗から学習**: 失敗するほど新しい知識が解放され、学習レベルが上がる
- **リアルタイムフィードバック**: 成長の軌跡をグラフで可視化
- **直感的なUI**: 中学生でも理解しやすいデザイン

---

## 📚 反脆弱性とは？

**反脆弱性（Antifragility）** = ゆらぎやストレスによって**強くなる**性質

- **脆い（Fragile）**: 衝撃で壊れる（例：ガラス）
- **頑健（Robust）**: 衝撃に耐える（例：石）
- **反脆弱（Antifragile）**: 衝撃で強くなる（例：筋肉、免疫）

### 🔑 ゲームで学べる概念

1. **凸性（Convexity）**
   - ゆらぎがあると平均リターンが上がる
   - 成功時の利益 > 失敗時の損失

2. **バーベル戦略（Barbell Strategy）**
   - 大部分を安全に（70-90%）
   - 小部分を高リスクに（10-30%）
   - 中途半端を避ける

3. **望ましい困難（Desirable Difficulties）**
   - 失敗は学習を促進する
   - 短期的な苦労 → 長期的な成長

4. **損失限定（Loss Cap）**
   - 失敗しても損失は一定まで
   - リスクをコントロールできれば何度でも挑戦できる

---

## 🚀 遊び方

### インストール不要！

このゲームはブラウザで動作します。サーバーは不要です。

1. リポジトリをクローン：
   ```bash
   git clone https://github.com/yourusername/antifragile-tutorial.git
   cd antifragile-tutorial
   ```

2. `index.html` をブラウザで開く：
   ```bash
   # macOS
   open index.html

   # Linux
   xdg-open index.html

   # Windows
   start index.html
   ```

3. ゲームスタート！

### 🎯 ゲームの目標

村の繁栄度を **1000** から **5000** まで成長させよう！

### 🕹️ 操作方法

1. **スライダーを動かす**: 安全と冒険の配分を決める
2. **「今日を実行する」ボタンをクリック**: 1日分の行動を実行
3. **結果を見る**: イベントログで何が起きたかチェック
4. **戦略を調整**: 失敗から学び、次の配分を考える

### 💡 初心者向けのコツ

- **最初は安全70%：冒険30%** がおすすめ
- **たくさん試す**: 試行回数が多いほど、良い結果に当たる確率が上がる
- **失敗を恐れない**: 失敗すると学習レベルが上がり、新しい知識が解放される
- **凸性ボーナスを育てる**: 成功するほど次の成功が大きくなる

---

## 🎓 教育的価値

### 中学生が学べること

1. **確率と統計**
   - 期待値、分散、リスクの概念
   - 「平均」だけでは判断できないことを体験

2. **意思決定**
   - トレードオフ（安全 vs リスク）
   - ポートフォリオ理論の基礎

3. **成長マインドセット**
   - 失敗は学習の機会
   - 試行錯誤の重要性

4. **リスク管理**
   - 損失を限定する方法
   - ケリー基準の直感的理解

### 授業での活用例

- **数学**: 確率・統計の実践的学習
- **情報**: ゲーム理論・意思決定アルゴリズム
- **総合学習**: キャリア教育、リスク教育

---

## 🏗️ 技術詳細

### アーキテクチャ

```
antifragile-tutorial/
├── index.html              # メインHTML
├── css/
│   └── style.css          # スタイルシート
├── js/
│   ├── convexity-engine.js   # 凸性エンジン（コア）
│   ├── barbell-strategy.js   # バーベル戦略
│   └── game.js               # メインゲームロジック
└── README.md
```

### 実装された5つのコア機能

提案された設計書の5つの重要機能を全て実装：

1. ✅ **凸性エンジン**: 成功時逓増、失敗時キャップ
2. ✅ **バーベルUI**: 安全%/冒険%のスライダー + 期待値表示
3. ✅ **望ましい困難**: 失敗が学習を増幅（学習レベル、知識解放）
4. ✅ **バンディット助言**: 探索-活用のバランス（戦略評価）
5. ✅ **ケリー実験室**: 賭けサイズの学習（バーベル戦略で実装）

### データ計測

ゲーム内で以下の指標を自動計測：

- **凸性スコア**: 分散と平均リターンの相関
- **実験率**: 新しい配分を試す頻度
- **破綻率**: 繁栄度が0になる確率
- **学習保持**: 知識解放の進捗

---

## 📊 ゲーム内の数学

### 凸性の数式

成功時の報酬関数が**凸（上に凸）**であることで、ゆらぎが利益になります：

```
期待リターン = 成功率 × 報酬(成功) + 失敗率 × 報酬(失敗)

報酬(成功) = 投資額 × 1.5 × 凸性ボーナス + ランダムボーナス
報酬(失敗) = 投資額 - (投資額 × 0.5) ← 損失キャップ
```

### バーベル戦略の期待値

```
総期待値 = 安全投資 × 1.0 + リスキー投資 × (期待リターン率)

最大損失 = リスキー投資 × 0.5
最大利益 = リスキー投資 × 1.5 × 凸性ボーナス × 1.5（大成功）
```

### ケリー基準

最適な賭けサイズ（実装済み）：

```
f* = (p × b - q) / b

p: 勝率, q: 負率(1-p), b: オッズ
安全係数適用: 推奨 = f* × 0.5
```

---

## 🎨 カスタマイズ

### 難易度調整

`js/convexity-engine.js` の以下の値を変更：

```javascript
// 成功率（デフォルト: 60%）
const successThreshold = 0.60;

// 損失キャップ（デフォルト: 50%）
const lossCapPercentage = 0.5;

// 凸性ボーナスの上限（デフォルト: 3.0x）
this.convexityMultiplier = Math.min(this.convexityMultiplier, 3.0);
```

### 目標変更

`js/game.js`:

```javascript
// 初期繁栄度
this.prosperity = 1000;

// 目標繁栄度
this.targetProsperity = 5000;

// 毎日のリソース
this.dailyResources = 100;
```

---

## 🔬 今後の拡張アイデア

### Phase 2: 高度な機能

- [ ] **PCG（手続き型生成）**: マップとイベントのランダム生成
- [ ] **マルチエージェント**: 他のプレイヤーとの比較
- [ ] **ローグライト要素**: パーマデス + 永続アップグレード
- [ ] **トンプソンサンプリング**: より高度な探索-活用アルゴリズム
- [ ] **LLMイベント生成**: 動的なストーリー展開

### Phase 3: データ分析

- [ ] プレイログのエクスポート
- [ ] A/Bテスト機能
- [ ] 凸性スコアのビジュアライズ
- [ ] 学習曲線の分析ダッシュボード

---

## 📖 参考文献

このゲームは以下の研究・理論に基づいています：

1. **Taleb, N. N.** (2012). *Antifragile: Things That Gain from Disorder*.
   - [Convexity and Science (PDF)](https://fooledbyrandomness.com/ConvexityScience.pdf)

2. **Bjork, R. A., & Bjork, E. L.** (2011). "Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning."
   - [UCLA Paper (PDF)](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf)

3. **Kelly, J. L.** (1956). "A New Interpretation of Information Rate."
   - [Kelly Criterion (PDF)](https://web.williams.edu/Mathematics/sjmiller/public_html/341/handouts/Thorpe_KellyCriterion2007.pdf)

4. **Auer, P., Cesa-Bianchi, N., & Fischer, P.** (2002). "Finite-time Analysis of the Multiarmed Bandit Problem."
   - [Stanford Slides (PDF)](https://web.stanford.edu/class/cme241/lecture_slides/MultiArmedBandits.pdf)

---

## 🤝 コントリビューション

プルリクエスト歓迎！以下のような改善を募集しています：

- バグ修正
- UI/UXの改善
- 新しい教育コンテンツ
- 多言語対応（英語版）
- モバイル対応の改善

---

## 📜 ライセンス

MIT License

---

## 🙏 謝辞

- **ナシーム・ニコラス・タレブ** - 反脆弱性の概念
- **ロバート・ビョーク夫妻** - 望ましい困難の研究
- **ジョン・ケリー** - ケリー基準
- **すべてのプレイテスター** - フィードバックをありがとう！

---

## 📬 お問い合わせ

質問や提案があれば、Issueを立ててください！

**Let's embrace the chaos and grow stronger! 💪**
