# 実装計画

完成GLBは造形の自由度が高いが入室座標・権利・転送量の再検証が必要。生成器の移植は編集性に優れるがBlender依存が重い。既存の展示座標に合わせる独自生成を選択。FIELDNOTEで負荷と入口を確認後、7棟に展開し回帰試験。

## [ranjian0/building_tools](https://github.com/ranjian0/building_tools)

0216534645b15b3f8aac0bd1d7e6674e2972b9b3 · MIT

[btools/building/floorplan/floorplan_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/floorplan/floorplan_types.py) · [btools/building/floor/floor_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/floor/floor_types.py) · [btools/building/roof/roof_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/roof/roof_types.py) · [btools/building/window/window_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/window/window_types.py)

Blender BMesh。create_composite_floorplan が輪郭辺を押し出し、extrude_slabs_and_floors が床と壁を交互に立ち上げる。create_columns で柱を生成。create_gable_roof は反時計回りの輪郭から骨格を求める。create_window_split と add_window_depth で壁を分割して奥行きを作る。

複合平面と勾配屋根。既知の矩形では棟を解析的に置き、骨格探索とPython実行を省く。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。
