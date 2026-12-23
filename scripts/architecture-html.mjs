import {coloredBuildings,frame,project,constructionOrder,openings,palette} from '../js/architecture-data.mjs';
import {projects} from './content.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const info=b=>projects.find(p=>p.slug===b.projectId)||({slug:b.projectId,title:b.projectId==='skills'?'Skills / Capabilities':'About / Philosophy',category:b.projectId==='skills'?'専門領域':'制作思想',summary:b.projectId==='skills'?'制作実績に基づく専門領域と対応可能な業務。':'見えにくい価値を、人に届く形へ。',role:b.projectId==='skills'?'対応できること':'制作に対する考え方'});
export function fallback(){
 const f=frame(1.44), W=1008,H=700;
 const pt=xyz=>{const [x,y]=project(xyz);return `${((x-f.cx)/f.width+.5)*W},${(.5-(y-f.cy)/f.height)*H}`};
 const poly=(pts,color)=>`<polygon points="${pts.map(pt).join(' ')}" fill="${color}"/>`;
 const ground=poly([[-9.2,0,-7.1],[9.2,0,-7.1],[9.2,0,7.1],[-9.2,0,7.1]],palette.Sand);
 const roads=poly([[-.65,.02,-6.5],[.65,.02,-6.5],[.65,.02,6.5],[-.65,.02,6.5]],palette.DeepBlue)+poly([[-8.3,.025,1.3],[8.3,.025,1.3],[8.3,.025,2.4],[-8.3,.025,2.4]],palette.DeepBlue);
 const art=constructionOrder(coloredBuildings).reverse().map(b=>{
  const x=b.position[0],z=b.position[2],a=x-b.width/2,d=x+b.width/2,c=z-b.depth/2,e=z+b.depth/2,y=b.height,base=f.bottom;
  return poly([[d,base,c],[d,base,e],[d,y,e],[d,y,c]],b.sideColor)+poly([[a,base,e],[d,base,e],[d,y,e],[a,y,e]],b.frontColor)+poly([[a,y,c],[d,y,c],[d,y,e],[a,y,e]],b.topColor)+openings(b).map(o=>{const lo=x+o.x-o.w/2,hi=x+o.x+o.w/2,by=o.y-o.h/2,ty=o.y+o.h/2;
   return poly([[lo,by,e+.01],[hi,by,e+.01],[hi,ty,e+.01],[lo,ty,e+.01]],o.kind==='window'?b.windowColor:b.entranceColor)+poly([[hi-.09,by,e+.02],[hi,by,e+.02],[hi,ty,e+.02],[hi-.09,ty-.09,e+.02]],b.shadowColor);
  }).join('');
 }).join('');
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet" role="presentation" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${palette.Teal}"/>${ground}${roads}${art}</svg>`;
}
export function architecture({cover}){
 const links=coloredBuildings.filter(b=>b.detailUrl).map(b=>{const p=info(b);return `<li><a href="${b.detailUrl}" data-building-link="${b.id}"><span class="building-swatch" style="--building-color:${b.baseColor}" aria-hidden="true"></span><span>${esc(p.title)}</span><span aria-hidden="true">↗</span></a></li>`}).join('');
 const rooms=coloredBuildings.filter(b=>b.detailUrl).map(b=>{const p=info(b);
 return `<article class="room-exhibit" data-room="${b.id}" hidden><div class="room-copy"><div class="room-accessible-text"><p class="eyebrow">${esc(p.category)}</p><h2 id="room-title-${b.id}">${esc(p.title)}</h2><p data-room-summary>${esc(p.summary)}</p><dl><dt>担当・領域</dt><dd>${esc(p.role||p.category)}</dd>${p.implementation?`<dt>使用技術・制作内容</dt><dd>${esc(p.implementation)}</dd>`:''}</dl></div><a class="button" data-room-detail="${b.id}" href="${b.detailUrl}" aria-label="${esc(p.title)} の詳細を見る">${p.media?'作品詳細':'詳しく見る'} ↗</a></div></article>`;
 }).join('');
 return `<div class="architecture-journey" data-architecture-journey><section class="architecture-hero" id="architecture"><div class="intro-name" aria-hidden="true">MIYAJI HINATA</div><div class="architecture-copy"><div class="architecture-kicker"><span>宮地陽大</span><span>DESIGN × ENGINEERING</span></div><h1>BUILDING<br>MY WORLD<span>.</span></h1><p class="architecture-theme">一つひとつの経験が、私を形づくる。</p><p class="architecture-brand">見えにくい価値を、人に届く形へ。</p><p class="architecture-description">Web開発・UI/UX設計・映像・プロダクト制作。建物から制作実績と設計の考え方を探索できます。</p><div class="architecture-actions"><a class="button" href="/works/#gallery">3Dで作品を見る →</a><a class="button secondary" href="/skills/">できることを見る</a></div></div><div class="architecture-stage" data-architecture-stage data-state="Initializing"><div class="architecture-fallback">${fallback()}</div><canvas id="architecture-canvas" aria-hidden="true"></canvas><div class="architecture-overlay"><p class="architecture-hint">建物を選択 <span aria-hidden="true">↗</span></p><button id="architecture-skip" type="button" hidden>演出をスキップ</button><button id="architecture-reset" type="button" hidden>建築群に戻る</button></div><div class="architecture-tooltip" hidden><strong></strong><small></small></div><div class="architecture-room" hidden role="dialog" aria-modal="true"><button class="room-close" type="button" aria-label="展示室を閉じて建築群に戻る">← 建築群へ戻る</button>${rooms}</div></div><p id="architecture-status" class="sr-only" role="status"></p></section></div><nav id="architecture-index" class="architecture-index shell" aria-label="建築群の作品リンク"><div><p class="eyebrow">EXPLORE THE WORLD</p><h2>建築群から探索</h2></div><ul>${links}</ul><a class="text-link" href="/works/">Grid / Index →</a></nav>`;
}
