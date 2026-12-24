# 調査コードと採用判断

## [ranjian0/building_tools](https://github.com/ranjian0/building_tools)

0216534645b15b3f8aac0bd1d7e6674e2972b9b3 · MIT

[btools/building/floorplan/floorplan_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/floorplan/floorplan_types.py) · [btools/building/floor/floor_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/floor/floor_types.py) · [btools/building/roof/roof_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/roof/roof_types.py) · [btools/building/window/window_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/window/window_types.py)

Blender BMesh。create_composite_floorplan が輪郭辺を押し出し、extrude_slabs_and_floors が床と壁を交互に立ち上げる。create_columns で柱を生成。create_gable_roof は反時計回りの輪郭から骨格を求める。create_window_split と add_window_depth で壁を分割して奥行きを作る。

複合平面と勾配屋根。既知の矩形では棟を解析的に置き、骨格探索とPython実行を省く。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。

## [furnishup/blueprint3d](https://github.com/furnishup/blueprint3d)

cac8b62c1a3839e929334bdc125bf8a74866be9e · MIT

[src/model/floorplan.ts](https://github.com/furnishup/blueprint3d/blob/cac8b62c1a3839e929334bdc125bf8a74866be9e/src/model/floorplan.ts) · [src/three/edge.ts](https://github.com/furnishup/blueprint3d/blob/cac8b62c1a3839e929334bdc125bf8a74866be9e/src/three/edge.ts)

TypeScript / Three.js。Floorplan.findRooms は隣接頂点から小さい閉路を探索して重複を除く。makeWall は壁の局所座標に設備の四角形を移し Shape.holes に加える。

開口付きの部屋。単室は閉路探索不要。入口幅を内装と共用し、壁を矩形分割して再三角形化を避ける。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。

## [IfcOpenShell/IfcOpenShell](https://github.com/IfcOpenShell/IfcOpenShell)

732c956fc852952804abb7f53121205b89242fab · LGPL-3.0（API）

[src/ifcopenshell-python/ifcopenshell/api/geometry/add_wall_representation.py](https://github.com/IfcOpenShell/IfcOpenShell/blob/732c956fc852952804abb7f53121205b89242fab/src/ifcopenshell-python/ifcopenshell/api/geometry/add_wall_representation.py) · [src/ifcopenshell-python/ifcopenshell/api/geometry/add_window_representation.py](https://github.com/IfcOpenShell/IfcOpenShell/blob/732c956fc852952804abb7f53121205b89242fab/src/ifcopenshell-python/ifcopenshell/api/geometry/add_window_representation.py) · [src/bonsai/test/files/wall.ifc](https://github.com/IfcOpenShell/IfcOpenShell/blob/732c956fc852952804abb7f53121205b89242fab/src/bonsai/test/files/wall.ifc)

Python / IFC。Usecase.execute から断面を IfcExtrudedAreaSolid にし、ブーリアンとクリップを適用。create_ifc_window と create_ifc_window_frame_simple は額縁とパネルの奥行きを区別する。

厚みを持つ壁と建具。テストデータの #2 は mm、#371 は200、#379 は300の壁層。模型では階高約3.6mを約2単位とみて壁厚0.11〜0.17を目安とする。IFC解析器やCSGを配信しない。

直接採用は見送り。ライブラリ利用時は該当版のソース提供・再リンク等の条件を確認。Bonsai側とIFC試料は再配布しない。

## [mrdoob/three.js](https://github.com/mrdoob/three.js)

6f694ad364203de760f9bfe917970625eb2267ac · MIT

[src/geometries/ExtrudeGeometry.js](https://github.com/mrdoob/three.js/blob/6f694ad364203de760f9bfe917970625eb2267ac/src/geometries/ExtrudeGeometry.js) · [examples/jsm/utils/BufferGeometryUtils.js](https://github.com/mrdoob/three.js/blob/6f694ad364203de760f9bfe917970625eb2267ac/examples/jsm/utils/BufferGeometryUtils.js)

JavaScript。ExtrudeGeometry は ShapeUtils.triangulateShape で端面を割り、sidewalls で外周と孔を閉じる。mergeGeometries は属性と索引の互換性を検査して結合する。

トンネル状のアーチと一括描画。異なる色は頂点属性にして工程単位にまとめる。結合時の一時メモリと引き換えに描画命令を削減。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。
