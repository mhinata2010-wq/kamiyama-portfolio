# BUILDING MY WORLD. 建築設計資料

基準 1b2b499。js/architecture.mjs の create と construct が共通直方体と単一切断面を生成。galleryLayout、入室カメラ、配色とHTML代替は維持する。

- [ソースとライセンス](repository-index.md)
- [形態文法](building-geometry.md)
- [構造](structural-system.md)
- [立面](facade-generation.md)
- [平面](floor-plan.md)
- [材料と光](materials-lighting.md)
- [建方](construction-animation.md)
- [計測](performance.md)
- [利用条件](license-review.md)
- [実装計画](implementation-plan.md)

## [mrdoob/three.js](https://github.com/mrdoob/three.js)

6f694ad364203de760f9bfe917970625eb2267ac · MIT

[src/geometries/ExtrudeGeometry.js](https://github.com/mrdoob/three.js/blob/6f694ad364203de760f9bfe917970625eb2267ac/src/geometries/ExtrudeGeometry.js) · [examples/jsm/utils/BufferGeometryUtils.js](https://github.com/mrdoob/three.js/blob/6f694ad364203de760f9bfe917970625eb2267ac/examples/jsm/utils/BufferGeometryUtils.js)

JavaScript。ExtrudeGeometry は ShapeUtils.triangulateShape で端面を割り、sidewalls で外周と孔を閉じる。mergeGeometries は属性と索引の互換性を検査して結合する。

トンネル状のアーチと一括描画。異なる色は頂点属性にして工程単位にまとめる。結合時の一時メモリと引き換えに描画命令を削減。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。

## 実装と比較

[Issue #23](https://github.com/mhinata2010-wq/kamiyama-portfolio/issues/23) では既存の [#21](https://github.com/mhinata2010-wq/kamiyama-portfolio/pull/21) の展示室と [#22](https://github.com/mhinata2010-wq/kamiyama-portfolio/pull/22) の作品一覧を維持する。建物の割り当ては [assemble](../../js/architecture-structure.mjs)、描画・入室は [create](../../js/architecture.mjs)、測定値は [performance.md](performance.md) にある。

| 表示 | 基準 | FIELDNOTE 試作 | 完成 |
|---|---|---|---|
| PC | [旧市街](before-1280.png) | [鋸屋根の試作](poc-1280.png) | [8棟](after-1280.png) |
| モバイル | [旧画面](before-390.png) | [試作画面](poc-390.png) | [完成画面](after-390.png) |
| モバイルのキャンバス | [旧配置](before-city.png) | — | [新配置](after-city.png) |

## 形態と用途

| 棟 | 生成関数 | 設計意図 |
|---|---|---|
| FIELDNOTE | foundry | 施工の反復を3連の鋸屋根で表現。妻面に三角形の採光部を入れ、端部の交差筋交いを見せる。 |
| ZONE | cinema | 展示階を遮光し、上部はヴォールトと細い水平窓で映像空間を示す。 |
| 竹のしおり | workshopRoof | 切妻の深い軒と木格子を組み、玄関脇の縦材に細長い作品の比率を反映。 |
| 体験をいつまでも | photo | 高さの異なる4本の門型架構をファインダーとして並べ、後退した外壁と屋根の段差で奥行きを作る。 |
| 竹のランプシェード | lantern | 上下の輪を逆方向にずらした斜材でつなぎ、内筒の橙色を透かす。 |
| SKILLS | laboratory | 正面のトラスが庇と屋根の張り出しをつなぐ。屋根には連続した採光帯を置く。 |
| ABOUT | cloister | 上階を開放し、3連アーチと回廊で屋上庭園を囲む。下階の展示室は閉じたままとする。 |
| IN DEVELOPMENT | site | 片側まで打設した上階スラブ、突出した柱、カウンターウェイト付きクレーンで施工中と示す。 |

**範囲**　階段は段床と踊り場の模型表現。機能する上下階動線や構造計算、ガラスの光学シミュレーションは含まない。生成物をBIM成果品として使用しない。
