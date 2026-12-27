import {useEffect,useState} from 'react'
import {ArrowLeft,Play} from 'lucide-react'
import PrototypePlayer from '../PrototypePlayer'
import {useLanguage} from '../../hooks/useLanguage'
import './journeys.css'

export default function Journeys({prototype,accent,onClose}){
 const {lang}=useLanguage()
 const ar=lang==='ar'
 const [active,select]=useState(null)
 const [query,search]=useState('')
 const [flowId,filter]=useState('')
 useEffect(()=>{
  if(active)return
  const close=e=>{if(e.key==='Escape')onClose()}
  document.addEventListener('keydown',close)
  return ()=>document.removeEventListener('keydown',close)
 },[active,onClose])
 if(active)return <PrototypePlayer prototype={prototype} accent={accent} startAt={active} onClose={()=>select(null)}/>
 const byId=new Map(prototype.screens.map(s=>[s.id,s]))
 const term=query.toLowerCase().trim()
 const matches=text=>text.toLowerCase().includes(term)
 const flows=prototype.flows.filter(f=>!flowId||f.id===flowId).map(f=>{
  const screens=f.screens.map(id=>byId.get(id)).filter(s=>matches([f.name,f.group,s.name,...(s.variants||[]).map(v=>v.label)].join(' ')))
  return {...f,screens}
 }).filter(f=>f.screens.length)
 return <div className="jd" data-lenis-prevent role="dialog" aria-label="All journeys" dir={ar?'rtl':'ltr'}>
 <header><button onClick={onClose}><ArrowLeft size={18}/> {ar?'التجربة التفاعلية':'Live demo'}</button>
 <h2>{prototype.title}</h2><span>{prototype.flows.length} {ar?'مسارات':'journeys'} · {prototype.screens.length} {ar?'شاشة':'frames'}</span>
 <input type="search" autoFocus aria-label="Search journeys" placeholder={ar?'بحث في الشاشات والحالات':'Search journeys, screens and states'} value={query} onChange={e=>search(e.target.value)}/>
 <select value={flowId} aria-label="Journey" onChange={e=>filter(e.target.value)}><option value="">{ar?'جميع المسارات':'All journeys'}</option>
 {prototype.flows.map(f=><option key={f.id} value={f.id}>{[f.group,f.name].filter(Boolean).join(' / ')}</option>)}</select></header>
 <main>{!flows.length&&<p>{ar?'لا نتائج':'No matching screens'}</p>}
 {flows.map(f=><section key={f.id}>
 <h3>{[f.group,f.name].filter(Boolean).join(' / ')} <button onClick={()=>select({flow:f.id,id:f.start,play:true})}><Play size={14}/>{ar?'ابدأ':'Start'}</button></h3>
 <div>{f.screens.map((screen,i)=><article key={screen.id+i}>
 <button onClick={()=>select({flow:f.id,id:screen.id})}><img loading="lazy" src={import.meta.env.BASE_URL+screen.src} alt=""/><strong>{screen.name}</strong></button>
 {screen.variants?.map((v,idx)=><button key={v.src} className="jd-state" onClick={()=>select({flow:f.id,id:screen.id,idx})}>{v.label}</button>)}
 </article>)}</div></section>)}</main></div>
}
