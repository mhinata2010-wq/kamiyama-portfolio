# 計測

scripts/model-benchmark.mjs は同じシーンを20回再描画し、RAFの経過時間と renderer.info.render を読む。静止中の待機時間と区別する。

## [mrdoob/three.js](https://github.com/mrdoob/three.js)

6f694ad364203de760f9bfe917970625eb2267ac · MIT

[src/geometries/ExtrudeGeometry.js](https://github.com/mrdoob/three.js/blob/6f694ad364203de760f9bfe917970625eb2267ac/src/geometries/ExtrudeGeometry.js) · [examples/jsm/utils/BufferGeometryUtils.js](https://github.com/mrdoob/three.js/blob/6f694ad364203de760f9bfe917970625eb2267ac/examples/jsm/utils/BufferGeometryUtils.js)

JavaScript。ExtrudeGeometry は ShapeUtils.triangulateShape で端面を割り、sidewalls で外周と孔を閉じる。mergeGeometries は属性と索引の互換性を検査して結合する。

トンネル状のアーチと一括描画。異なる色は頂点属性にして工程単位にまとめる。結合時の一時メモリと引き換えに描画命令を削減。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。
