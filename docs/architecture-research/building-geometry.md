# 形態文法

敷地 → 通り芯 → 柱間 → 屋根断面の順に展開。工房は棟と軒、研究棟は反復する片流れで採光方向を変える。

## [ranjian0/building_tools](https://github.com/ranjian0/building_tools)

0216534645b15b3f8aac0bd1d7e6674e2972b9b3 · MIT

[btools/building/floorplan/floorplan_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/floorplan/floorplan_types.py) · [btools/building/floor/floor_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/floor/floor_types.py) · [btools/building/roof/roof_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/roof/roof_types.py) · [btools/building/window/window_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/window/window_types.py)

Blender BMesh。create_composite_floorplan が輪郭辺を押し出し、extrude_slabs_and_floors が床と壁を交互に立ち上げる。create_columns で柱を生成。create_gable_roof は反時計回りの輪郭から骨格を求める。create_window_split と add_window_depth で壁を分割して奥行きを作る。

複合平面と勾配屋根。既知の矩形では棟を解析的に置き、骨格探索とPython実行を省く。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。

[生成関数一覧](README.md) と [ソース](../../js/architecture-structure.mjs)。たとえば cinema は楕円の外周と内周を逆向きにたどって薄いアーチ断面を作り、妻壁より長く押し出す。lantern は等分角 t に対して半径の異なる上下のリングを t ± 0.32 ラジアンで結び、正逆の斜材を交差させる。角度を大きくすると内筒への干渉が増えるため、半径と同時に検討する。
