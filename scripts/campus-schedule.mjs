import {campus,plots} from '../js/campus.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const dir='docs/campus/';
const rows=['id,type,floor,face,X_m,Z_m,sill_m,width_m,height_m,material'];
let md='# 建具・仕上表\n\n原点は広場中央。北が +Z。単位は m。[全建具の位置・寸法](openings.csv)。窓はサッシ芯間、入口は設計開口で記載。\n\n';
for(const s of campus){
 const {parts,windows}=JSON.parse(await readFile(dir+s.id+'.json','utf8'));
 md+='## '+s.id+' '+s.name+'\n\n[図面]('+s.id+'.png) ・ [部材データ]('+s.id+'.json)\n\n';
 let count=0;
 for(const o of windows){
  const [face,type]=o.face.split(' '),side=['E','W'].includes(face);
  const x=s.x+(side?o.at:o.center),z=s.z-(side?o.center:o.at);
  const kind=type?(face==='E'?'service':s.floors===1&&s.name!=='ABOUT'?'sliding pair':'entry'):'window';
  rows.push([s.id+'-'+String(++count).padStart(3,'0'),kind,o.level,face,x.toFixed(3),z.toFixed(3),o.sill,o.width,o.height,kind==='window'||kind==='sliding pair'?s.materials.glass:'open'].join(','));
 }
 if(s.floors){
  md+='窓 '+(count-s.floors)+' 面、南入口 1、東の外階段出入口 '+(s.floors-1)+'。\n\n';
 }else{
  md+='南ゲート 4m。仮設事務所の窓は簡略表現。\n\n';
  rows.push('C-01-001,gate,1,S,20,-19,0,4,2.32,open');
  for(const l of plots)md+='- '+l.name+'　X '+(s.x+l.x)+' / Z '+(s.z-l.z)+'　'+(l.state||'進捗未確認')+'\n';
 }
 md+='\n| 工程 | インスタンス数 | 仕上色 |\n|---|---:|---|\n';
 for(const k of new Set(parts.map(p=>p.stage))){
  const a=parts.filter(p=>p.stage===k);
  md+='| '+k+' | '+a.length+' | '+[...new Set(a.map(p=>p.color))].join(' / ')+' |\n';
 }
 if(['B-01','B-05'].includes(s.id))md+='\n別形状の中庭屋根 '+(s.id==='B-01'?'#464B4D、円形床 #C7C4BC':'#A09987')+'。\n';
 md+='\n';
}
await writeFile(dir+'schedule.md',md.trim()+'\n');
await writeFile(dir+'openings.csv',rows.join('\n')+'\n');
