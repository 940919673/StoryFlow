const $=id=>document.getElementById(id),d=$('d'),app=$('app');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const brand='<span class="mark">✧</span>';
let sample=false;
function preview(){picks43=[];sample=true;path=['hall','q1','code','passCode','meet','q3','leave','scan','notice'];read()}
function home(){
  sample=false;
  d.close();document.body.className='';
  const a=get(0),b=game.breakAfter;
  app.innerHTML=`<header>${brand}<nav>${btn('属性','stats()')+btn('人物','cast()')+btn('存档/读档','slots()')}</nav></header>
  <main><small><i class="line"></i>${esc(game.unit)}</small>
  <h1>${esc(game.title.slice(0,b))}<br><span>${esc(game.title.slice(b))}</span></h1>
  <div class="menu">${btn(a?'继续故事':'开始故事',a?'loadSlot(0)':'begin()','box primary')}
  ${a?btn('重新开始','restart()','box'):''}
  <div class="row">${btn('章节目录','chapters()')+'<span class="gold">✧</span>'+btn('结局图鉴','ends()')}</div>
  </div></main><footer><span>都市言情　/　互动小说</span><span>${esc(game.unit)}</span></footer>`;
  scrollTo(0,0);
}
let line=0, reply=null;
function beat(n){
 const row=lines(n)[line]
 return n.beats?.find(b=>{
  if(b.anchor===row)return true
  if(!['p7b','p7fear','p10r','p10m'].includes(n.id))return false
  const m=b.anchor.match(/^(傅闻昭|周令宜|裴知珩)([^：|]+)：(.+)$/)
  return m&&!m[2].startsWith('想到')&&row===m[1]+'|'+m[3]&&lines(n)[line-1]===m[1]+m[2]+'。'
 })
}
function pick(i){
 const b=beat(nodes[last()])
 if(!b?.options[i])return
 if(b.cue)return !showingGain&&line===gainLine(nodes[last()])&&change(nodes[last()])?read(line,null,true):read(line+1)
 read(line,[i,1])
}
// Cursor field 5 records earned choices by scene, position and anchor, never in the story graph.
function earned43(history,index,rows){
 const sums={fu:0,gu:0,pei:0}
 for(const x of rows||[]){
  if(history[x.depth]!==x.id||x.depth===history.length-1&&x.line>index)continue
  const b=nodes[x.id]?.beats?.find(v=>v.anchor===x.anchor)
  for(const [k,v] of Object.entries(b?.points?.[x.choice]||{}))sums[k]+=v
 }
 return sums
}
function cursor43(){return [last(),line,reply,showingGain,picks43]}

