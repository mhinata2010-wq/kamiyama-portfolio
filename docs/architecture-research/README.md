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
