function startChapter(target){
 const queue=[[game.start]], seen=new Set()
 for(const h of queue){
  let k=h.at(-1)
  if(k===target){picks43=[];path=h;read();return}
  if(seen.has(k))continue
  seen.add(k)
  for(const o of options(k,h))queue.push([...h,o.next])
 }
 msg('没有找到此章节')
}

game=story.game
people=story.people
attrs=story.attributes
nodes=Object.fromEntries(story.chapters.flat().map(n=>[n.id,n]))
home()
