# 気象学・熱力学 学習ノート HTML デザイン仕様書

次回以降、学習ノート用の単一HTMLファイルを作成する際は、以下のデザイン仕様・コンポーネントルールを厳密に守ってください。

## 1. 基本方針と技術仕様
- **出力形式**：CSSとHTMLを1ファイルにまとめた自己完結型HTML（外部CSSファイルは使わない）。
- **数式レンダリング**：MathJax v3（`tex-mml-chtml.js`）を読み込み、インライン数式は `$ ... $`、独立数式は `$$ ... $$` で記述する。テキストによる擬似的な分数・上付き表記は使わない。
- **文字コード・言語**：`<html lang="ja">`, `<meta charset="UTF-8">`, レスポンシブ対応の `viewport` を必ず設定する。
- **文体**：丁寧でわかりやすい日本語の学習ノート調とする。

## 2. カラーパレット（`:root` 変数）
以下のCSS変数を必ず定義し、配色を統一します。
- `--primary`: `#1e40af`（見出し・式番号などのメインカラー）
- `--primary-light`: `#eff6ff`（数式ボックス背景・表のホバー背景）
- `--accent`: `#0f766e`（`h3`・例題/問題ボックスのアクセントカラー）
- `--accent-light`: `#f0fdfa`（例題/問題ボックス背景）
- `--bg`: `#f8fafc`（ページ全体背景）
- `--card-bg`: `#ffffff`（各セクションのカード背景）
- `--text`: `#1e293b`（本文テキスト）
- `--muted`: `#64748b`（キャプション・注釈・脚注）
- `--border`: `#e2e8f0`（カード枠線・罫線）

## 3. レイアウト構造
1. **コンテナ**：`.container`（`max-width: 880px; margin: 0 auto;`）内に配置する。
2. **ヘッダー（`<header>`）**：
   - 背景：`linear-gradient(135deg, #1e3a8a, #1d4ed8)`、文字色 `#fff`、`border-radius: 12px`、`margin-bottom: 24px`。
   - 構成：章ラベル（`.chapter`）、節タイトル（`<h1>`）、概要説明文（`<p>`）。
3. **セクション（`<section>`）**：
   - 節・トピックごとに独立した白カード（`background: var(--card-bg); border: 1px solid var(--border); border-radius: 12px; padding: 24px 28px; margin-bottom: 24px;`）で囲む。
   - `<h2>`：左に `5px solid var(--primary)` のボーダーと `padding-left: 12px` を付ける。
   - `<h3>`：色を `var(--accent)` とし、小見出しに用いる。

## 4. 共通コンポーネントのスタイル
### 数式ボックス（`.formula-box`）
- 背景 `var(--primary-light)`、枠線 `1px solid #bfdbfe`、角丸 `8px`、Flexbox（`display: flex; justify-content: space-between; align-items: center;`）。
- 左側に数式（`.formula-main`、中央揃え・横スクロール可）、右端に式番号（`.formula-id`、例：`式 (3.12)`、`white-space: nowrap;`）を配置する。

### 例題・問題ボックス（`.problem-box`）
- 背景 `var(--accent-light)`、左線 `4px solid var(--accent)`、角丸 `0 8px 8px 0`、内余白 `16px 20px`。
- 先頭にタイトル（`.problem-title`、太字・`var(--accent)`）を置き、続けて問題文・解答を `<p>` で記述する。

### 図（`.figure-wrap` / `.figure-caption`）
- 模式図が必要な場合はインライン `<svg>` で描画し、中央揃え（`.figure-wrap`）で配置する。
- 図の下にキャプション（`.figure-caption`、フォントサイズ `0.88rem`、`var(--muted)`）を付ける。

### 表（`.table-wrapper` / `.table-scroll` / `table`）
- `max-width: 660px; margin: 16px auto 8px;` で中央配置し、行が多い場合は `.table-scroll`（`max-height: 440px; overflow-y: auto;`）で縦スクロール可能にする。
- `table-layout: fixed;` と `font-variant-numeric: tabular-nums;` を指定し、桁数を揃える。
- `<colgroup>` で各列の幅（例：2桁程度の狭い列は `17%〜19%`、小数桁が多い列は `21%〜22%`）を明示する。
- 列ヘッダー（`<th>`）は小さめ（`0.78rem`）で中央揃えとし、単位は `<span class="unit">` で改行して2段組（`0.72rem`）にする。
- データセル（`<td>`）は `0.88rem`、右揃え（`text-align: right`）、偶数行は `#f8fafc`、ホバー時は `#eff6ff` とする。
- 表の下に補足（`.note`）を配置できる。

### 脚注（`.footnotes`）
- 人物解説や補足注記がある場合は、該当セクション末尾またはページ下部に上線（`border-top: 1px solid var(--border)`）を設けて `0.86rem`・`var(--muted)` で表示する。