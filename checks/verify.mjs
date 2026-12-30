// Run with Node.js from any directory. No dependencies or network requests.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'

const bytes=file=>readFileSync(new URL(file,import.meta.url))
const read=file=>JSON.parse(bytes(file))
const rows=read('frames.json')
const window={}
for(const script of ['observations','copy','timeline']){
 runInNewContext(bytes('../'+script+'.js').toString('utf8'),{window})
}
const files=read('digests.json')
assert.equal(Object.keys(files).length,25)
for(const [filename,hash] of Object.entries(files)){
 assert.match(filename,/^(?:(?:media|type)\/)?[\w-]+\.[a-z0-9]+$/i)
 assert.equal(createHash('sha256').update(bytes('../'+filename)).digest('hex'),hash,filename)
}
const {at,plate,parse,hash,puzzles}=window.REEL_TIME
assert.equal(rows.length,301)
const angles=[-1,0,1,2,3]
for(const [i,row] of rows.entries()){
 const [n,open,blue,photos,points,turns,down,stitches,score,...hotel]=row
 assert.equal(n,i)
 for(const id of angles){
  const bookmark=parse(hash(id,n))
  assert.equal(bookmark.focus,id)
  assert.equal(bookmark.n,n)
 }
 assert(plate(n)%30===0&&Math.abs(plate(n)-n)<=15)
 assert.deepEqual([...at(0,n)].slice(1),[open])
 assert.deepEqual([...at(1,n)].slice(1),[photos,points,turns])
 assert.deepEqual([...at(2,n)].slice(1),[stitches,score])
 assert.deepEqual([...at(3,n)].slice(1),rows[n-n%30].slice(9))
 assert.equal(hotel.length,n%30===0?6:0)
 if(hotel.length)assert.equal(new Set(hotel).size,6)
}
for(const bad of ['#honey/-1','#all/301','#/10','#nope/1','#tuck/30?x=yes'])assert.equal(parse(bad),null)
const stills=rows.filter(([n])=>n%30===0)
const blueMoment=rows.findIndex(row=>row[2]===1)
assert.equal(blueMoment,157)
assert.equal(rows[157][1]-rows[156][1],2)
const first=stills.findIndex(row=>row[2]===1)
const stretch=stills.findIndex(row=>row[3]>0&&!row[6])
const difference=rows[300][7]-rows[150][7]
const right=rows[30].slice(9).filter((_,i)=>i%2===1)
const middle=rows[300].slice(11,13)
const thief=right.filter(name=>middle.includes(name))
assert.equal(thief.length,1)
assert.deepEqual([first,stretch,difference,thief[0]],[6,3,9,'Lulu'])
const choices=[[5,6,9],[2,3,4],[8,17,9],['Lulu','Pip','Bea']]
for(const [i,p]of puzzles.entries()){
 assert.equal(choices[i][p.correct],[first,stretch,difference,thief[0]][i])
 for(const t of p.proof)assert(p.marks.includes(t))
 for(const lang of ['en','uk']){
  const g=window.REEL_TEXT[lang].games[i]
  assert.equal(new Set(g.replies).size,3)
  assert.equal(new Set(g.options).size,3)
  assert.equal(parseInt(g.options[p.correct])||g.options[p.correct],i===1&&lang==='uk'?'Третьому':choices[i][p.correct])
 }
}
const alt=Object.values(read('alternatives.json'))
let cases=0,near=0,noSignal=0
for(const g of alt){
 cases+=g.cases
 noSignal+=g.allWrongGetNear
 assert.equal(g.cases*5,g.wrong)
 assert.equal(g.conflicts.reduce((sum,x)=>sum+x),g.wrong)
 near+=g.conflicts[1]+g.conflicts[2]
}
assert.deepEqual([cases,near,noSignal],[2000,8805,805])
console.log('Verified 25 assets, 301 observations per game, 1,505 bookmarks, four answers in both languages and the alibi aggregates.')

