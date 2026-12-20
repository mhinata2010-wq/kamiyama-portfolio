export const origin = 'https://kamiyama-portfoliomiyaji.vercel.app';
export const projects = [
 {slug:'fieldnote',title:'FIELDNOTE',subtitle:'自由に描く。工程につなげる。',category:'Product Design / Frontend Engineering',tags:['web','design'],period:'2026年',status:'MVP開発・検証中',role:'UI/UX設計・フロントエンド実装',summary:'建設現場の工程を自由なキャンバスで整理し、依存関係からガント工程表をプレビューするWebアプリ。',background:'建設現場の工程計画を、直感的に編集できる形にすることをテーマとしています。',decisions:'タスクカードの配置と矢印による依存関係の設定を、工程表のプレビューと結び付けています。位置情報と作業の順序を別々に考えられるインターフェースです。',implementation:'カード・矢印編集、Undo/Redo、工程表プレビュー、CSV/JSON出力。',outcome:'MVP開発・検証中。現場での導入効果や作業時間の削減率は未確認です。',media:'diagram',demo:'https://mhinata2010-wq.github.io/freedom-building/'},
 {slug:'zone',title:'ZONE — 集中と鼓動の可視化',subtitle:'集中へ移り変わる感覚を映像に。',category:'Motion Design',tags:['motion','design'],period:'2026年',status:'Motion Study / 制作途中',role:'コンセプト・映像設計・モーション制作',summary:'陸上競技で経験した「ゾーン」をテーマに、集中へと意識が移り変わる感覚を映像で表現。',background:'陸上競技で経験した「ゾーン」を題材に、鼓動、集中、静けさと緊張の関係を探っています。',decisions:'青いグリッド上で円の伸縮と心電図を想起させる白線の動きを組み合わせ、集中への変化を視覚化しています。',implementation:'Adobe After Effects / 14.248秒 / 音声あり',outcome:'映像の実ファイルを公開しています。Motion Studyとして制作途中です。',image:'/images/zone-poster.jpg',alt:'ZONEの青いグリッドと白線によるモーション作品',media:'video'},
 {slug:'lasting-experiences',title:'体験をいつまでも',subtitle:'写真と文字で、体験の記憶を残す。',category:'Photography × Typography',tags:['graphic','design'],summary:'訪れた街や自転車で走った道、現場での学び。特別な体験も身近な日常も、写真と文字、イラストで残したシリーズ。',background:'実際に訪れた場所や生活の中の体験を記録するシリーズです。',decisions:'写真の題材と文字の形を結び付け、文字・線画・写真の組み合わせを作品ごとに変えています。',implementation:'Adobe Illustrator',outcome:'東京、自転車、測量機、nature、踏切の5作品を掲載しています。',image:'/images/tokyo.webp',alt:'東京の写真とタイポグラフィ作品',media:'gallery'},
 {slug:'bamboo-bookmark',title:'竹のしおり',subtitle:'放置竹林から、価値の伝え方を考える。',category:'Bamboo Craft',tags:['product','design'],summary:'放置竹林問題に着目し、竹に新しい価値を与えるために制作したしおり。',background:'放置竹林問題に着目し、竹に新しい価値を与えるために制作しました。',decisions:'竹を素材としたしおりという形で、素材に着目したものづくりを行いました。',outcome:'コンテストでは落選しました。自分が良いと思うだけでは価値は届かず、相手に伝わる形まで設計する必要があると学びました。',image:'/images/work01.jpg',alt:'竹のしおりの制作物',media:'image'},
 {slug:'bamboo-lampshade',title:'竹のランプシェード',subtitle:'竹紙の温かさを、光のある空間へ。',category:'Bamboo Craft',tags:['product','design'],summary:'竹紙を光にかざしたときに感じた温かさを活かして制作したランプシェード。',background:'竹紙を光にかざしたときに感じた温かさが制作のきっかけです。',decisions:'竹紙を作ること自体ではなく、光と組み合わせることで素材の温かさを活かしています。',outcome:'誰にどんな価値を届けるのかを考えるきっかけになりました。',image:'/images/work02.jpg',alt:'竹紙のランプシェード',media:'image'}
];
export const studies = [
 ['東京','tokyo.webp','東京を訪れたときに撮影した写真をもとに、風景と「東京」の文字を組み合わせました。モノクロの写真に、青と緑の線を添えたタイポグラフィ作品です。'],
 ['自転車','bicycle.webp','自転車で走ったときに撮影した写真を使いました。車輪や歯車、チェーンを文字に組み込み、自転車での体験を写真とタイポグラフィで表現しました。'],
 ['測量機','surveying.webp','工務店でのインターンで学んだ現場の写真と、「測量機」の文字を組み合わせました。現場での学びを、写真と文字による作品にしました。'],
 ['nature','nature.webp','よく訪れていたキャンプ場の写真をもとに制作しました。自然の中で過ごす時間の楽しさを、写真と人物の線画を組み合わせて表現しています。'],
 ['踏切','railway-crossing.webp','日常の風景を記録しておきたいという思いから制作しました。身近な踏切の写真に、遮断機を組み込んだ文字を重ね、いつもの景色を作品として残しました。']
];
export const skills = [
 {slug:'web',title:'Web & Software',ja:'Webアプリ・フロントエンド開発',summary:'業務の流れを画面に落とし込み、操作できるWebアプリを設計・実装します。',evidence:['FIELDNOTEでのカード編集・依存関係・工程表プレビューの制作経験'],tech:'Webフロントエンド・UI実装',related:['fieldnote']},
 {slug:'design',title:'UI/UX & Product',ja:'UI/UX・プロダクト設計',summary:'使う人の課題や素材の価値に着目し、情報の構造や操作方法を考えます。',evidence:['FIELDNOTEのUI/UX設計','竹のしおりとランプシェードの素材・価値の検討'],tech:'画面設計・プロトタイピング・コンセプト設計',related:['fieldnote','bamboo-bookmark','bamboo-lampshade']},
 {slug:'graphic',title:'Graphic & Typography',ja:'グラフィック・タイポグラフィ',summary:'体験や題材を写真・文字・線画で視覚化します。',evidence:['5作品の写真・タイポグラフィシリーズ'],tech:'Adobe Illustrator',related:['lasting-experiences']},
 {slug:'motion',title:'Motion Design',ja:'映像・モーショングラフィックス',summary:'コンセプトに合わせて、形・線・動きによる映像表現を設計します。',evidence:['ZONEのコンセプト・映像設計・モーション制作'],tech:'Adobe After Effects',related:['zone']},
 {slug:'product',title:'Material & Prototyping',ja:'素材・プロダクト制作',summary:'素材の特徴を探り、価値が伝わる制作物の形を考えます。',evidence:['竹のしおり、竹紙を用いたランプシェード制作'],tech:'素材研究・造形',related:['bamboo-bookmark','bamboo-lampshade']}
];
export const approach = [
 ['Discover','課題を見つける','背景や使う人、素材の特徴を観察する。'],
 ['Define','課題を定義する','何を届けるべきか、優先する価値を整理する。'],
 ['Design','形を設計する','情報・画面・素材の構成を考え、試作する。'],
 ['Develop','実装する','設計の意図を操作・映像・制作物に変える。'],
 ['Validate','検証する','反応や課題を確かめ、改善する。'],
 ['Deliver','届ける','作品やプロダクトを、必要とする人に届ける。']
];
