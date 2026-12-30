import {useState,useEffect,useRef} from 'react'
import {ArrowLeft,Check,ChevronRight,X,SlidersHorizontal,Languages,RotateCcw,WifiOff,AlertTriangle,LoaderCircle} from 'lucide-react'
import {demos} from '../../data/prototypes'
import Journeys from './Journeys'
import {guided,sampleFor} from './guided'
import mobility from './mobility'
import commerce from './commerce'
import workspace from './workspace'
import services from './services'

const builders={bfare:mobility,rides:mobility,revivee:mobility,pacha:commerce,resumee:workspace,glowjoin:workspace,metrash:services,atlantis:services}
const initial={history:['home'],issue:'',error:'',menu:false}
export default function Experience({app,prototype,lang,onClose}){
 const [s,set]=useState(initial)
 const [ar,language]=useState(lang==='ar')
 const original=['bfare','glowjoin'].includes(app)
 const [gallery,show]=useState(original)
 const scroll=useRef(null)
 const [,name,color,description]=demos[app]
 const t=(en,arabic)=>ar?arabic:en
 const page=s.history.at(-1)
 const update=patch=>set(prev=>({...prev,error:'',...patch}))
 const go=(key,patch={},root=false)=>update({...patch,tour:null,menu:false,issue:'',history:root?[key]:[...s.history,key]})
 const home=()=>go('home',{},true)
 const back=()=>s.menu||s.issue?update({menu:false,issue:''}):update({tour:null,history:s.history.length>1?s.history.slice(0,-1):['home']})
 useEffect(()=>{
   if(scroll.current)scroll.current.scrollTop=0
 },[page,s.menu,s.issue])
 useEffect(()=>{
   if(gallery)return
   const close=e=>{if(e.key==='Escape')onClose()}
   document.addEventListener('keydown',close)
   return ()=>document.removeEventListener('keydown',close)
 },[gallery,onClose])
 useEffect(()=>{
   if(s.issue!=='loading')return
   const timer=setTimeout(()=>set(prev=>({...prev,issue:''})),1200)
   return ()=>clearTimeout(timer)
 },[s.issue])
 if(gallery)return <Journeys prototype={prototype} accent={color} onClose={original?onClose:()=>show(false)}/>
 const act=(text,action,secondary=false,disabled=false)=><button className={secondary?'dx-ghost':'dx-primary'} disabled={disabled} onClick={typeof action==='string'?()=>go(action):action}>{text}</button>
 const row=(Icon,text,detail,action)=><button className="dx-row" onClick={typeof action==='string'?()=>go(action):action}><Icon/><span>{text}<small>{detail}</small></span><ChevronRight/></button>
 const field=(key,label,placeholder='',type='text')=><label className="dx-field">{label}<input type={type} maxLength={130} placeholder={placeholder} value={s[key]??''} onChange={e=>update({[key]:e.target.value})}/></label>
 const choose=(key,options,defaultIndex=0)=><div className="dx-choices">{options.map((text,i)=><button key={i} aria-pressed={(s[key]??defaultIndex)===i} onClick={()=>update({[key]:i})}>{text}</button>)}</div>
 const hero=(Icon,tag,heading,sub)=><div className="dx-hero"><Icon/><small>{tag}</small><h2>{heading}</h2><span>{sub}</span></div>
 const done=(heading,detail,more)=> <div className="dx-done"><Check/><h2>{heading}</h2><p>{detail}</p>{more}{act(t('Home','الرئيسية'),home,true)}</div>
 const fail=error=>update({error})
 const {nav,views,examples}=builders[app]({app,s,t,page,update,go,home,act,row,field,choose,hero,done,fail})
 const journeys=guided[app]
 const walk=(journey,step)=>{
   const key=journeys[journey][2].split(' ')[step]
   set({...initial,...sampleFor(app,key,journey,step),history:[key],tour:{journey,step}})
 }
 const tour=s.tour
 const stages=tour?journeys[tour.journey][2].split(' '):[]
 const scenarios=<div className="dx-scenarios">
 <h3>{t('All journeys','جميع المسارات')}</h3>
 {prototype.screens.length>0&&act(t('Original journeys','المسارات الأصلية')+' · '+prototype.flows.length+' / '+prototype.screens.length+' '+t('frames','شاشة'),()=>show(true),true)}
 <p>{t('Guided previews use fresh sample data at each step.','تستخدم المعاينات بيانات تجريبية جديدة لكل خطوة.')}</p>
 <div>{journeys.map(([en,arabic,path],index)=><button key={en} onClick={()=>walk(index,0)}>{t(en,arabic)} · {path.split(' ').length}</button>)}</div>
 <h3>{t('Try a scenario','جرّب سيناريو')}</h3>
 <div>{examples.map(([label,key,patch])=><button key={label} onClick={()=>go(key,patch,true)}>{label}</button>)}
 {['loading','offline','error'].map((issue,i)=><button key={issue} onClick={()=>update({issue,menu:false})}>{[t('Loading','تحميل'),t('Offline','دون اتصال'),t('Service error','خطأ بالخدمة')][i]}</button>)}</div>

 <button onClick={()=>set(initial)}><RotateCcw/>{t('Reset demo','إعادة التجربة')}</button></div>
 const loading=s.issue==='loading'
 const offline=s.issue==='offline'
 const Issue=loading?LoaderCircle:offline?WifiOff:AlertTriangle
 return <div role="dialog" aria-label={name} aria-modal="true" data-lenis-prevent className={'dx dx-'+app} dir={ar?'rtl':'ltr'} lang={ar?'ar':'en'} style={{'--brand':color}}>
 <div className="dx-device">
 <header>{(page!=='home'||s.menu||s.issue)&&<button aria-label="Back" onClick={back}><ArrowLeft/></button>}<strong>{name}</strong>
 <button aria-label="Language" onClick={()=>language(!ar)}><Languages/></button>
 <button className="dx-open" onClick={()=>update({menu:!s.menu,issue:''})}><SlidersHorizontal/><span>{t('Journeys','المسارات')}</span></button>
 <button aria-label="Close" onClick={onClose}><X/></button></header>
 {tour&&!s.menu&&<div className="dx-tour">
 <button disabled={!tour.step} onClick={()=>walk(tour.journey,tour.step-1)}>{t('Prev','السابق')}</button>
 <span>{journeys[tour.journey][ar?1:0]} · {tour.step+1}/{stages.length}</span>
 <button onClick={()=>tour.step+1===stages.length?set(initial):walk(tour.journey,tour.step+1)}>{tour.step+1===stages.length?t('Finish','إنهاء'):t('Next','التالي')}</button>
 <button aria-label="Exit walkthrough" onClick={()=>update({tour:null})}><X/></button>
 </div>}
 <div className="dx-scroll" ref={scroll} key={page}>
 {s.menu?scenarios:s.issue?<div className="dx-done"><Issue/><h2>{loading?t('Loading…','جار التحميل'):offline?t('You’re offline','انقطع الاتصال'):t('Service unavailable','الخدمة غير متاحة')}</h2>{!loading&&act(t('Try again','إعادة المحاولة'),back)}</div>:views[page]}
 {s.error&&<div role="alert">{s.error}</div>}
 </div>
 <nav>{nav.map(([key,Icon,text])=><button key={key} aria-current={key===page?'page':undefined} onClick={()=>go(key,{},true)}><Icon/>{text}</button>)}</nav>
 </div>
 <aside><small>{t('INTERACTIVE CONCEPT','نموذج تفاعلي')}</small><h1>{name}</h1><p>{t(description+' All actions are simulated. Use sample data only.','كل الإجراءات تجريبية. استخدم بيانات وهمية فقط.')}</p>{scenarios}</aside>
 </div>
}
