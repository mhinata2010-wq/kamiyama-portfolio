import {cpSync,mkdirSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';
const out=resolve('dist');
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
for(const name of ['index.html','404.html','robots.txt','sitemap.xml','about','approach','contact','works','skills','css','js','images','media'])cpSync(name,resolve(out,name),{recursive:true});
mkdirSync(resolve(out,'vendor'),{recursive:true});
for(const name of ['three.module.min.js','three.core.min.js'])cpSync('node_modules/three/build/'+name,resolve(out,'vendor',name));
cpSync('node_modules/three/LICENSE',resolve(out,'vendor/THREE-LICENSE.txt'));
