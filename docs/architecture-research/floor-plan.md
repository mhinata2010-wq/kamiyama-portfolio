# 平面

座標原点は建物中心、正面は+Z。galleryLayout の左右・奥・高さは展示物の予約領域。柱と階段をこの領域に入れない。中庭は上階の屋外部分とする。

## [furnishup/blueprint3d](https://github.com/furnishup/blueprint3d)

cac8b62c1a3839e929334bdc125bf8a74866be9e · MIT

[src/model/floorplan.ts](https://github.com/furnishup/blueprint3d/blob/cac8b62c1a3839e929334bdc125bf8a74866be9e/src/model/floorplan.ts) · [src/three/edge.ts](https://github.com/furnishup/blueprint3d/blob/cac8b62c1a3839e929334bdc125bf8a74866be9e/src/three/edge.ts)

TypeScript / Three.js。Floorplan.findRooms は隣接頂点から小さい閉路を探索して重複を除く。makeWall は壁の局所座標に設備の四角形を移し Shape.holes に加える。

開口付きの部屋。単室は閉路探索不要。入口幅を内装と共用し、壁を矩形分割して再三角形化を避ける。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。

[galleryLayout](../../js/architecture-data.mjs) の正面から奥へ0.34で通路が終わる。[windowDolly](../../js/architecture.mjs) は同じ開口の中心軸を進み、最後に部屋の中心へ移る。変更時は [レイ検査](../../scripts/architecture.test.mjs) で入口幅の中央と両端近く、床付近・中間・上端付近の9点を調べる。外の動線はPCで前庭と横道をつなぎ、縦並びのスマホでは右端の通路へ接続する。
