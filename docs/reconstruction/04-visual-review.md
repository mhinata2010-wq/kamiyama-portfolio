# 04 視覚検証

ヘッドレス Chromium で描画した画像を目視で確認した。01〜07 は前後で同じカメラ・画角・解像度（1440 × 900、変更後は高品質）。
再撮影: `node scripts/reconstruction-views.mjs <URL> <出力先> high`

| # | 視点 | 変更前 | 変更後 |
|---|---|---|---|
| 0 | トップページ（変更後は中品質） | ![](before/00-home.webp) | ![](after/00-home.webp) |
| 1 | キャンパス全景 | ![](before/01-campus.webp) | ![](after/01-campus.webp) |
| 2 | BAMBOO 外観 | ![](before/02-bamboo-exterior.webp) | ![](after/02-bamboo-exterior.webp) |
| 3 | BAMBOO 素材・接合部 | ![](before/03-bamboo-detail.webp) | ![](after/03-bamboo-detail.webp) |
| 4 | DESIGN 外観 | ![](before/04-design-exterior.webp) | ![](after/04-design-exterior.webp) |
| 5 | DESIGN 内部 | ![](before/05-design-interior.webp) | ![](after/05-design-interior.webp) |
| 6 | FIELDNOTE | ![](before/06-fieldnote.webp) | ![](after/06-fieldnote.webp) |
| 7 | ガラスと金属 | ![](before/07-glass-metal.webp) | ![](after/07-glass-metal.webp) |
| 9 | モバイル 390 × 844（低品質） | ![](before/09-mobile.webp) | ![](after/09-mobile.webp) |

8 建物間の移動（中品質。変更前に同じ経路はない）:
![棟間の移動](after/08-movement-a.webp)
![DESIGN への接近](after/08-movement-b.webp)
![BAMBOO の入口](after/08-movement-c.webp)

室内の操作画面（低品質）: [PC](after/10-room-ui.webp)、[スマホ](after/09-mobile-room.webp)

## 評価

| 観点 | 結果 |
|---|---|
| 構造 | 柱・梁・屋根・サッシの関係が読める。棟ごとに構法が異なる |
| 縮尺 | 扉、家具、手摺、目線の高さが揃い、人の大きさを想像できる |
| 材質 | 竹の節、板目の型枠、木目、目地が近接でも残る |
| 光・接地 | 太陽、影、反射の向きが一致。柱脚と家具が床に着いて見える |
| ガラス | 透明で、縁と反射で存在が分かる。青みはない |
| 金属 | 黒い鋼材とアルミの差が出る。竹の金物もつぶれない |
| 内部 | 白壁、木の天井、窓からの日差しが破綻しない |
| カメラ | 全経路で貫通なし（自動テスト） |

## 検証中に見つけて直した問題

| 問題 | 対処 |
|---|---|
| 白壁の縦縞、黒い欠け | AO の深度参照を整数テクセルに変更 |
| ガラスの奥がぼける | 透過計算の粗さを 0 に |
| 室内の鉄骨が紺色に見える | 室内の環境光を無彩色寄りに、鉄骨の金属感を下げた |
| DESIGN の壁と軒天の間に空が見える | 壁を軒天まで延長 |
| DESIGN と ABOUT の軒の干渉 | 北側の軒の出を縮小 |
| BAMBOO の柱が展示を隠す | 視点を移し、経路の離隔も再確認 |
| 日なたの説明板が読みにくい | 紙の明度を下げ、文字を太く |
| 手前の芝と林の境目が硬い | 南側の草地を延長 |
| 画面下端が描かれない | 固定ヘッダーを 0.998 の不透明度に（Chromium の描画省略を回避） |

## 残る弱点

- 樹木は葉のカードの集合で、数 m まで近づくと板に見える。山林の遠景も細部は粗い。
- 室内光は近似で、色の照り返しや正確な間接光はない。
- 低品質は面取りと AO がなく、影に小さなむらが出る。床の俯瞰図で見える。
- 写真と見分けがつかない水準ではない。レイトレーシングではなくリアルタイム描画の範囲である。
