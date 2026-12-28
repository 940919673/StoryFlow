import assert from 'node:assert/strict'
import fs from 'node:fs'
const raw=fs.readFileSync(new URL('./story.js',import.meta.url),'utf8')
const {game,chapters}=JSON.parse(raw.trim().slice('const story = '.length,-1))
const list=chapters.flat(), nodes=new Map(list.map(n=>[n.id,n]))
assert.equal(nodes.size,list.length)
assert.equal(chapters.length,10)
const queue=[[game.start]],seen=new Set(),reached=new Set()
const required=[...new Set(list.flatMap(n=>n.choices.map(c=>c.requires)).filter(Boolean))]
for(const [i,chapter] of chapters.entries())for(const n of chapter){
 assert.equal(n.chapter,game.catalog[i])
 for(const b of n.beats||[])assert(n.text.includes(b.anchor),n.id)
 for(const c of n.choices){
  assert(nodes.has(c.next),n.id)
  if(c.requires)assert(nodes.has(c.requires),c.requires)
 }
}
for(const route of queue){
 const id=route.at(-1), key=JSON.stringify([id,required.filter(x=>route.includes(x))])
 if(seen.has(key))continue
 seen.add(key);reached.add(id)
 const n=nodes.get(id),allowed=n.choices.filter(c=>!c.requires||route.includes(c.requires))
 assert(n.ending||allowed.length,id)
 for(const c of allowed)queue.push([...route,c.next])
}
assert.equal(reached.size,nodes.size)
console.log('Reachable nodes',reached.size,'interactions',list.flatMap(n=>n.beats||[]).length)
