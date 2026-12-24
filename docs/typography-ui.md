# タイポグラフィと白黒UI

Adobe Fonts Kit `dfh4jjp` は全ページの共通 head で一度だけ読み込む。本文は Iroha 23 Kaede、見出し・ナビゲーション・ボタンは Azo Mono を優先し、日本語では Iroha へフォールバックする。CSS変数は `css/monochrome.css`。合成ボールドを抑えるため `font-synthesis:none` を指定した。フォント取得に失敗した場合はシステムの sans-serif / monospace を使用する。

3D建築の看板は既存のCanvasTextureに文字を描く。初回は代替書体で描き、`document.fonts.load` 完了時に同じCanvasを再描画する。フォント画像の再配布は行わない。作品展示の画像と3D建築物の固有色は白黒UIの対象外。

## 2026-12-24 の検証

Kit CSS `https://use.typekit.net/dfh4jjp.css` はこの環境の直接取得とChromiumで HTTP 412 を返した。`document.fonts` にKitのFaceは0件。Kitの公開設定やドメイン許可を確認する必要がある。この状態で指定書体の実描画や読み込み成功を確認したとは言えない。

同じChromiumでの単回測定。1280×800は変更前CLS 0、変更後CLS 0。390×800は変更前CLS 0.09375、変更後CLS 0.09375。LCPは変更前390px 2908ms、変更後390px 2180ms。1280pxの変更前LCPはPerformanceObserverから記録されず、変更後は2820ms。これらはKitが失敗して代替フォントを使った値であり、フォント配信成功後のCLS/LCPは再検証が必要。
