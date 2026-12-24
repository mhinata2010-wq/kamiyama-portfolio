# 立面

開口輪郭の内側には壁を作らない。玄関は奥の蓋を省き、見込みを展示室の tunnel まで延長。ガラスは展示室の上でセットバックする。

## [furnishup/blueprint3d](https://github.com/furnishup/blueprint3d)

cac8b62c1a3839e929334bdc125bf8a74866be9e · MIT

[src/model/floorplan.ts](https://github.com/furnishup/blueprint3d/blob/cac8b62c1a3839e929334bdc125bf8a74866be9e/src/model/floorplan.ts) · [src/three/edge.ts](https://github.com/furnishup/blueprint3d/blob/cac8b62c1a3839e929334bdc125bf8a74866be9e/src/three/edge.ts)

TypeScript / Three.js。Floorplan.findRooms は隣接頂点から小さい閉路を探索して重複を除く。makeWall は壁の局所座標に設備の四角形を移し Shape.holes に加える。

開口付きの部屋。単室は閉路探索不要。入口幅を内装と共用し、壁を矩形分割して再三角形化を避ける。

著作権・許諾表示を保持すれば転用可能。調査版のコードは複製しない。

[assemble](../../js/architecture-structure.mjs) は玄関左右と上端を別部材として置く。側面の連窓は腰壁・垂れ壁・両端の壁を分割し、奥へ0.084入った位置に濃色の建具を置く。室内は展示用の内張りで閉じる。ZONEは遮光を優先し側面を開けない。ABOUTは円弧を含む凹形の断面を0.25押し出す。繰り返し幅は間口の1/3。これらの開口と、既存の静的代替イラスト用の窓座標は用途が異なる。
