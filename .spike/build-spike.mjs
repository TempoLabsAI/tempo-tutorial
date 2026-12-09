import {fileURLToPath, pathToFileURL} from "node:url";
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const cache=process.env.SPIKE_CACHE || path.dirname(fileURLToPath(import.meta.url));
const tutorial=path.join(cache,'tutorial');
const source=path.join(tutorial,'tempo');
const require=createRequire(path.join(source,'package.json'));
const {build}=require('esbuild');
const tools=path.join(cache,'tools');
await fs.rm(tools,{recursive:true,force:true});
await fs.mkdir(tools,{recursive:true});
await fs.writeFile(path.join(tools,'package.json'),'{"type":"module"}\n');
const copied=new Set();
async function copyPackage(name,from=source) {
 let at=from, dir;
 for (;;) {let candidate=path.join(at,'node_modules',name);try {await fs.access(path.join(candidate,'package.json'));dir=candidate;break;} catch {} let next=path.dirname(at);if(next===at)return;at=next;}
 if(copied.has(name))return;copied.add(name);
 const pkg=JSON.parse(await fs.readFile(path.join(dir,'package.json'),'utf8'));
 await fs.cp(dir,path.join(tools,'node_modules',name),{recursive:true,filter:(f)=>!f.endsWith('.map')&&!/\.(?:d\.)?[cm]?tsx?$/.test(f)&&!f.slice(dir.length).split(path.sep).includes('node_modules')});
 if(name!=="tempo-sdk") for(const child of Object.keys({...pkg.dependencies,...pkg.optionalDependencies}))await copyPackage(child,dir);
}
for(const name of ['vite','@tailwindcss/vite','@tailwindcss/postcss','react-refresh','tempo-sdk','oxc-parser'])await copyPackage(name);
await build({stdin:{contents:'export {default as react} from "@vitejs/plugin-react"; export {default as tsconfigPaths} from "vite-tsconfig-paths";',resolveDir:source},bundle:true,platform:'node',format:'esm',minify:true,external:['vite','react-refresh','react-refresh/*','@babel/preset-typescript/package.json'],outfile:path.join(tools,'plugins.mjs'),banner:{js:'import {createRequire} from "node:module"; const require=createRequire(import.meta.url);'}});
await fs.rm(path.join(tools,'node_modules/esbuild/bin'),{recursive:true,force:true});
await fs.copyFile(path.join(source,'node_modules/@vitejs/plugin-react/dist/refresh-runtime.js'),path.join(tools,'refresh-runtime.js'));
// Bundle only library code. Every entry shares esbuild's one module graph.
const pkg=JSON.parse(await fs.readFile(path.join(source,'package.json'),'utf8'));
const specs=[...Object.keys(pkg.dependencies),'react-dom/client','react/jsx-runtime','react/jsx-dev-runtime'];
const entryPoints={};
const entryDir=path.join(cache,'entries');await fs.mkdir(entryDir,{recursive:true});
for(const spec of specs){
 const mod=await import(pathToFileURL(require.resolve(spec)).href);
 const names=Object.keys(mod).filter(n=>n!=='default'&&n!=='module.exports'&&/^[$A-Z_a-z][$\w]*$/.test(n));
 const text=`import * as __tempoNamespace from ${JSON.stringify(spec)};\n${names.map(n=>`export const ${n}=__tempoNamespace.${n};`).join('\n')}\nexport default __tempoNamespace.default;\n`;
 const file=path.join(entryDir,spec.replaceAll('/','_')+'.mjs');await fs.writeFile(file,text);entryPoints[spec.replaceAll('/','_')]=file;
}
const out=path.join(tutorial,'tempo','prebuilt');await fs.mkdir(out,{recursive:true});
const result=await build({entryPoints,absWorkingDir:source,nodePaths:[path.join(source,'node_modules')],bundle:true,splitting:true,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'eof',metafile:true,outdir:out,define:{'process.env.NODE_ENV':'"development"'}});
const imports=Object.fromEntries(specs.map(s=>[s,s.replaceAll('/','_')+'.js']));
await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify({format:1,imports},null,2)+'\n');
async function inventory(dir){let files=0,bytes=0;for(const f of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,f.name);if(f.isDirectory()){let c=await inventory(p);files+=c.files;bytes+=c.bytes;}else {files++;bytes+=(await fs.stat(p)).size;}}return {files,bytes,MB:bytes/1e6};}
console.log(JSON.stringify({tools:await inventory(tools),libraries:await inventory(out)},null,2));

await build({entryPoints:[path.join(source,'.tempo-styles/host-styles.cjs')],bundle:true,platform:'node',format:'cjs',outfile:path.join(source,'.tempo/spike-styles.cjs')});
