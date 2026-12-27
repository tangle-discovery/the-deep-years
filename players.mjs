// Runs the game's five scripted players without a browser or a picture.
// node players.mjs [page.html] [dives]
import { readFileSync } from 'node:fs';
const page=process.argv[2]||'index.html', dives=+(process.argv[3]||100);
const html=readFileSync(new URL(page,import.meta.url),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];
const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:any,apply:()=>any,construct:()=>any,set:()=>true});
const el=()=>new Proxy({style:{},width:1280,height:800,clientWidth:1280,clientHeight:800},{get:(t,k)=>k in t?t[k]:any,set:(t,k,v)=>{t[k]=v;return true}});
const g=globalThis;
Object.assign(g,{window:g,parent:{postMessage(){}},innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{hash:'',search:''},
  document:{getElementById:el,createElement:el,querySelector:el,addEventListener(){},body:el(),head:el(),documentElement:el()},
  addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame(){},setInterval(){},setTimeout(){}});
const log=console.log;console.log=()=>{};
(0,eval)(js);
const out=g.runTest(['idle','timid','watcher','greedy','random'],dives);
console.log=log;console.table(out);
