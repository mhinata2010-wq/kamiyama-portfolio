import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { origin, projects, studies, skills, approach } from './content.mjs';
import { architecture } from './architecture-html.mjs';
import { coloredBuildings } from '../js/architecture-data.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pages=[];
const pathOf=p=>'/works/'+p.slug+'/';
const title='宮地陽大 | Hinata Miyaji';
const nav=[['/works/','Works'],['/skills/','Skills'],['/approach/','Approach'],['/about/','About'],['/contact/','Contact']];
const a=(url,label,cl='')=>`<a class="${cl}" href="${esc(url)}">${esc(label)}</a>`;
const button=(url,label)=>a(url,label,'button');
const projectBySlug=s=>projects.find(p=>p.slug===s);
const write=(name,content)=>{const full=resolve(root,name);mkdirSync(dirname(full),{recursive:true});writeFileSync(full,content+'\n');};
const label=(s)=>`<p class="eyebrow">${esc(s)}</p>`;
function head(path,heading,desc,body,{image='/images/hero.jpg',type='WebPage',noindex=false}={}){
 const pageTitle=path==='/'?'宮地陽大 | Web Development・UI/UX Design Portfolio':heading+' | '+title;
 const canonical=origin+path;
 const json={"@context":"https://schema.org","@type":type,name:heading,url:canonical,description:desc,inLanguage:"ja", ...(type==='CreativeWork'?{creator:{"@type":"Person",name:"宮地陽大"}}:type==='ProfilePage'?{mainEntity:{"@type":"Person",name:"宮地陽大",url:canonical}}:{})};
 let navigation=nav.map(([url,name])=>`<a href="${url}"${path.startsWith(url)?' aria-current="page"':''}>${name}</a>`).join('');
 return `<!DOCTYPE html><html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(desc)}"><meta name="robots" content="${noindex?'noindex, follow':'index, follow'}">
${path==='/'?'<meta name="google-site-verification" content="Jm1XMzmpOjG836K4pSwp808mWrdr7NKQ4ZB0UTNQcbw">':''}
<link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="ja_JP">
<meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${origin+image}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(pageTitle)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${origin+image}">
<script type="application/ld+json">${JSON.stringify(json).replace(/</g,'\\u003c')}</script>
${path==='/'?'<script>(()=>{try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("architecture-return")&&!location.hash){document.documentElement.classList.add("architecture-loading");setTimeout(()=>document.documentElement.classList.remove("architecture-loading"),3500)}}catch{}})()</script>':''}
<link rel="stylesheet" href="/css/renewal.css"><link rel="stylesheet" href="/css/architecture.css"><script defer src="/js/renewal.js"></script>${path==='/'?'<script type="module" src="/js/architecture.mjs"></script>':''}</head>
<body${path==='/'?' class="home-page architecture-page"':path.startsWith('/works/')?' style="--project-accent:'+ (coloredBuildings.find(b=>b.detailUrl===path)?.baseColor||'#B82812')+'"':''}><div class="reading-progress" aria-hidden="true"></div><a class="skip" href="#main">本文へ移動</a><header class="header"><div class="shell header-inner"><a class="brand" href="/" aria-label="宮地陽大 ポートフォリオ トップ"><span class="brand-icon" aria-hidden="true"></span><span>HINATA MIYAJI<span class="brand-sub">PORTFOLIO</span></span></a><nav aria-label="主要ナビゲーション">${navigation}</nav></div></header>
<main id="main" class="${path==='/'?'home-main':'shell'}">${body}</main><footer class="footer"><div class="shell footer-inner"><div><a class="brand" href="/">HINATA MIYAJI</a><p>Hidden Value, Delivered.</p></div><nav aria-label="フッター">${nav.map(([u,n])=>a(u,n)).join('')}<a href="/#news">News</a></nav><p>© 2026 Hinata Miyaji</p></div></footer></body></html>`;
}
function page(path,heading,desc,body,options={}){
 const file=path==='/'?'index.html':path==='/404.html'?'404.html':path.slice(1)+'index.html';
 write(file,head(path,heading,desc,body,options));if(!options.noindex)pages.push(path);
}
const intro=(eyebrow,h1,desc)=>`<div class="page-intro">${label(eyebrow)}<h1>${esc(h1)}</h1><p class="lead">${esc(desc)}</p></div>`;
const section=(id,heading,content,eyebrow='')=>`<section id="${id}" class="section" data-section>${eyebrow?label(eyebrow):''}<h2>${heading}</h2>${content}</section>`;
function diagram(extra=''){
return `<div class="field-diagram ${extra}" role="img" aria-label="FIELDNOTEの模式図。タスクカードと矢印による依存関係をガント工程表のプレビューへ変換する。実際の画面ではありません。"><div class="diagram-header"><strong>FIELDNOTE<span>.</span></strong><span>工程計画</span></div><div class="diagram-content"><div class="diagram-canvas"><small>CANVAS</small><div class="task">基礎工事</div><div class="dependency" aria-hidden="true">↓</div><div class="task">躯体工事</div></div><div class="diagram-schedule"><small>GANTT PREVIEW</small><div class="bar-row"><span>基礎</span><i></i></div><div class="bar-row"><span>躯体</span><i></i></div><div class="bar-row"><span>工程</span><i></i></div></div></div><div class="diagram-note">インターフェースの模式図</div></div>`;
}
function cover(p,{eager=false}={}){
 return `<div class="cover cover-${p.slug}">${p.media==='diagram'?diagram():`<img src="${p.image}" alt="${esc(p.alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`}</div>`;
}
function card(p){
 const legacyId={zone:"motion-design",fieldnote:"fieldnote-title","lasting-experiences":"type-series-title"}[p.slug];
 return `<article class="project-card"${legacyId?' id="'+legacyId+'"':''} data-category="${p.tags.join(' ')}" data-project="${p.slug}"><a class="project-link" href="${pathOf(p)}">${cover(p)}<div class="project-copy">${label(p.category)}<h3>${esc(p.title)} <span aria-hidden="true">↗</span></h3><p>${esc(p.summary)}</p>${p.status?`<p class="status">${esc(p.status)}</p>`:''}<dl class="index-facts"><dt>担当範囲</dt><dd>${esc(p.role||"公開資料では未記載")}</dd><dt>技術・制作内容</dt><dd>${esc(p.implementation||"公開資料では未記載")}</dd></dl></div></a></article>`;
}
const grid=ps=>`<div class="project-grid">${ps.map(card).join('')}</div>`;
const skillCard=s=>`<article class="skill-card"><a class="skill-title" href="/skills/${s.slug}/"><h3>${esc(s.title)} <span aria-hidden="true">↗</span></h3></a><p class="skill-ja">${esc(s.ja)}</p><p>${esc(s.summary)}</p><p class="skill-evidence">実績：${s.related.map(slug=>a(pathOf(projectBySlug(slug)),projectBySlug(slug).title)).join(' / ')}</p></article>`;
const cta=`<section class="contact-cta" id="contact"><div>${label('CONTACT')}<h2>一緒に、価値を形に。</h2><p>制作・開発・共同プロジェクトについてご相談ください。</p></div>${button('/contact/','お問い合わせ →')}</section>`;
const process=(items=approach)=>`<ol class="process-list">${items.map(([en,ja,desc])=>`<li><span class="process-dot" aria-hidden="true"></span><strong>${esc(en)}</strong><h3>${esc(ja)}</h3><p>${esc(desc)}</p></li>`).join('')}</ol>`;
page('/','宮地陽大 ポートフォリオ','宮地陽大のポートフォリオ。Webアプリ開発、UI/UX、タイポグラフィ、モーションデザイン、プロダクト制作の実績と制作プロセスを紹介します。',
 `${architecture({cover})}
<section class="proof-section"><img class="legacy-hero-asset" src="/images/hero.jpg" alt="" loading="lazy" decoding="async"><div class="shell proof-inner"><a href="/skills/web/"><span class="proof-label">ENGINEERING</span><strong>Webアプリの設計・実装</strong><span>FIELDNOTEでの制作経験 <i aria-hidden="true">↗</i></span></a><a href="/skills/design/"><span class="proof-label">DESIGN</span><strong>情報設計・UI/UX</strong><span>課題から操作の流れへ <i aria-hidden="true">↗</i></span></a><a href="/skills/motion/"><span class="proof-label">CREATIVE</span><strong>映像・ビジュアル表現</strong><span>ZONE・タイポグラフィ <i aria-hidden="true">↗</i></span></a></div></section>
${section('works','Selected Works',`<div class="section-top"><p class="lead">何を考え、何を作り、どう届けたのか。</p>${a('/works/','すべての制作実績 →','text-link')}</div><div class="project-grid featured-grid">${projects.map(card).join('')}</div>`,'制作実績')}
${section('capabilities','Capabilities',`<div class="section-top"><p class="lead">技術だけでなく、何を作れるか。</p>${a('/skills/','対応領域と実績 →','text-link')}</div><div class="skills-grid">${skills.map(skillCard).join('')}</div>`,'対応できること')}
${section('approach','My Approach',`<p class="lead">発見から届けるまでの制作プロセス。</p>${process()}${a('/approach/','制作思想を見る →','text-link')}`,'制作プロセス')}
${section('about','About',`<div class="about-grid"><img src="/images/profile.jpg" alt="宮地陽大のプロフィール写真" loading="lazy" decoding="async"><div><h3>宮地陽大</h3><p>神山まるごと高専 1年生</p><p>人や地域の中にある見えにくい価値を見つけ、それを他者に届く形へ翻訳することに関心があります。</p>${a('/about/','プロフィールを見る →','text-link')}</div></div>`,'プロフィール')}
${section('news','News','<div class="news"><time datetime="2026-07-09">2026.07.09</time><p>ポートフォリオサイトを公開しました</p></div>','お知らせ')}${cta}`,{type:'WebSite'});
page('/works/','制作実績','Webアプリ、映像、タイポグラフィ、竹工芸の制作実績とケーススタディ。',intro('WORKS','制作実績','完成した作品だけでなく、背景・設計判断・担当領域・学びを紹介します。')+`<div class="works-controls" hidden><div class="filter-group" role="group" aria-label="カテゴリ">${[['all','すべて'],['web','Web'],['design','UI/UX'],['motion','Motion'],['graphic','Graphic'],['product','Product']].map(([v,l])=>`<button type="button" data-filter="${v}" aria-pressed="${v==='all'}">${l}</button>`).join('')}</div><div role="group" class="view-group" aria-label="表示形式"><button type="button" data-view="grid" aria-pressed="true">Grid</button><button type="button" data-view="index" aria-pressed="false">Index</button><a href="/#architecture">Architecture ↗</a></div></div><p class="filter-status" role="status" hidden></p>${grid(projects)}<p id="empty" hidden>該当する作品がありません。別のカテゴリを選択してください。</p>${cta}`);
function detailMedia(p){
 if(p.media==='diagram')return cover(p,{eager:true});
 if(p.media==='video')return `<div class="cover cover-${p.slug} video-cover"><video controls playsinline preload="none" width="982" height="558" poster="${p.image}" src="/media/zone-motion.mp4" aria-label="ZONE — 集中と鼓動の可視化">動画を再生できない場合は<a href="/media/zone-motion.mp4">映像ファイルを開く</a>。</video></div><p class="caption">14.248秒・音声あり。再生・停止・シーク・全画面表示は動画内の操作から。</p><p class="media-error" role="status" hidden>映像を読み込めません。<a href="/media/zone-motion.mp4">動画ファイルを開く</a>か、<button type="button" data-retry>再読み込み</button>してください。</p>`;
 return cover(p,{eager:true});
}
const fieldProcess=`<div class="process-visual" data-process><div class="process-step"><span>1</span><h3>カードを配置</h3><div class="mini-box">基礎工事</div><div class="mini-box">躯体工事</div></div><div class="process-step"><span>2</span><h3>依存関係を設定</h3><div class="mini-box">基礎工事</div><div class="flow-arrow" aria-hidden="true">↓</div><div class="mini-box">躯体工事</div></div><div class="process-step"><span>3</span><h3>工程表を確認</h3><div class="mini-gantt"><span>基礎</span><i></i><span>躯体</span><i></i></div></div></div><p class="caption">FIELDNOTEの操作の流れを示す模式図。実画面・実際の工期ではありません。</p>`;
const zoneProcess=`<div class="process-visual zone-process" data-process><div class="process-step"><span>1</span><h3>集中のテーマ</h3><div class="zone-art"><i></i></div></div><div class="process-step"><span>2</span><h3>円の伸縮</h3><div class="zone-art pulses"><i></i></div></div><div class="process-step"><span>3</span><h3>白線と青いグリッド</h3><div class="zone-art lines"><i></i><b></b></div></div></div><p class="caption">作品の構成要素を説明する模式図。制作中の実画面ではありません。</p>`;
for(const p of projects){
 const facts=[['担当',p.role],['制作年',p.period],['状態',p.status],['使用技術・制作内容',p.implementation]].filter(([,v])=>v);
 const gallery=p.media==='gallery'?`<section class="case-section"><h2>シリーズの5作品</h2><div class="study-grid">${studies.map(([name,img,desc])=>`<figure><a href="/images/${img}"><img src="/images/${img}" alt="${esc(name)}の写真・タイポグラフィ作品" loading="lazy" decoding="async"></a><figcaption><h3>${esc(name)}</h3><p>${esc(desc)}</p></figcaption></figure>`).join('')}</div></section>`:'';
 const visual=p.media==='diagram'?fieldProcess:p.media==='video'?zoneProcess:'';
 const related=skills.filter(s=>s.related.includes(p.slug));
 page(pathOf(p),p.title,p.summary,`<nav class="breadcrumbs" aria-label="パンくず"><a href="/#architecture">Architecture</a><span aria-hidden="true">/</span><a href="/works/">Works</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.title)}</span></nav>${intro(p.category,p.title,p.subtitle)}
 <div class="case-hero">${detailMedia(p)}</div><div class="case-layout"><aside><h2>Project overview</h2><dl class="facts">${facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${p.demo?button(p.demo,'公開デモを見る ↗'):''}</aside><div class="case-content"><section class="case-section"><h2>背景・問題意識</h2><p>${esc(p.background)}</p></section><section class="case-section"><h2>制作意図・設計判断</h2><p>${esc(p.decisions)}</p>${visual}</section>${p.implementation?`<section class="case-section"><h2>制作・実装</h2><p>${esc(p.implementation)}</p></section>`:''}${gallery}<section class="case-section"><h2>成果・学び</h2><p>${esc(p.outcome)}</p></section><section class="case-section"><h2>関連するスキル</h2><div class="tag-links">${related.map(s=>a('/skills/'+s.slug+'/',s.title)).join('')}</div></section></div></div>${section('related','関連する制作実績',grid(projects.filter(q=>q.slug!==p.slug&&q.tags.some(t=>p.tags.includes(t))).slice(0,2)))}${cta}`,{type:'CreativeWork',image:p.image??'/images/hero.jpg'});
}
page('/skills/','対応可能業務・技術力','公開済み制作物に基づく、Web開発・デザイン・モーション・プロダクト制作の対応領域。',intro('CAPABILITIES','できること','制作実績に裏付けられた対応領域を紹介します。')+`<div class="skills-grid">${skills.map(skillCard).join('')}</div>${cta}`);
for(const s of skills) page('/skills/'+s.slug+'/',s.title,s.summary,`<nav class="breadcrumbs" aria-label="パンくず"><a href="/">Home</a> / <a href="/skills/">Capabilities</a></nav>${intro(s.title,s.ja,s.summary)}<div class="case-layout"><aside><h2>技術・方法</h2><p>${esc(s.tech)}</p><p class="status">公開作品での制作経験あり</p></aside><div class="case-content"><section class="case-section"><h2>経験の根拠</h2><ul>${s.evidence.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></section></div></div>${section('related','関連する制作実績',grid(s.related.map(projectBySlug)))}${cta}`);
page('/approach/','制作思想・制作プロセス','見えにくい価値を人に届けるための、課題発見から設計・実装・検証までの考え方。',intro('APPROACH','Hidden Value, Delivered.','見えにくい価値を見つけ、他者に届く形へ。制作の基本的な流れを整理しました。')+process()+section('examples','制作事例',grid([projects[0],projects[3]]))+cta);
page('/about/','プロフィール','宮地陽大のプロフィールと制作領域。',intro('ABOUT','宮地陽大','Hinata Miyaji')+`<div class="about-grid about-full"><img src="/images/profile.jpg" alt="宮地陽大のプロフィール写真" decoding="async"><div><h2>人や地域の価値を、人に届く形へ。</h2><p>神山まるごと高専 1年生 / PM志望</p><p>私は、人や地域の中にある見えにくい価値を見つけ、それを他者に届く形へ翻訳することに関心があります。竹紙制作や生徒会活動などを通して、人と人、人と地域をつなぐPMを目指しています。</p>${a('https://kamiyama.ac.jp/','神山まるごと高専','text-link')}</div></div>${section('capabilities','制作領域',`<div class="skills-grid">${skills.map(skillCard).join('')}</div>`)}${cta}`,{type:'ProfilePage',image:'/images/profile.jpg'});
page('/contact/','お問い合わせ','制作依頼、開発相談、共同プロジェクトについてのお問い合わせ。',intro('CONTACT','お問い合わせ','制作依頼、開発相談、共同プロジェクトについてのご連絡はこちらからお願いします。')+`<div class="contact-layout"><form class="contact-form" action="https://formsubmit.co/kmc2636@kamiyama.ac.jp" method="post"><input type="hidden" name="_subject" value="【ポートフォリオ】新しいお問い合わせ"><input type="hidden" name="_template" value="table"><input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" hidden><label for="name">お名前（必須）</label><input id="name" name="name" autocomplete="name" maxlength="100" required><label for="email">メールアドレス（必須）</label><input type="email" id="email" name="email" autocomplete="email" maxlength="254" required><label for="message">メッセージ（必須）</label><textarea id="message" name="message" rows="6" maxlength="10000" required></textarea><p id="contact-note">送信時に確認画面へ移動します。入力内容は外部メール送信サービス FormSubmit を経由します。機密情報は入力しないでください。</p><button class="button" type="submit" aria-describedby="contact-note">送信する →</button></form><aside><h2>直接メールで連絡する</h2><p>フォームが利用できない場合は、既存の連絡窓口をご利用ください。</p>${a('mailto:kmc2636@kamiyama.ac.jp','メールで連絡する','text-link')}</aside></div>`);
page('/404.html','ページが見つかりません','指定されたページが存在しません。',intro('404','ページが見つかりません','URLが変更されたか、ページが存在しない可能性があります。')+`<div class="actions">${button('/','トップに戻る')}${button('/works/','制作実績を見る')}</div>`,{noindex:true});
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>');
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml');
