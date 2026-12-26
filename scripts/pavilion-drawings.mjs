import {mkdirSync,writeFileSync} from 'node:fs';
import {pavilionSpecs} from '../js/pavilion-specs.mjs';
const mm=n=>Math.round(n*1000).toLocaleString('en-US');
const text=(x,y,t,size=12)=>`<text x="${x}" y="${y}" font-size="${size}">${t}</text>`;
const line=(a,b,c,d,style='')=>`<path d="M${a} ${b}L${c} ${d}" class="${style}"/>`;
const rect=(x,y,w,h,style='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${style}"/>`;
const q=40,X=x=>140+x*q,Y=z=>600-z*q;
for(const [name,s] of Object.entries(pavilionSpecs)){
 const folder='docs/pavilions/'+name.toLowerCase();
 mkdirSync(folder,{recursive:true});
 const bamboo=name==='BAMBOO',door=s.entrance,id=bamboo?'B-D01':'D-D01';
 function save(file,title,body,scale=true){
  writeFileSync(folder+'/'+file+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="240mm" height="180mm" viewBox="0 0 960 720">
  <style>svg{background:white;font:12px sans-serif}path,rect{stroke:#162a38;fill:none;stroke-width:1.6}.axis{stroke:#899ca7;stroke-dasharray:6 4;stroke-width:.8}.glass{stroke:#206c84;fill:#deeff4}.door{stroke:#ab4b30;stroke-dasharray:4 2}.dim{stroke-width:1}</style>
  ${text(45,48,name+'    /    '+title,24)}${line(45,68,915,68)}${body}
  ${line(45,659,915,659)}${text(45,690,'BUILDING MY WORLD.     /     '+(scale?'1:100  @  240 × 180 mm':'NTS')+'     /     mm     /     GL ±0')}</svg>\n`);
 }
 const {width:w,depth:d}=s;
 let plan=rect(X(0),Y(d),w*q,d*q)+text(803,124,'N ↑',24);
 for(const [label,a,z,u,v] of s.rooms){
  plan+=rect(X(a),Y(z+v),u*q,v*q)+text(X(a)+8,Y(z+v)+26,label,11)+text(X(a)+8,Y(z+v)+45,u*v+' m²');
 }
 for(const o of s.windows){
  const south=o.face==='south',north=o.face==='north',east=o.face==='east';
  if(o.face==='courtyard')plan+=rect(X(o.x-.45),Y(o.z+.45),36,36,'axis')+text(X(o.x)-15,Y(o.z)+12,o.id,8);
  else if(south||north)plan+=rect(X(o.x-o.width/2),Y(north?d:0)-2,q*o.width,4,'glass')+text(X(o.x)-17,Y(north?d:0)+(north?-10:18),o.id,10);
  else plan+=rect(X(east?w:0)-2,Y(o.x+o.width/2),4,q*o.width,'glass')+text(X(east?w:0)+(east?10:-47),Y(o.x),o.id,10);
 }
 plan+=line(X(-.4),Y(d/2),X(w+.4),Y(d/2),'axis')+text(X(w+.6),Y(d/2),'A')+line(X(w/2),Y(-.4),X(w/2),Y(d+.4),'axis')+text(X(w/2),Y(d+.6),'B');
 plan+=line(X(0),638,X(w),638,'dim')+line(75,Y(0),75,Y(d),'dim')+text(37,Y(d/2),mm(d))+text(X(w/2)-18,652,mm(w))+text(770,590,id+'  '+mm(door.width));
 for(const a of [0,w/2,w])plan+=line(X(a),630,X(a),646);
 for(const a of [0,d/2,d])plan+=line(68,Y(a),82,Y(a));
 save('01-plan','1F PLAN',plan);
 function section(length,across,cut){
  const y=h=>490-h*q,over=bamboo?.6:.8,a=length/2;
  let body=line(68,490,890,490)+text(810,510,'GL ±0')+text(805,y(s.eave),'軒 '+mm(s.eave))+text(805,y(s.ridge),'最高 '+mm(s.ridge));
  for(const h of [s.eave,s.ridge])body+=line(80,y(h),800,y(h),'axis');
  for(const u of [0,a,length])body+=line(X(u),y(s.ridge)-42,X(u),535,'axis')+text(X(u),y(s.ridge)-50,String(u/a+1));
  body+=line(X(0),530,X(length),530,'dim')+text(X(a)-16,551,mm(length));
  if(bamboo){
   for(const side of [-1,1])body+=line(X(a+side*(a+over)),y(s.eave),X(a+side*1.5),y(s.ridge));
   if(!cut)body+=line(X(a-1.5),y(s.ridge),X(a+1.5),y(s.ridge));
   else body+=text(X(a)-42,390,'中庭  3,000');
  }else if(across){
   body+=`<path d="M${X(-over)} ${y(s.eave)} Q${X(a)} ${y(2*s.ridge-s.eave)} ${X(length+over)} ${y(s.eave)}"/>`;
  }else body+=line(X(-over),y(s.ridge),X(length+over),y(s.ridge));
  return body+rect(X(0),y(s.eave),length*q,q*s.eave);
 }
 for(const face of ['south','north','east','west']){
  const across=['south','north'].includes(face),length=across?w:d;
  let body=section(length,across,false);
  for(const o of s.windows.filter(o=>o.face===face)){
   const u=['north','west'].includes(face)?length-o.x:o.x;
   body+=rect(X(u-o.width/2),490-(o.sill+o.height)*q,o.width*q,o.height*q,'glass')+text(X(u)-16,485-(o.sill+o.height)*q,o.id,10);
  }
  if(face==='south')body+=rect(X(door.x-door.width/2),490-door.height*q,door.width*q,door.height*q,'door')+text(X(door.x)-18,477,id);
  save('02-'+face+'-elevation',face.toUpperCase()+' ELEVATION',body);
 }
 for(const [i,len] of [w,d].entries())save('03-section-'+(i+1),i?'B-B SECTION':'A-A SECTION',section(len,!i,true));
 let table=text(80,120,'ID                  面                          幅 × 高さ [mm]                  下端 [mm]');
 s.windows.forEach((o,i)=>{
  const y=153+i*31;
  table+=text(80,y,o.id)+text(190,y,o.face)+text(352,y,mm(o.width)+' × '+mm(o.height))+text(565,y,mm(o.face==='courtyard'?s.ridge-.08:o.sill))+line(80,y+9,850,y+9,'dim');
 });
 save('04-glazing-schedule','GLAZING SCHEDULE',table,false);
 save('05-door-schedule','DOOR SCHEDULE',text(95,170,id+'   SOUTH   '+mm(door.width)+' × '+mm(door.height),20)+text(95,220,bamboo?'南面開口・木枠':'自動引戸   D-W03 / D-W04   各 1,500 × 2,700   移動量 1,200'),false);
 const finishes=bamboo?['木造軸組 120 × 120','竹格子 30 × 50 @150','寄棟金属葺き・軒出600','木床・中庭自然石']:['鉄骨 150 × 150','コンクリート・アルミサッシ','金属曲面屋根・軒出800','白色展示壁'];
 save('06-finish-schedule','FINISH SCHEDULE',finishes.map((label,i)=>text(100,160+i*55,label,17)).join(''),false);
}
