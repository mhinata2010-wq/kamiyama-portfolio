// Survey coordinates in metres, north positive. One scene unit is one metre; only the
// renderer reverses Z.
export const unit=1;
/** @type {[string,string,number,number,number,number,number,number,number,number][]} */
const rows=[
 ['B-01','BAMBOO',-17,-13,12,10,5.2,3.8,1,1.8],
 ['B-02','DESIGN',17,13,14,12,6,4.2,1,2.4],
 ['B-03','FIELDNOTE',-17,9,14,10,8.4,7.35,2,2.4],
 ['B-04','SKILLS',-10,23,10,10,11.4,10.05,3,2.4],
 ['B-05','ABOUT',7,23,10,10,5.5,3.6,1,2.4],
 ['C-01','IN DEVELOPMENT',20,-12,16,14,10,10,0,4]
];
export const campus=rows.map(([id,name,x,z,width,depth,height,eave,floors,door])=>({
 id,name,x,z,position:[x,0,z],rotation:0,width,depth,height,eave,floors,door
}));
export const plots=[
 {name:'CUTTING',state:null,x:-4,z:3.4},
 {name:'KidsSafe',state:null,x:4,z:3.4},
 {name:'P-03',state:'Planning',x:-4,z:-3.4},
 {name:'P-04',state:'Idea',x:4,z:-3.4}
];
