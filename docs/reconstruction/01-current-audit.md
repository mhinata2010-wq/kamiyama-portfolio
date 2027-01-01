# 01 現状監査

対象: `origin/main` 7200256（着手時点の既定ブランチ）。同コミットを手元でビルドし、コードと描画結果の両方を確認した。
公開サイト（kamiyama-portfoliomiyaji.vercel.app）は作業環境のネットワーク制限で開けなかったため、比較対象は main のローカルビルドである。

## 構成

| 項目 | 内容 |
|---|---|
| 生成方式 | Node スクリプトによる静的サイト生成（`scripts/build.mjs` → `scripts/publish.mjs` → `dist/`）。フレームワークなし |
| 3D | Three.js 0.180.0。`/vendor/three.module.min.js` をトップページだけで動的 import |
| 主要ファイル | `js/architecture.mjs`（画面制御）、`js/campus-model.mjs`（建物）、`js/campus.mjs`（配置）、`js/architecture-exhibits.mjs`（展示）、`js/architecture-data.mjs`（登録簿・配色） |
| 未使用の旧コード | `js/architecture-pavilions.mjs`、`js/architecture-structure.mjs`、`js/pavilion-specs.mjs`。今回も削除していない |
| テスト | `node --test`、`tsc --checkJs`、構文検査、`validate.py`、Playwright による `browser-check.mjs`（CI: `quality.yml`） |
| 関連する Issue / PR | Issue #31（フォトリアル再構築）を再利用。Draft PR #32（`feature/campus-daylight`）は同じ目的の先行案で、既存メッシュに光と材質を足す方式。今回は形状から作り直すため、main から別ブランチを切った |

## main の描画方式

| 項目 | 実装 | 写真らしくならない理由 |
|---|---|---|
| 縮尺 | 1 m = 0.36 単位 | 材質・カメラ・影の値が実寸で検討できない |
| 形状 | 単位立方体の引き伸ばし。面取りなし | 角が光を拾わず、模型や紙細工に見える |
| 構造 | 柱・梁・サッシの断面が統一され、接合部なし | 荷重の流れと部材の役割が読めない |
| 材質 | Lambert / Phong の単色 | 粗さ・金属感・木目・目地がない |
| ガラス | 半透明の青緑色 | 映り込みとフレネル反射がなく、色付きの板に見える |
| 光 | 平行光 + 半球光。環境マップなし | 金属とガラスに映るものがない。日陰と室内が均一 |
| 影 | BasicShadowMap。モバイルは影なし | 硬い輪郭。接地感が弱い |
| 背景 | 単色の青緑 | 空・地形・遠景がなく、奥行きが出ない |
| 植栽 | 十二面体の樹冠 | ローポリゴンの記号 |
| カメラ | 俯瞰は正投影、入室時に透視投影へ混合 | 俯瞰が図解になり、移動中に画角が不自然に変わる |
| 後処理 | なし | AO がなく、部材の取り合いが浮く |
| 素材 | 作品画像のみ。テクスチャなし | 近接時に情報量が増えない |

描画結果は [before/](before/) にある。

## 既存仕様のうち維持したもの

- 5棟と工事区画の位置、外形寸法、軒高、最高高さ、階数、入口幅（`js/campus.mjs` の測量値）
- URL、作品データ、SSG、メタデータ、フォールバックのリンク一覧
- スクロールによる巡回、クリック・タップ・キーボードによる入室、`data-state` などの検査用属性
- モノクロの UI と Adobe Fonts
- 非公開の情報を出さない方針。CUTTING と KidsSafe の進捗は不明のまま扱う
