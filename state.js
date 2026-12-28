const rough=false,savePrefix='storyflowR06_'

let picks43=[];
let game, people, attrs, nodes, path=[], timer;
const last=()=>path.at(-1);
function profile(history){
  const v={job:attrs.job,info:attrs.info};
  for(const r of attrs.relations) v[r.person]=r.initial;
  for(const id of history){
    for(const [k,value] of Object.entries(nodes[id].effects||{})){
      v[k]=typeof value==='number'?Math.max(0,Math.min(100,v[k]+value)):value;
    }
  }
  return v;
}
function options(id,h){
  return nodes[id].choices.filter(o=>!o.requires||h.includes(o.requires));
}
// 保留合法前缀。若删改节点使存档失效，提示玩家回到最近仍可访问的场景。
const mem={}, warned=new Set();
function gallery(){
  const ids=new Set(mem.ends||[]);
  try{
    const old=JSON.parse(localStorage.getItem(savePrefix+'ends'));
    if(Array.isArray(old))old.forEach(id=>ids.add(id));
  }catch{}
  for(const n of Object.values(nodes))if(n.ending||n.milestone){
    try{if(localStorage.getItem(savePrefix+'end_'+n.id))ids.add(n.id)}catch{}
  }
  for(let i=0;i<=3;i++){
    const hist=get(i);if(hist?.includes('letter'))ids.add('letter');const id=hist?.at(-1);
    if((nodes[id]?.ending||nodes[id]?.milestone))ids.add(id);
  }
  mem.ends=[...ids].filter(id=>(nodes[id]?.ending||nodes[id]?.milestone));
  return mem.ends;
}
function get(k){
  if(k==='ends')return gallery();
  let a=mem[k];
  if(!a) try{a=JSON.parse(localStorage.getItem(savePrefix+k))}catch{}
  if(!Array.isArray(a))return;

  if(String(k).startsWith("cursor"))return a;
  a=a.filter(id=>!['start','past','lunch','meal'].includes(id));
  const h=[];
  for(const id of a){
    if(!nodes[id]||(!h.length?id!==game.start:!options(h.at(-1),h).some(o=>o.next===id)))break;
    h.push(id);
  }
  if(h.length<a.length&&!warned.has(k)){
    warned.add(k);msg('剧情已更新，旧进度将回到最近可用场景');
  }
  return h.length?h:[game.start];
}
function put(k,v){
  mem[k]=v;
  try{localStorage.setItem(savePrefix+k,JSON.stringify(v));return true}catch{return false}
}
function begin(){picks43=[];path=[];go(game.start)}
function go(k){path=[...path,k];read()}
function back(){if(path.length>1){path=path.slice(0,-1);read()}}
