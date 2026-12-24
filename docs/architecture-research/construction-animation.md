# 建方

constructionOrder と開始間隔220msを維持。工程ごとの水平クリップで基礎から架構を立ち上げ、木造は屋根を先行、工事現場は仕上げを省く。

## [ranjian0/building_tools](https://github.com/ranjian0/building_tools)

0216534645b15b3f8aac0bd1d7e6674e2972b9b3 · MIT

[btools/building/floorplan/floorplan_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/floorplan/floorplan_types.py) · [btools/building/floor/floor_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/floor/floor_types.py) · [btools/building/roof/roof_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/roof/roof_types.py) · [btools/building/window/window_types.py](https://github.com/ranjian0/building_tools/blob/0216534645b15b3f8aac0bd1d7e6674e2972b9b3/btools/building/window/window_types.py)

Blender BMesh。create_composite_floorplan が輪郭辺を押し出し、extrude_slabs_and_floors が床と壁を交互に立ち上げる。create_columns で柱を生成。create_gable_roof は反時計回りの輪郭から骨格を求める。create_window_split と add_window_depth で壁を分割して奥行きを作る。

複合平面と勾配屋根。既知の矩形では棟を解析的に置き、骨格探索とPython実行を省く。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。

## 実装

[構造生成の finish](../../js/architecture-structure.mjs) は工程単位の境界箱を求め、最下部から最上部まで切断面を移動する。進行値は [tick / construct](../../js/architecture.mjs) から渡す。各棟830ms、手前側から220msずつずらす。早送りや途中からの再配置でも同じ値で形を復元できる。

| 形式 | 個別の工程（棟ごとの進捗） |
|---|---|
| 鉄骨 | 10〜62%で柱梁、46〜66%で床、55〜94%で外装、64〜100%で屋根 |
| RC | 9〜48%で躯体、33〜72%で壁と妻、64%からシェル |
| 軸組 | 45〜78%で屋根、65%から外装 |
| ランプ | 48〜78%で上下リング、58%から内筒と逆方向の格子 |
| 中庭 | 22〜77%でアーチ、77%から回廊上端 |
| 現場 | 10〜55%でクレーン、20〜89%で柱梁、51%から床 |

施工手順を視覚的に圧縮しており、仮設支持や現場の実工程は扱わない。
