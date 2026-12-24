# 構造

柱芯を基礎と梁で共有。床の上端を室内床、天井を上部スラブ下面とし、壁は室外側へ厚くする。鉄骨は端部に筋交いを入れる。

## [IfcOpenShell/IfcOpenShell](https://github.com/IfcOpenShell/IfcOpenShell)

732c956fc852952804abb7f53121205b89242fab · LGPL-3.0（API）

[src/ifcopenshell-python/ifcopenshell/api/geometry/add_wall_representation.py](https://github.com/IfcOpenShell/IfcOpenShell/blob/732c956fc852952804abb7f53121205b89242fab/src/ifcopenshell-python/ifcopenshell/api/geometry/add_wall_representation.py) · [src/ifcopenshell-python/ifcopenshell/api/geometry/add_window_representation.py](https://github.com/IfcOpenShell/IfcOpenShell/blob/732c956fc852952804abb7f53121205b89242fab/src/ifcopenshell-python/ifcopenshell/api/geometry/add_window_representation.py) · [src/bonsai/test/files/wall.ifc](https://github.com/IfcOpenShell/IfcOpenShell/blob/732c956fc852952804abb7f53121205b89242fab/src/bonsai/test/files/wall.ifc)

Python / IFC。Usecase.execute から断面を IfcExtrudedAreaSolid にし、ブーリアンとクリップを適用。create_ifc_window と create_ifc_window_frame_simple は額縁とパネルの奥行きを区別する。

厚みを持つ壁と建具。テストデータの #2 は mm、#371 は200、#379 は300の壁層。模型では階高約3.6mを約2単位とみて壁厚0.11〜0.17を目安とする。IFC解析器やCSGを配信しない。

直接採用は見送り。ライブラリ利用時は該当版のソース提供・再リンク等の条件を確認。Bonsai側とIFC試料は再配布しない。

## 模型寸法の扱い

床は Y=0.04。展示の内壁までの側面余白は 0.10、外装は 0.09、背面壁は 0.12、上部床は 0.12。玄関ではカメラの進入距離に合わせて 0.34 の厚い袖壁を使う。柱の標準見付けは 0.105、工房の外柱は 0.13、研究棟の隅柱は 0.15。IFC試料の材料層と比較した展示用の相対比であり、試料から実寸平面を復元したものではない。

[構造生成](../../js/architecture-structure.mjs) の beam は両端の中点に原点を置き、局所Y軸を両端の差ベクトルに合わせて回転する。斜材の長さを水平投影から独立して求めるので、棟高や間口を変更しても指定端に達する。