function lines(n){
 const key=Object.keys(n.intro||{}).find(id=>path.includes(id));
 const pre=n.intro?.[key]||n.intro?.default;
 // Preserve source paragraphs in exports. Separate attributed speech only in the player.
 const rows=['p7b','p7fear','p10r','p10m'].includes(n.id)?n.text.flatMap(row=>{
   const m=row.match(/^(傅闻昭|周令宜|裴知珩)([^：|]+)：(.+)$/);
   if(!m||m[2].startsWith('想到'))return [row];
   return [m[1]+m[2]+'。',m[1]+'|'+m[3]];
 }):n.text;
 return pre?[pre,...rows]:rows
}
let showingGain=false;
function gainLine(n){
 const nudge={p3b:3,p3c:3,p4e:18,p4f:24,p5i:32,p5k:47,p6:7,p6f:44,p7f:9,p8:27,p8sun:11,p9d:22,p10z0:54,p10z:2,p10friend:73};
 return Math.min(nudge[n.id]??(n.text.length<=8?n.text.length-1:1),lines(n).length-2)
}
function change(n){
 if(sample)return '';
 const old=profile(path.slice(0,-1)),now=profile(path);
 return ['fu','pei','gu'].filter(k=>now[k]!==old[k]).map(k=>({fu:'傅闻昭好感',pei:'裴知珩好感',gu:'顾予棠亲近'})[k]+(now[k]>old[k]?' +':' ')+(now[k]-old[k])).join('　')
}
function advance(){
 const n=nodes[last()];
 if(reply){
   const [i,j]=reply;
   const b=beat(n)
   if(b.options[i][j+1]||!sample&&j+1===b.options[i].length&&Object.keys(b.points?.[i]||{}).length)return read(line,[i,j+1]);
 }else if(!showingGain&&beat(n))return;

 if(!showingGain&&line===gainLine(n)&&change(n))return read(line,null,true);
 if(line<lines(n).length-1)return read(line+1);
 const allowed=options(last(),path);if(allowed.length===1&&!(sample&&last()==='after'))go(allowed[0].next)
}
function previous(){
 if(showingGain)return read(line);
 if(line>0&&line-1===gainLine(nodes[last()])&&change(nodes[last()])&&!reply)return read(line-1,null,true);
 if(reply)return read(line,reply[1]>1?[reply[0],reply[1]-1]:null);
 if(line)return read(line-1);
 if(path.length>(sample?9:1)){path.pop();read(Infinity)}
}
function read(pos=0,answer=null,gain=false,showChoices=false){
 d.close();document.body.className='read';
 const k=last(),n=nodes[k],p=lines(n);
 line=Math.min(pos,p.length-1);
 const delta=change(n);
 showingGain=Boolean(gain&&delta&&line===gainLine(n));
 const moment=!showingGain&&beat(n);
 reply=moment&&Array.isArray(answer)&&Number.isInteger(answer[0])&&Number.isInteger(answer[1])&&answer[1]>0&&moment.options[answer[0]]?.[answer[1]]?answer:null;
 const pointScreen=answer&&moment?.points?.[answer[0]]&&answer[1]===moment.options[answer[0]].length&&Object.keys(moment.points[answer[0]]).length
 if(pointScreen)reply=answer
 const depth=path.length-1
 picks43=picks43.filter(x=>path[x.depth]===x.id&&(x.depth<depth||x.line<line||showingGain&&x.line===line))
 let bonus=''
 if(pointScreen&&!sample){
  const [key,value]=Object.entries(moment.points[answer[0]])[0]
  const before=profile(line<=gainLine(n)?path.slice(0,-1):path)[key]+earned43(path,line,picks43)[key]
  const inc=Math.max(0,Math.min(value,100-before))
  bonus=({fu:'傅闻昭好感',pei:'裴知珩好感',gu:'顾予棠亲近'})[key]+(inc?' +'+inc:' 已满')
  picks43.push({id:k,line,depth,choice:answer[0],anchor:moment.anchor})
 }
 const row=reply&&!pointScreen?moment.options[reply[0]][reply[1]]:p[line];
 const ok=!sample&&put(0,[...path])&&put('cursor0',cursor43());
 const end=line===p.length-1,done=sample&&(k==='after'||n.ending);
 let recorded=false;
 if(!sample)discover37(line===0||!mem.cast37?path:[k])
 const collectible=endings37.some(([keys])=>keys.includes(k))
 if(collectible&&!sample){
    recorded=put('end_'+k,[k]);
    mem.ends=[...new Set([...(mem.ends||[]),k])];
 }
 const [who,body]=row.includes('|')?row.split('|'):['旁白',row];
 const art=n.art?.[line]||({'周令宜':'zhou','顾予棠':'gu','傅闻昭':'fu','裴知珩':'pei'})[who]||'room';

 const choose=(moment&&!reply)||end&&(done||options(k,path).length!==1);
 let actions='';
 if(moment&&!reply)actions=moment.options.map(([label],i)=>btn(esc(label),'pick('+i+')')).join('');
 else if(choose){
  actions=done?btn('重新试读','preview()')+btn('结束试读','home()'):
   k==='p10z'?btn('本期主线结束 · 返回首页','home()')+btn('章节回溯','sceneHistory()'):
   n.ending?btn(k.startsWith('p')?'重选分支':k==='letter'?'重新体验':'重答本题',k==='letter'?'restart()':'retry()')+btn('查看结局图鉴','ends()'):
   options(k,path).map(o=>btn(esc(o.label),"go('"+o.next+"')")).join('');
 }
 const panel=showingGain||bonus?'<span class="actor">旁白</span><span class="gain" role="status">'+esc(bonus||delta)+'</span>':'<span class="actor">'+esc(who)+'</span><span class="speech">'+esc(body)+'</span>';
 const selecting=showChoices&&!!actions
 const next=actions?'read(line,reply,showingGain,true)':'advance()'
 app.innerHTML=`${stage38(selecting||bonus?'room':art,k,p,line,path,selecting?actions:'')}
 <header>${btn('〈 首页','home()')}<nav>${sample?'试读 · 不写入存档':btn('属性','stats()')+btn('人物','cast()')+btn('回溯','sceneHistory()')+btn('存档/读档','slots()')}</nav></header>
 <div class="caption">${esc(n.chapter)}　／　${esc(n.title)}</div>
 <section class="vn">
 ${selecting?(moment?.cue||moment?.action||done||n.ending?'':'<div class="talk question45">'+panel+'</div>'):btn(panel+'<span class="tip">点击继续 · 长按快进　◆</span>',next,'talk')}
 <footer>${selecting?btn('‹ 返回对话','read(line,reply,showingGain)'):line||path.length>(sample?9:1)?btn('‹ 上一句','previous()'):'<span></span>'}
 <span>${sample?'试读':collectible?(recorded?'已收录至结局图鉴':'仅本次会话收录'):ok?'已自动保存':'仅本次会话保存'}　·　${line+1} / ${p.length}</span></footer></section>`;
 scrollTo(0,0)
}
function stats(){
  const hist=get(0)||[],v=profile(hist),h=people.hero,c=get('cursor0');
  if(hist.length&&c?.[0]===hist.at(-1)&&!c[3]&&c[1]<=gainLine(nodes[c[0]])){
    const before=profile(hist.slice(0,-1));for(const k of ['gu','fu','pei'])v[k]=before[k]
  }
  const bars=attrs.relations.map(r=>{
    const x=Math.min(100,v[r.person]+earned43(hist,c?.[1]??0,c?.[4])[r.person]);
    return `<div class="row"><b>${esc(people[r.person].name)}</b><small>${esc(r.label)}　${x} / 100</small></div><div class="track"><i style="width:${x}%"></i></div>`;
  });
  pop('个人属性',`<h3>${esc(h.name)}</h3><p>${esc(get(0)?.includes('p2')?'双非本科 · 专业硕士已毕业':h.education)}　·　${esc(v.job)}<br>性格　${esc(h.traits)}<br>线索　${esc(v.info)}</p><hr><p class="gold">人物关系</p>${bars.join('')}<small>属性跟随剧情存档，回溯时同步恢复。</small>`);
}
const roster37=[
 ['hero','周令宜','你','普通家庭出身的应届硕士。喜欢漂亮衣服，也很会算一笔钱花得值不值。','zhou'],
 ['gu','顾予棠','高中好友','周令宜的高中同班同学，保研到 C9 高校。做事周全，对自己要求很高。','gu'],
 ['fu','傅闻昭','恒序科技 · 总裁','恒序科技联合创始人。习惯自己拿主意，公司里很少有人敢打断他。','fu'],
 ['zhang','张建斌','平台业务支持部','恒序科技高级经理，周令宜所在部门的领导。'],
 ['han','韩叙东','总裁秘书','跟随傅闻昭多年的秘书，掌管他的日程和会面安排。'],
 ['host','情感主播','直播间','周令宜常听的主播，专接听众的情感连麦。'],
 ['pei','裴知珩','恒序科技 · 董事长','与傅闻昭共同创办恒序科技。常戴一副细金属框眼镜，待人温和，话却不多。','pei'],
 ['shen','沈嘉和','钢琴独奏家','钢琴独奏家，笑起来左边有一枚梨涡。'],
 ['ye','叶平枝','大学同学','周令宜的大学同学，也在经历初入职场的考验。']
]
function discover37(history){
 const known=new Set(['hero',...(mem.cast37||[])])
 try{for(const id of JSON.parse(localStorage.getItem(savePrefix+'cast37')||'[]'))known.add(id)}catch{}
 const gates={meet:'gu',final:'fu',p2:'gu',p3d:'fu',p5k:'host',p7b:'pei',p8a:'shen',p9d:'ye'}
 for(const key of history){
  if(gates[key])known.add(gates[key])
  for(const [id,name] of roster37)if(['han','zhang'].includes(id)&&nodes[key]?.text.some(t=>t.includes(name)))known.add(id)
 }
 if(!sample&&known.size!==mem.cast37?.length)put('cast37',[...known])
 return known
}
function cast(){
 const known=discover37([0,1,2,3].flatMap(i=>get(i)||[]))
 pop('人物档案',roster37.filter(([id])=>known.has(id)).map(([id,name,role,bio,img])=>
 '<article class="profile37">'+(img?'<img alt="" src="'+img+'.webp">':'<b>'+name[0]+'</b>')+'<div><h3>'+name+'</h3><small>'+role+'</small><p>'+bio+'</p></div></article>').join(''))
 d.scrollTop=0
}
function stage38(art,k,lines,index,history,actions=''){
 // Reserve wide shots for costume reveals. Follow the scene text across line edits.
 const reveal=!rough&&!actions&&(
   (index===0&&['p6c','p6d'].includes(k))||
   (k==='p8a'&&lines[index]?.includes('蓝裙子'))||
   (k==='p10s'&&lines[index]?.includes('剪掉价签'))||
   (k==='p10t'&&lines[index]?.includes('换了黑裙')))
 if(reveal)art='zhou'
 const choices=actions?'<div class="answers" role="group" aria-label="请选择">'+actions+'</div>':''
 const scene=backdrop(k,lines,index)
 const sprite=['zhou','fu','pei','gu'].includes(art)?costume37(art,k,history):null
 const actor=sprite?'<img class="sprite38 sprite38-'+art+'" alt="" draggable="false" src="'+sprite+'.webp">':''
 return '<div aria-hidden="true" class="scene '+scene+'"></div><div class="stage38'+(reveal?' reveal39':'')+'">'+actor+choices+'</div>'
}
function costume37(art,k,h){
 if(rough)return art
 if(art==='zhou'){
  if(['p6c','p6d','p6e','p6f'].includes(k))return h.includes('p6c')?'zred':'zwhite'
  if(/^p8(a|d|f|hall|e|night)$/.test(k))return 'zblue'
  if(k==='p6u')return 'zwhite'
  if(/^p10[stvkxruw]$/.test(k))return h.includes('p10s')?'zeve':'zblack'
 }
 if(art==='fu'){
  if(['p6f','p10m','p10z0','p10z'].includes(k)||/^p7/.test(k))return 'fwhite'
  if(['p6c','p6d','p6e'].includes(k))return 'fgala'
 }
 if(art==='pei'){
  if(/^p7[bcde]$/.test(k))return 'pivory'
  if(/^p8/.test(k))return 'pgray'
 }
 return art
}
function chapters(){
 const rows=game.catalog.map((title,i)=>btn(esc(title),'jumpChapter('+i+')','box'))
 pop('章节目录','<small>跳章将使用默认路线，并替换自动进度。手动存档保留。</small>'+rows.join(''))
 d.scrollTop=0
}
function jumpChapter(i){
 if(get(0)?.length&&!confirm('从本章开头按默认路线开始？当前自动进度将被替换，手动存档保留。'))return
 if(i===0)begin()
 else startChapter('p'+(i+1))
}
function sceneHistory(){
 const groups=new Map()
 for(const [i,key] of (get(0)||[]).entries()){
  const n=nodes[key]
  if(!n)continue
  if(!groups.has(n.chapter))groups.set(n.chapter,[])
  groups.get(n.chapter).push(btn(esc(n.title),'returnToScene('+i+')','box'))
 }
 const rows=Array.from(groups,([title,buttons])=>'<details class="history41"><summary>'+esc(title)+'</summary>'+buttons.join('')+'</details>')
 pop('场景回溯',btn('章节目录','chapters()','box')+'<p>'+(rows.length?'展开章节，可回到本次路线中走过的场景。':'暂无可回溯的场景。')+'</p>'+rows.join(''))
 d.scrollTop=0
}
function returnToScene(i){
 if(confirm('回到该场景开头？后续自动进度将被替换，手动存档保留。'))rewind(i)
}
const endings37=[
 [['limit','off','complaint','bus','sign'],'校招篇','面试落选','这一次，周令宜没能拿到恒序的录用通知。'],
 [['p10friend'],'友情篇','这次我带你去','七年里，两个人搬过三次家，最远时隔着两座城。这一次，顾予棠终于能带周令宜一起去宁州了。']
]
function ends(){
 const ids=get('ends')||[]
 const seen=endings37.map(([keys])=>keys.some(id=>ids.includes(id)))
 pop('结局图鉴','<small>已收集　'+seen.filter(Boolean).length+' / '+seen.length+'</small>'+
 endings37.map(([,tag,title,summary],i)=>'<article class="ending37"><small>0'+(i+1)+'　'+(seen[i]?tag:'尚未解锁')+'</small>'+(seen[i]?'<h3>'+title+'</h3><p>'+summary+'</p>':'')+'</article>').join('')+btn('返回首页','home()','box'))
 d.scrollTop=0
}
function btn(t,a,c=''){return '<button class="'+c+'" onclick="'+a+'">'+t+'</button>'}
function pop(t,h){d.innerHTML='<div class="row"><h2>'+t+'</h2>'+btn('关闭','d.close()')+'</div><hr>'+h;d.showModal()}
function msg(t){$('note').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('note').textContent='',2100)}
function restart(){pop('重新开始','<p>自动进度会被替换，手动存档保留。</p>'+btn('从面试开始','begin()','box'))}
function slots(){pop('存档/读档',[0,1,2,3].map(i=>{let a=get(i);return '<small>'+(i?'存档 0'+i:'自动进度')+'</small><div class="row">'+(a?btn(esc(nodes[a.at(-1)].title)+' · 读取','loadSlot('+i+')'):'暂无记录')+(i&&document.body.className?btn(a?'覆盖':'保存','save('+i+')','gold'):'')+'</div><hr>'}).join('')+'<small>进度仅保存在当前浏览器</small>')}
function save(i){if(get(i)&&!confirm('覆盖这个存档？'))return;let ok=put(i,[...path])&&put("cursor"+i,cursor43());d.close();msg(ok?'已保存至存档 0'+i:'浏览器限制存储，仅本次有效')}
function loadSlot(i){path=[...get(i)];const a=get("cursor"+i);picks43=Array.isArray(a?.[4])?a[4]:[];read(a?.[0]===last()&&Number.isInteger(a[1])&&a[1]>=0?a[1]:0,a?.[2],a?.[3])}
function rewind(i){picks43=get('cursor0')?.[4]||[];path=get(0).slice(0,i+1);read()}
function retry(){
  const i=path.findLastIndex(k=>k.startsWith('p')?options(k,path).length>1:nodes[k].question);
  if(i>=0)rewind(i);else back();
}
function backdrop(k,p,i){
 const reached=s=>{const j=p.findIndex(x=>x.includes(s));return j>=0&&i>=j}
 if(k==='p10s')return reached('到了宴会厅')?'banquet':'homeNight'
 if(k==='p10t')return i?'banquet':'homeNight'
 if(k==='p10r')return reached('跟着他进了电梯')?'suiteNight':'banquet'
 if(k==='p10friend')return reached('重新进恒序')?'officeDay':'homeNight'
 if(k==='p8a')return i?'concert':'homeNight'
 if(k==='p2h')return reached('开着视频')?'homeNight':'officeDay'
 if(k==='p9d')return reached('顾予棠把电脑')?'homeNight':'officeDay'
 if(/^(p10(m|z0|z)|p6f)$/.test(k))return k==='p6f'?'suiteNight':'suite'
 if(/^p8(d|f|hall|e)$/.test(k))return 'concert'
 if(/^p(8night|8sun|9rent|9call|9e|10c|10d|2hopt1)$/.test(k))return 'homeNight'
 if(/^p(10[vkxuw]|6[cde])$/.test(k))return 'banquet'
 if(/^(p2[bcde]?|p4.*|p5[ghik]|p7([bcde]|lift|anger)?|p8|p9(pen|[bc])?|p10|p10leave|meet|notice|wait|letter|hr)$/.test(k))return 'officeDay'
 return 'room'
}

if(typeof window!=='undefined'){
 let timer45,held45=false
 function stop45(){clearTimeout(timer45)}
 function tick45(){
  const b=document.querySelector('button.talk')
  if(!b||document.hidden||d.open||b.querySelector('.gain'))return
  held45=true
  b.click()
  if(!document.querySelector('.answers'))timer45=setTimeout(tick45,260)
 }
 document.addEventListener('pointerdown',e=>{
  stop45();held45=false
  if(e.pointerType==='mouse'&&e.button===0&&e.target.closest('button.talk'))timer45=setTimeout(tick45,450)
 })
 document.addEventListener('click',e=>{
  if(held45&&e.isTrusted&&e.detail){e.preventDefault();e.stopImmediatePropagation();held45=false}
 },true)
 for(const name of ['pointerup','pointercancel','blur','pagehide'])window.addEventListener(name,stop45,true)
 document.addEventListener('visibilitychange',stop45)
 document.addEventListener('pointerleave',stop45)
}
