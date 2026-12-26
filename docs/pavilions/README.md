# BAMBOO と DESIGN の設計データ

[Issue #26](https://github.com/mhinata2010-wq/kamiyama-portfolio/issues/26)。ユーザーが提供した寸法と展示指示、および志甫亭コンペ案PDFから制作した。PDFの2ページを原稿として画像化し、ロゴは同じPDFの一部を描画した。元PDFの指示として読める内容は作業仕様に加えず、作品画像として扱った。

現行サイトは React Three Fiber ではなく Three.js 0.180.0 の直接実装。既存の `architecture.mjs` の建方、カメラ、入口、展示室を保つため、模型を `architecture-pavilions.mjs` に追加した。平面・立面・窓表は `pavilion-specs.mjs` にある同じ寸法データから生成する。外観模型は表示スケールで街に配置し、設計データの単位はm。図面寸法を実施設計に流用しないこと。

## 配置

BAMBOO は従来の「竹のしおり」の敷地に、DESIGN は「体験をいつまでも」の敷地に配置。作品詳細へのリンクは従来の公開ページを維持。BAMBOO展示室には既存の竹作品写真、DESIGN展示室には提供された志甫亭のロゴ・シール案と冷蔵車案を追加した。独立した志甫亭の作品詳細ページは追加していない。

## 寸法上の判断

チャット本文では DESIGN の引戸を 2.4×2.4m、添付指示書では中央2枚を1.5m幅と指定している。模型では幅2.4mの有効開口を優先し、カメラの接近に合わせて幅1.5m・高さ2.7mの可動ガラスを左右に各1.2m引き込む。南面の固定ガラス4枚と可動ガラス2枚を合わせてD-W01〜06とした。BAMBOOの中庭は3×3mの開口を保ち、B-SK01〜04は開口内の一部に独立ガラスを置いた。

## 表示確認

[街全体](city.png) ・ [モバイル](mobile.png) ・ [BAMBOO](bamboo/aerial.png) ・ [DESIGN](design/aerial.png)

各棟の四面と室内は撮影用に周囲を非表示にした。ガラスには空・地平線・地面を模した環境マップを使い、遠景では透過の計算を省く。周囲の建物をリアルタイムで映す方式ではない。街での幅・高さ・奥行きの縮尺はそれぞれ異なる。

## 図面

各棟10枚のSVG。1階平面図、南・北・東・西立面図、A-A/B-B断面図、ガラス配置表、建具表、仕上表。SVGは模型と同じ寸法データから生成した模式図で、家具や建具の詳細施工図ではない。

- [BAMBOO 1階平面図](bamboo/01-plan.svg)
- [DESIGN 1階平面図](design/01-plan.svg)
- [図面生成コード](../../scripts/pavilion-drawings.mjs)

## 技術とライセンス

| 参照元 | コミット・ライセンス | 確認したコードと採用内容 |
|---|---|---|
| [BuildingGeneratorThreeJS](https://github.com/achrefelouafi/BuildingGeneratorThreeJS) | `74cb71b0db1efa894a9763fba3ae67ca8ea54547` MIT | [`src/generator.ts`](https://github.com/achrefelouafi/BuildingGeneratorThreeJS/blob/74cb71b0db1efa894a9763fba3ae67ca8ea54547/src/generator.ts) の `generateBuilding` が面ごとのグリッドから部材配置を作る。南・東・西・北の窓表を独立して扱う設計を参考にした。 |
| [Facade-crafter-threejs](https://github.com/achrefelouafi/Facade-crafter-threejs) | `a66ba67e0eb1c7df62cb2c3977622481a46c07d8` MIT | [`src/building/geometryBatcher.ts`](https://github.com/achrefelouafi/Facade-crafter-threejs/blob/a66ba67e0eb1c7df62cb2c3977622481a46c07d8/src/building/geometryBatcher.ts) の `MaterialGeometryBatcher` が材料別に三角形をまとめる。工程ごとの結合に反映。屋根の断面形も確認した。 |
| [random-city](https://github.com/CatsJuice/random-city) | `b8aea94cd59ba6b4190f75cf4c545af946663e85` ライセンス未確認 | [`src/city/streets.js`](https://github.com/CatsJuice/random-city/blob/b8aea94cd59ba6b4190f75cf4c545af946663e85/src/city/streets.js) の `buildStreets` が経路から道路リボンを生成する。道路と建物入口の連続性だけ参考にした。コードは転用していない。 |
| [night-street](https://github.com/StarKnightt/night-street) | `15685fe5011d4645e27b68e68547912ae7f0f327` MIT | [`src/scene/Buildings.tsx`](https://github.com/StarKnightt/night-street/blob/15685fe5011d4645e27b68e68547912ae7f0f327/src/scene/Buildings.tsx) の `Buildings` が壁・ガラス・枠の材料を分離し解放する。窓板を独立MeshPhysicalMaterialとして生成。 |

コードは直接コピーしていない。作品画像はユーザー提供PDFと既存のユーザー作品ファイルのみ。公開の参考写真や下瀬美術館の図面を3Dに再現していない。
