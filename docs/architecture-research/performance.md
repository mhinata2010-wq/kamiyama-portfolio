# 計測

scripts/model-benchmark.mjs は同じシーンを20回再描画し、RAFの経過時間と renderer.info.render を読む。静止中の待機時間と区別する。

## [mrdoob/three.js](https://github.com/mrdoob/three.js)

6f694ad364203de760f9bfe917970625eb2267ac · MIT

[src/geometries/ExtrudeGeometry.js](https://github.com/mrdoob/three.js/blob/6f694ad364203de760f9bfe917970625eb2267ac/src/geometries/ExtrudeGeometry.js) · [examples/jsm/utils/BufferGeometryUtils.js](https://github.com/mrdoob/three.js/blob/6f694ad364203de760f9bfe917970625eb2267ac/examples/jsm/utils/BufferGeometryUtils.js)

JavaScript。ExtrudeGeometry は ShapeUtils.triangulateShape で端面を割り、sidewalls で外周と孔を閉じる。mergeGeometries は属性と索引の互換性を検査して結合する。

トンネル状のアーチと一括描画。異なる色は頂点属性にして工程単位にまとめる。結合時の一時メモリと引き換えに描画命令を削減。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。

## 同一環境での比較

Chromium 156.0.8078.79、Node 24.22.3、ANGLE SwiftShader、DPR 1、ローカルHTTP、1280×800 と 390×800（タッチ有効）。各条件1試行。load は navigation.loadEventEnd、Idle は遷移開始から状態検出まででイントロを含む。FPS は待機画面を強制的に連続描画した値。GPU同期による確定値や実端末、展示室内での持続性能ではない。通常の待機時は連続描画しない。

| 幅 | バージョン | FPS | 描画命令/回 | 三角形/回 | load ms | Idle ms |
|---|---|---:|---:|---:|---:|---:|
| 1280 | 1b2b499 | 8.56 | 411 | 12916 | 784.4 | 7454.8 |
| 1280 | 0600af2 | 8.72 | 402 | 13326 | 959.3 | 9504.3 |
| 1280 | 8棟 | 9.13 | 241 | 12066 | 511.6 | 6997.2 |
| 390 | 1b2b499 | 35.67 | 271 | 8320 | 316.0 | 1672.3 |
| 390 | 0600af2 | 40.02 | 262 | 8730 | 383.1 | 1630.5 |
| 390 | 8棟 | 42.53 | 93 | 7374 | 343.6 | 1570.8 |

dist の通常ファイルの非圧縮合計は 8,904,503 → 8,909,506 → 8,912,687 バイト。差は +8,184 バイト。モデル・画像ファイルの追加はゼロ。記録用PNGは配信対象外。描画命令は約41%と約66%減少。形状・画角・可視範囲も変化したので結合のみの効果とは言えない。モバイルの load は 27.6 ms 増えており、時間差はばらつきも含む。

## 再計測

1. 計測対象のコミットで npm ci、npm run build を実行。dist を 127.0.0.1:8031 で配信する。
2. 計測用の作業ツリーで npm install --no-save --no-package-lock playwright@1.51.1 を実行。
3. CHROME=/usr/bin/chromium node scripts/model-benchmark.mjs trial を実行。別ポートでは PORTFOLIO_TEST_URL を設定する。計測フックは Playwright のレスポンス置換で挿入し、公開コードには含めない。
4. ファイル合計には find dist -type f -printf '%s\\n' の出力を使う。再測定ではビルド条件と同時実行負荷を揃える。
