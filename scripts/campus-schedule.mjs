import {campus,plots} from '../js/campus.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const dir='docs/campus/';
const rows=['id,type,floor,face,X_m,Z_m,sill_m,width_m,height_m,material'];
let md='# 建具・仕上表\n\n原点は広場中央。北が +Z。単位は m。[全建具の位置・寸法](openings.csv)。窓はガラスの見付寸法、入口は設計開口で記載。\n\n';
for(const s of campus){
 const {parts,windows}=JSON.parse(await readFile(dir+s.id+'.json','utf8'));
 md+='## '+s.id+' '+s.name+'\n\n[図面]('+s.id+'.png) ・ [部材データ]('+s.id+'.json)\n\n';
 let count=0;
 for(const o of windows){
  const [face,type]=o.face.split(' '),side=['E','W'].includes(face);
  const x=s.x+(side?o.at:o.center),z=s.z-(side?o.center:o.at);
  const kind=type?(face==='E'?'service':s.floors===1&&s.name!=='ABOUT'?'sliding pair':'entry'):'window';
  rows.push([s.id+'-'+String(++count).padStart(3,'0'),kind,o.level,face,x.toFixed(3),z.toFixed(3),o.sill,o.width,o.height,kind==='window'||kind==='sliding pair'?'double glazing':'open'].join(','));
 }
 if(s.floors){
  md+='ガラス面 '+(count-1)+'、南入口 1。\n\n';
 }else{
  md+='南ゲート 4m。仮設事務所の窓は簡略表現。\n\n';
  rows.push('C-01-001,gate,1,S,20,-19,0,4,2.32,open');
  for(const l of plots)md+='- '+l.name+'　X '+(s.x+l.x)+' / Z '+(s.z-l.z)+'　'+(l.state||'進捗未確認')+'\n';
 }
 md+='\n| 工程 | 部材数 | 材料 |\n|---|---:|---|\n';
 for(const k of new Set(parts.map(p=>p.stage))){
  const a=parts.filter(p=>p.stage===k);
  md+='| '+k+' | '+a.length+' | '+[...new Set(a.map(p=>p.mat))].join(' / ')+' |\n';
 }
 md+='\n';
}
await writeFile(dir+'schedule.md',md.trim()+'\n');
await writeFile(dir+'openings.csv',rows.join('\n')+'\n');
