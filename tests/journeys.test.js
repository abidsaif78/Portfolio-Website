import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {guided,sampleFor} from '../src/components/demos/guided.js'

const dir=new URL('../src/data/prototypes/',import.meta.url)
for(const file of readdirSync(dir).filter(name=>name.endsWith('.json'))){
 test(file+' has a journey for every frame and valid destinations',()=>{
  const {screens,flows}=JSON.parse(readFileSync(new URL(file,dir),'utf8'))
  const byId=new Map(screens.map(s=>[s.id,s]))
  const reachable=new Set()
  for(const flow of flows){
   assert.ok(byId.has(flow.start),flow.name)
   for(const id of flow.screens){
    const screen=byId.get(id)
    assert.ok(screen,id)
    reachable.add(screen.src)
    for(const v of screen.variants||[]){
     reachable.add(v.src)
     assert.ok(existsSync(new URL('../public/'+v.src,import.meta.url)),v.src)
    }
   }
  }
  for(const screen of screens){
   assert.ok(reachable.has(screen.src),screen.src)
   assert.ok(existsSync(new URL('../public/'+screen.src,import.meta.url)),screen.src)
   for(const h of [...screen.hot,screen.auto].filter(Boolean)){
    assert.ok(h.to==='back'||byId.has(h.to),screen.name+' → '+h.to)
   }
  }
 })
}

test('every guided preview step renders with sample data in both languages',async ()=>{
 const {createServer}=await import('vite')
 const {renderToStaticMarkup}=await import('react-dom/server')
 const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true},oxc:{jsx:{runtime:'automatic'}}})
 try{
  const modules={bfare:'mobility',rides:'mobility',revivee:'mobility',pacha:'commerce',glowjoin:'workspace',resumee:'workspace',metrash:'services',atlantis:'services'}
  for(const [app,journeys] of Object.entries(guided)){
   const {default:build}=await server.ssrLoadModule('/src/components/demos/'+modules[app]+'.jsx')
   for(const lang of [0,1]){
    const text=(...values)=>values[lang]
    const ui={app,t:text,hero:(_,a,b)=>a+b,act:a=>a,row:(_,a)=>a,field:(_,a)=>a,choose:(_,a)=>a.join(' '),done:a=>a}
    const visited=new Set()
    for(const [index,[,,path]] of journeys.entries()){
     for(const [step,key] of path.split(' ').entries()){
      const s=sampleFor(app,key,index,step)
      const {views}=build({...ui,s})
      assert.ok(renderToStaticMarkup(views[key]),app+' / '+key)
      visited.add(key)
     }
    }
    for(const key of Object.keys(build({...ui,s:{}}).views)){
     if(app==='rides'&&['parcel','handoff'].includes(key))continue
     assert.ok(visited.has(key),app+' missing '+key)
    }
   }
  }
 } finally {await server.close()}
})
