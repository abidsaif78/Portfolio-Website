import {lazy,Suspense,useEffect,useState} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {demos,loadPrototype} from '../../data/prototypes'
import {useLanguage} from '../../hooks/useLanguage'
import './demo.css'

const Kulud=lazy(()=>import('../Kulud'))
const Experience=lazy(()=>import('./Experience'))

export default function Launcher({app,prototype,onClose}){
 const {lang}=useLanguage()
 const [library,setLibrary]=useState(prototype)
 const exit=onClose||(()=>location.assign('?apps'))
 useEffect(()=>{
   if(!app||prototype)return
   let live=true
   loadPrototype(demos[app][0]).then(data=>{if(live)setLibrary(data)})
   return ()=>{live=false}
 },[app,prototype])
 if(!app)return <main className="dx dx-hub" dir="ltr"><div>
   <a href={import.meta.env.BASE_URL}>← Portfolio</a>
   <h1>Interactive apps</h1><p>Choose a project to try its workflows with sample data.</p>
   <section>{Object.entries(demos).map(([key,[,name,color,desc]])=>
    <a key={key} href={'?'+key} style={{'--brand':color}}><ArrowUpRight/><strong>{name}</strong><span>{desc}</span></a>)}</section>
 </div></main>
 const Component=app==='kulud'?Kulud:Experience
 const pending=<div className="proto-backdrop">{demos[app][1]}…</div>
 return library?<Suspense fallback={pending}><Component app={app} lang={lang} prototype={library} onClose={exit}/></Suspense>:pending
}
