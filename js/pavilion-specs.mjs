// Millimetre schedule supplied for BAMBOO and DESIGN. Local origin is south-west.
export const pavilionSpecs=Object.freeze({
 BAMBOO:{width:12,depth:10,eave:3.8,ridge:5.2,courtyard:{x:4.5,z:3.5,width:3,depth:3},entrance:{x:6,width:1.8,height:2.4},windows:[
  ...[1.5,3.6,9.5].map((x,i)=>({id:`B-W0${i+1}`,face:'south',x,width:1.8,height:2.4,sill:0})),
  ...[3.2,6.8].map((z,i)=>({id:`B-W0${i+4}`,face:'west',x:z,width:1.2,height:1.8,sill:.9})),
  ...[3.2,6.8].map((z,i)=>({id:`B-W0${i+6}`,face:'east',x:z,width:1.2,height:1.8,sill:.9})),
  ...[1.8,4.6,7.4,10.2].map((x,i)=>({id:`B-W${String(i+8).padStart(2,'0')}`,face:'north',x,width:1,height:.6,sill:2.8})),
  ...[0,1,2,3].map(i=>({id:`B-SK0${i+1}`,face:'courtyard',x:5.05+i%2*1.9,z:4.05+Math.floor(i/2)*1.9,width:.9,height:.9,sill:3.8}))],
  rooms:[['素材ライブラリ',0,7,12,3],['制作・実験室',0,3,4.5,4],['中庭',4.5,3.5,3,3],['展示ギャラリー',7.5,3,4.5,4],['エントランス・展示',0,0,12,3]]},
 DESIGN:{width:14,depth:12,eave:4.2,ridge:6,courtyard:null,entrance:{x:7,width:2.4,height:2.4},windows:[
  ...[3.25,4.75,6.25,7.75,9.25,10.75].map((x,i)=>({id:`D-W${String(i+1).padStart(2,'0')}`,face:'south',x,width:1.5,height:2.7,sill:0})),
  ...[3,6,9].map((z,i)=>({id:`D-W${String(i+7).padStart(2,'0')}`,face:'east',x:z,width:1.2,height:1.8,sill:1})),
  ...[4,8].map((z,i)=>({id:`D-W${String(i+10).padStart(2,'0')}`,face:'west',x:z,width:1.2,height:1.8,sill:1})),
  ...[2,5,9,12].map((x,i)=>({id:`D-W${i+12}`,face:'north',x,width:1.2,height:.9,sill:3.1}))],
  rooms:[['エントランス・ギャラリー',0,0,14,4],['志甫亭ブランド展示',0,4,4,5],['中央展示ギャラリー',4,4,6,5],['体験をいつまでも展示',10,4,4,5],['グラフィックアーカイブ',0,9,14,3]]}
});
