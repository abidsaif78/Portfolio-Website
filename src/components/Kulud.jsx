import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,Bell,Check,ChevronRight,Heart,Home,LayoutGrid,MapPin,MessageCircle,Minus,Package,Plus,Search,ShoppingBag,User,X,FilePlus2,Stethoscope,Baby,Sun,Pill,SlidersHorizontal,Truck,Store,RotateCcw,WifiOff,AlertCircle,Clock,ShieldCheck,Gift,Languages} from 'lucide-react'
import Journeys from './demos/Journeys'
import './Kulud.css'

const catalog=[
 ['Vitamin C','فيتامين سي','500 mg • 30',13.5,0,'#df7523','C',18],
 ['Daily sunscreen','واقي الشمس','SPF 50 • 50 ml',64,1,'#eda329','50+',80],
 ['Baby lotion','لوشن الأطفال','200 ml',38,2,'#559ab5','Baby'],
 ['Gentle cleanser','غسول لطيف','150 ml',56,1,'#298a85','Pure'],
 ['Digital thermometer','ميزان حرارة رقمي','1 pc',49,3,'#617ca0','°C'],
 ['Vitamin D','فيتامين د','30 pcs',32,0,'#9260a1','D'],
 ['Baby wash','غسول الأطفال','250 ml',28,2,'#6c85c4','Soft',35],
 ['First aid kit','حقيبة إسعافات','12 pcs',75,3,'#ae2744','+']
]
const sample={0:2,1:1}
const initial={
 path:['home'],cart:{},saved:[],alerts:[],id:0,query:'',category:-1,sort:false,
 pickup:false,branch:0,address:0,addresses:['West Bay · Doha','The Pearl · Doha'],slot:0,
 method:0,promo:'',discount:false,error:'',code:'',signed:false,rx:0,file:false,
 orders:[{id:1042,items:{2:1},status:3,total:48,place:'West Bay · Doha',pickup:false}],
 order:0,messages:[],unread:true,fault:'',reason:0,note:'',menu:false
}
const tours=[
 ['Shop and checkout','التسوق والدفع','home browse product saved cart delivery address pay review success track'],
 ['Collect in store','الاستلام من الفرع','cart delivery branches review success track'],
 ['Payment retry','إعادة الدفع','pay review declined pay success'],
 ['Cancel an order','إلغاء الطلب','orders track cancel track'],
 ['Return and refund','الإرجاع والاسترداد','orders track return track track'],
 ['Prescription review','مراجعة الوصفة','rx rx rx rx branches chat'],
 ['Account and support','الحساب والدعم','account login account notifications chat']
]
function Pack({id}){
 const p=catalog[id]
 return <span aria-hidden="true" className={'ku-pack ku-p'+id} style={{'--paint':p[5]}}><i/><strong>{p[6]}</strong><small>KULUD</small></span>
}
export default function Kulud({prototype,onClose,lang}){
 const [s,set]=useState(initial)
 const [ar,language]=useState(lang==='ar')
 const [gallery,show]=useState(false)
 const ref=useRef(null)
 const t=(en,arabic)=>ar?arabic:en
 const page=s.path.at(-1)
 const update=patch=>set(prev=>({...prev,error:'',...patch}))
 const go=(next,patch={},reset=false)=>update({tour:null,path:reset?[next]:[...s.path,next],menu:false,fault:"",...patch})
 const back=()=>update({tour:null,path:s.path.length>1?s.path.slice(0,-1):['home'],menu:false,fault:''})
 useEffect(()=>{
   if(ref.current)ref.current.scrollTop=0
 },[page,s.menu,s.fault])
 useEffect(()=>{
   if(gallery)return
   const onKey=e=>{if(e.key==='Escape')onClose()}
   document.addEventListener('keydown',onKey)
   return ()=>document.removeEventListener('keydown',onKey)
 },[gallery,onClose])
 useEffect(()=>{
   if(s.fault!=='loading')return
   const timer=setTimeout(()=>set(prev=>({...prev,fault:''})),1200)
   return ()=>clearTimeout(timer)
 },[s.fault])
 if(gallery)return <Journeys prototype={prototype} accent="#8e1f2e" onClose={()=>show(false)}/>
 const categories=[t('Vitamins','فيتامينات'),t('Skin care','البشرة'),t('Baby care','الأطفال'),t('Health','الصحة')]
 const tabs=[['home',Home,t('Home','الرئيسية')],['browse',LayoutGrid,t('Shop','المتجر')],['rx',FilePlus2,t('Prescription','الوصفة')],['cart',ShoppingBag,t('Cart','السلة')],['account',User,t('Account','حسابي')]]
 const branches=['West Bay','Al Sadd','Lusail']
 const slots=s.pickup?[t('In 30 minutes','خلال ٣٠ دقيقة'),t('Tomorrow morning','غداً صباحاً')]:[t('Within 1 hour','خلال ساعة'),t('Tomorrow, 9–11 am','غداً ٩–١١ صباحاً')]
 const methods=['Apple Pay','Google Pay',t('Demo Visa •• 4242','بطاقة تجريبية •• 4242'),t('Pay on receipt','الدفع عند الاستلام')]
 const q=n=>t('QAR ','ر.ق ')+n.toFixed(2)
 const name=id=>catalog[id][ar?1:0]
 const count=Object.values(s.cart).reduce((a,b)=>a+b,0)
 const sub=Object.keys(s.cart).reduce((a,i)=>a+catalog[i][3]*s.cart[i],0)
 const fee=s.pickup||sub>=99?0:10
 const discount=s.discount?Math.round(sub*10)/100:0
 const total=sub+fee-discount
 const place=s.pickup?branches[s.branch]:s.addresses[s.address]
 const order=s.orders[s.order]
 const labelsFor=order=>[t('Confirmed','تم التأكيد'),t('Preparing','قيد التجهيز'),order.pickup?t('Ready to collect','جاهز للاستلام'):t('Out for delivery','قيد التوصيل'),order.pickup?t('Collected','تم الاستلام'):t('Delivered','تم التوصيل'),t('Cancelled','ملغي'),t('Return requested','طلب إرجاع'),t('Refund issued','تم رد المبلغ')]
 const statuses=labelsFor(order)
 const toggle=(key,id)=>update({[key]:s[key].includes(id)?s[key].filter(i=>i!==id):[...s[key],id]})
 const qty=(id,n)=>{
   const cart={...s.cart}
   if(n>0)cart[id]=Math.min(9,n)
   else delete cart[id]
   update({cart,...(!Object.keys(cart).length?{discount:false,promo:''}:{})})
 }
 const changeOrder=status=>go('track',{orders:s.orders.map((o,i)=>i===s.order?{...o,status}:o)},true)
 const submit=()=>{
   if(!count)return go('cart',{},true)
   const next={id:s.orders[0].id+1,items:s.cart,status:0,total,place,pickup:s.pickup,slot:s.slot,method:s.method}
   go('success',{orders:[next,...s.orders],order:0,cart:{},promo:'',discount:false,unread:true},true)
 }
 const btn=(label,action,secondary=false,disabled=false)=><button className={secondary?'ku-light':'ku-main'} disabled={disabled} onClick={action}>{label}</button>
 const row=(Icon,text,action,subtext)=><button className="ku-row" onClick={action}><Icon/><span>{text}{subtext&&<small>{subtext}</small>}</span><ChevronRight/></button>
 const choose=(options,key)=>options.map((text,i)=><button key={text+i} className={'ku-choice '+(s[key]===i?'chosen':'')} onClick={()=>update({[key]:i})}>{text}{s[key]===i&&<Check/>}</button>)
 const title=text=><h2>{text}</h2>
 const state=(Icon,heading,text,children)=><div className="ku-state"><Icon/>{title(heading)}<p>{text}</p>{children}</div>
 const field=(key,placeholder)=><input aria-label={placeholder} placeholder={placeholder} value={s[key]} maxLength={80} onChange={e=>update({[key]:e.target.value})}/>
 const search=<label className="ku-search"><Search/><input autoFocus={page==='browse'&&s.category===-1&&!s.query} placeholder={t('Search products','ابحث عن منتج')} aria-label={t('Search','بحث')} value={page==='browse'?s.query:''} onFocus={()=>{if(page!=='browse')go('browse',{query:'',category:-1})}} onChange={e=>update({query:e.target.value})}/>{s.query&&page==='browse'&&<button aria-label="Clear" onClick={()=>update({query:''})}><X/></button>}</label>
 const product=id=>go('product',{id})
 const heart=id=><button className="ku-heart" aria-label={t('Save product','حفظ المنتج')} aria-pressed={s.saved.includes(id)} onClick={()=>toggle('saved',id)}><Heart fill={s.saved.includes(id)?'currentColor':'none'}/></button>
 const add=id=>id===7?btn(s.alerts.includes(id)?t('Cancel alert','إلغاء التنبيه'):t('Notify me','أبلغني'),()=>toggle('alerts',id),true):s.cart[id]?<div className="ku-qty"><button aria-label="Decrease" onClick={()=>qty(id,s.cart[id]-1)}><Minus/></button>{s.cart[id]}<button disabled={s.cart[id]>=9} aria-label="Increase" onClick={()=>qty(id,s.cart[id]+1)}><Plus/></button></div>:btn(t('Add to cart','أضف للسلة'),()=>qty(id,1))
 const grid=list=>list.length?<div className="ku-grid">{list.map(id=><article key={id}>
   {heart(id)}<button className="ku-item" onClick={()=>product(id)}><span className="ku-art"><Pack id={id}/></span><b>{name(id)}</b><small>{catalog[id][2]}</small><strong>{id===7?t('Sold out','نفد المخزون'):q(catalog[id][3])}</strong> {catalog[id][7]&&<del>{catalog[id][7]}</del>}</button>{add(id)}
 </article>)}</div>:state(Search,t('No matches','لا توجد نتائج'),t('Try another search.','جرّب بحثاً آخر.'),btn(t('Clear filters','مسح الفلاتر'),()=>update({query:'',category:-1})))
 const items=(cart,editable=false)=>Object.entries(cart).map(([id,n])=><div className="ku-line" key={id}><Pack id={+id}/><span>{name(id)}<small>{n} × {q(catalog[id][3])}</small></span>{editable?add(+id):q(catalog[id][3]*n)}</div>)
 const summary=<section><p>{t('Subtotal','المجموع')}<b>{q(sub)}</b></p><p>{t('Delivery','التوصيل')}<b>{q(fee)}</b></p>{discount>0&&<p>{t('Savings','الخصم')}<b>− {q(discount)}</b></p>}<h3>{t('Total','الإجمالي')}<b>{q(total)}</b></h3></section>
 const shop=()=>go('browse',{category:-1,query:''},true)
 const orderList=()=>go('orders')
 const chat=()=>go('chat')
 const rxSteps=[t('No prescription','لا توجد وصفة'),t('Awaiting review','بانتظار المراجعة'),t('New photo needed','مطلوب صورة جديدة'),t('Review complete','اكتملت المراجعة')]
 const offer=()=>go('browse',{category:4,query:''})
 const delivery=()=>go('delivery')
 const results=catalog.map((_,i)=>i).filter(i=>(s.category===-1||(s.category===4?catalog[i][7]:catalog[i][4]===s.category))&&catalog[i].slice(0,3).join(' ').toLowerCase().includes(s.query.trim().toLowerCase()))
 if(s.sort)results.sort((a,b)=>catalog[a][3]-catalog[b][3])
 const error=text=>update({error:text})
 const retry=()=>update({fault:''})
 const manual=t('Demo only. Use sample information.','عرض تجريبي. استخدم بيانات وهمية.')
 const screens={
 home:<>
   <button className="ku-location" onClick={delivery}><MapPin/>{place}<ChevronRight/></button>
   {search}
   <button className="ku-hero" onClick={offer}><small>{t('WEEKLY OFFERS','عروض الأسبوع')}</small><strong>{t('Everyday care,','عناية يومية،')}<br/>{t('up to 25% off','خصم حتى ٢٥٪')}</strong><span>{t('Shop offers','تسوق العروض')} <ChevronRight/></span><Pack id={1}/><Pack id={0}/></button>
   <div className="ku-cats">{[Pill,Sun,Baby,Stethoscope].map((Icon,i)=><button key={i} onClick={()=>go('browse',{category:i,query:''})}><Icon/>{categories[i]}</button>)}</div>
   {row(FilePlus2,t('Send a prescription','أرسل وصفة طبية'),()=>go('rx'),s.rx?rxSteps[s.rx]:t('For pharmacist review','للمراجعة من الصيدلي'))}
   <h3>{t('Popular picks','الأكثر طلباً')}<button onClick={shop}>{t('See all','عرض الكل')}</button></h3>
   {grid([0,1,2,3])}
 </>,
 browse:<>{title(t('Shop','المتجر'))}{search}<div className="ku-chips">{[t('All','الكل'),...categories,t('Offers','العروض')].map((c,i)=><button key={c} className={s.category===i-1?'active':''} onClick={()=>update({category:i-1})}>{c}</button>)}</div><h3>{results.length} {t('products','منتجات')}<button onClick={()=>update({sort:!s.sort})}>{s.sort?t('Lowest price ✓','الأقل سعراً ✓'):t('Sort by price','حسب السعر')}</button></h3>{grid(results)}</>,
 product:<><div className="ku-detail">{heart(s.id)}<Pack id={s.id}/></div>{title(name(s.id))}<p>{catalog[s.id][2]}</p><h3>{q(catalog[s.id][3])} {catalog[s.id][7]&&<del>{q(catalog[s.id][7])}</del>}</h3>{s.id===7?<p>{t('Out of stock','غير متوفر')}</p>:row(Truck,place,delivery,slots[s.slot])}{add(s.id)}{count>0&&btn(t('View cart','عرض السلة'),()=>go('cart'),true)}{row(MessageCircle,t('Ask a pharmacist','اسأل الصيدلي'),chat)}</>,
 saved:<>{title(t('Saved items','المفضلة'))}{s.saved.length?grid(s.saved):state(Heart,t('Nothing saved yet','لا توجد منتجات محفوظة'),t('Tap a heart to save a product.','اضغط على القلب لحفظ منتج.'),btn(t('Browse','تصفح'),shop))}</>,
 cart:<>{title(t('Your cart','سلتك'))}{!count?state(ShoppingBag,t('Your cart is empty','سلتك فارغة'),'',btn(t('Start shopping','تسوق الآن'),shop)):<>{items(s.cart,true)}{!s.pickup&&<p>{fee?t('Free delivery from QAR 99','توصيل مجاني من ٩٩ ر.ق'):t('Free delivery unlocked','حصلت على توصيل مجاني')}</p>}
 <div className="ku-inline">{s.discount?'CARE10':field('promo',t('Promo code · try CARE10','رمز الخصم CARE10'))}<button onClick={()=>s.discount?update({promo:'',discount:false}):s.promo.trim().toUpperCase()==='CARE10'?update({discount:true,promo:'CARE10'}):error(t('Invalid code. Try CARE10.','رمز غير صحيح. جرّب CARE10.'))}>{s.discount?t('Remove','حذف'):t('Apply','تطبيق')}</button></div>{summary}{btn(t('Checkout','الدفع'),delivery)}</>}</>,
 delivery:<>{title(t('How will you receive it?','طريقة الاستلام'))}<div className="ku-chips">{[t('Delivery','توصيل'),t('Pickup','استلام')].map((v,i)=><button key={v} className={s.pickup===!!i?'active':''} onClick={()=>update({pickup:!!i,slot:0})}>{v}</button>)}</div>
 {s.pickup?choose(branches,'branch'):<>{choose(s.addresses,'address')}{btn(t('Add address','إضافة عنوان'),()=>go('address',{note:''}),true)}</>}
 <h3>{t('Choose a time','اختر الوقت')}</h3>{choose(slots,'slot')}{btn(count?t('Continue','متابعة'):t('Save','حفظ'),count?()=>go('pay'):back)}</>,
 address:<>{title(t('New address','عنوان جديد'))}<p>{manual}</p>{field('note',t('Area and building','المنطقة والمبنى'))}{btn(t('Save address','حفظ العنوان'),()=>s.note.trim().length<4?error(t('Enter an area and building.','أدخل المنطقة والمبنى.')):update({addresses:[...s.addresses,s.note.trim()],address:s.addresses.length,path:s.path.slice(0,-1)}))}</>,
 branches:<>{title(t('Pickup branches','فروع الاستلام'))}{branches.map((b,i)=><div key={b}>{row(Store,b,()=>update({pickup:true,branch:i,path:s.path.slice(0,-1)}),t('Select for pickup','اختر للاستلام'))}</div>)}</>,
 pay:<>{title(t('Payment method','طريقة الدفع'))}{choose(methods,'method')}<p>{manual}</p>{btn(t('Review order','مراجعة الطلب'),()=>go('review'))}</>,
 review:<>{title(t('Review order','مراجعة الطلب'))}{items(s.cart)}{row(s.pickup?Store:Truck,place,delivery,slots[s.slot])}{row(ShieldCheck,methods[s.method],()=>go('pay'))}{summary}{btn(t('Place demo order','تأكيد الطلب التجريبي'),submit,false,!count)}{s.method!==3&&btn(t('Simulate decline','تجربة الرفض'),()=>go('declined'),true)}</>,
 declined:state(AlertCircle,t('Payment declined','رُفض الدفع'),t('Your cart is saved. No charge was made.','سلتك محفوظة ولم يتم الخصم.'),<>{btn(t('Try again','أعد المحاولة'),submit)}{btn(t('Change method','تغيير الطريقة'),()=>go('pay'),true)}</>),
 success:state(Check,t('Order confirmed','تم تأكيد الطلب'),'#'+order.id+' · '+order.place,<>{btn(t('Track order','تتبع الطلب'),()=>go('track',{},true))}{btn(t('Back home','الرئيسية'),()=>go('home',{},true),true)}</>),
 orders:<>{title(t('My orders','طلباتي'))}{s.orders.map((o,i)=><div key={o.id}>{row(Package,'#'+o.id+' · '+labelsFor(o)[o.status],()=>go('track',{order:i}),o.place+' · '+q(o.total))}</div>)}</>,
 track:<>{title('#'+order.id+' · '+statuses[order.status])}<p>{order.place} · {q(order.total)}</p>{items(order.items)}
 {order.status<4&&<section>{statuses.slice(0,4).map((label,i)=><p key={label} className={i<=order.status?'ku-green':''}>{label}{i<=order.status?<Check/>:<Clock/>}</p>)}</section>}
 {order.status<3&&btn(t('Demo · advance order','تجربة · تحديث الحالة'),()=>changeOrder(order.status+1))}
 {order.status<2&&btn(t('Cancel order','إلغاء الطلب'),()=>go('cancel',{reason:0}),true)}
 {order.status===3&&btn(t('Request a return','طلب إرجاع'),()=>go('return',{reason:0}),true)}
 {order.status===5&&btn(t('Demo · approve refund','تجربة · قبول الاسترداد'),()=>changeOrder(6))}
 {order.status>=3&&btn(t('Buy again','إعادة الطلب'),()=>go('cart',{cart:Object.entries(order.items).reduce((c,[i,n])=>({...c,[i]:Math.min(9,(c[i]||0)+n)}),s.cart)},true))}
 {row(MessageCircle,t('Order support','دعم الطلبات'),chat)}</>,
 cancel:<>{title(t('Cancel this order?','إلغاء الطلب؟'))}{choose([t('Ordered by mistake','طلب بالخطأ'),t('Change delivery details','تعديل تفاصيل التوصيل')],'reason')}{btn(t('Confirm cancellation','تأكيد الإلغاء'),()=>changeOrder(4))}{btn(t('Keep order','الاحتفاظ بالطلب'),back,true)}</>,
 return:<>{title(t('Request a return','طلب إرجاع'))}{choose([t('Damaged item','منتج تالف'),t('Wrong item','منتج خاطئ')],'reason')}{btn(t('Submit request','تقديم الطلب'),()=>changeOrder(5))}</>,
 rx:<>{title(t('Prescriptions','الوصفات'))}{state(FilePlus2,rxSteps[s.rx],t('Only a sample document is used in this demo.','نستخدم مستنداً تجريبياً فقط.'),<>
 {s.rx===0||s.rx===2?<>{s.file?<section>✓ sample.pdf {btn(t('Remove','حذف'),()=>update({file:false}),true)}</section>:btn(t('Attach sample prescription','إرفاق وصفة تجريبية'),()=>update({file:true}),true)}
 {btn(t('Send for review','إرسال للمراجعة'),()=>update({rx:1,file:false}),false,!s.file)}</>:s.rx===1?<>{btn(t('Demo · accept document','تجربة · قبول المستند'),()=>update({rx:3}))}{btn(t('Demo · blurry photo','تجربة · صورة غير واضحة'),()=>update({rx:2}),true)}{btn(t('Withdraw request','سحب الطلب'),()=>update({rx:0}),true)}</>:<>{btn(t('Choose a pickup branch','اختر فرع الاستلام'),()=>go('branches'))}<p>{branches[s.branch]}</p>{btn(t('New request','طلب جديد'),()=>update({rx:0}),true)}</>}
 </>)}{row(MessageCircle,t('Contact pharmacist','تواصل مع الصيدلي'),chat)}</>,
 account:<>{title(s.signed?t('Welcome, Sara','أهلاً سارة'):t('Guest account','حساب زائر'))}
 {!s.signed&&btn(t('Sign in with demo phone','الدخول برقم تجريبي'),()=>go('login',{code:''}))}
 {row(Package,t('My orders','طلباتي'),orderList)}{row(Heart,t('Saved items','المفضلة'),()=>go('saved'),String(s.saved.length))}
 {row(MapPin,t('Delivery preferences','خيارات التوصيل'),delivery,place)}
 {row(Store,t('Pickup branches','فروع الاستلام'),()=>go('branches'))}
 {row(Gift,t('Offers','العروض'),offer)}
 {row(Bell,t('Notifications','الإشعارات'),()=>go('notifications',{unread:false}))}
 {row(MessageCircle,t('Support','الدعم'),chat)}
 {row(Languages,ar?'English':'العربية',()=>language(!ar))}
 {s.signed&&btn(t('Sign out','تسجيل الخروج'),()=>update({signed:false,code:''}),true)}</>,
 login:<>{title(t('Verify your phone','تحقق من هاتفك'))}<p>{t('Sample phone ending 34 · use 1234','رقم تجريبي ينتهي بـ 34 · استخدم 1234')}</p>{field('code',t('Verification code','رمز التحقق'))}{btn(t('Verify','تحقق'),()=>s.code==='1234'?go('account',{signed:true,code:''},true):error(t('Incorrect code. Try 1234.','رمز غير صحيح. جرّب 1234.')))}{btn(t('Resend demo code','إعادة إرسال الرمز'),()=>update({code:'',error:t('New demo code · 1234','الرمز الجديد 1234')}),true)}</>,
 notifications:<>{title(t('Notifications','الإشعارات'))}{row(Package,'#'+s.orders[0].id,orderList,labelsFor(s.orders[0])[s.orders[0].status])}{row(Gift,t('Save 10% with CARE10','خصم ١٠٪ مع CARE10'),offer)}{s.alerts.map(i=><div key={i}>{row(Bell,name(i),()=>product(i),t('Stock alert enabled','تنبيه المخزون مفعّل'))}</div>)}</>,
 chat:<>{title(t('Pharmacy support','دعم الصيدلية'))}<p>{t('Simulated chat. Do not enter health or personal information.','محادثة تجريبية. لا تدخل معلومات شخصية أو صحية.')}</p>
 <section>{t('How can we help?','كيف نساعدك؟')}</section>{s.messages.map((m,i)=><div key={i}><section className="ku-bubble">{m}</section><section>{t('Demo request received. A team member would reply here.','تم استلام الطلب التجريبي. سيظهر الرد هنا.')}</section></div>)}
 <form className="ku-inline" onSubmit={e=>{e.preventDefault();if(s.message?.trim())update({messages:[...s.messages,s.message],message:''})}}><input aria-label="Message" value={s.message||''} placeholder={t('Sample message','رسالة تجريبية')} maxLength={180} onChange={e=>update({message:e.target.value})}/><button>{t('Send','إرسال')}</button></form></>
 }
 const demos=[
 [t('Browse offers','تصفح العروض'),offer],
 [t('No results','لا نتائج'),()=>go('browse',{query:'xyz',category:-1})],
 [t('Out of stock','نفد المخزون'),()=>product(7)],
 [t('Empty cart','سلة فارغة'),()=>go('cart',{cart:{},discount:false,promo:''},true)],
 [t('Delivery checkout','الدفع والتوصيل'),()=>go('cart',{cart:sample,pickup:false},true)],
 [t('Store pickup','استلام من الفرع'),()=>go('delivery',{pickup:true,cart:sample},true)],
 [t('Payment declined','رفض الدفع'),()=>go('declined',{cart:sample,method:0},true)],
 [t('Prescription review','مراجعة الوصفة'),()=>go('rx',{rx:1,file:false})],
 [t('Order tracking','تتبع الطلب'),()=>go('track',{orders:[{...initial.orders[0],id:s.orders[0].id+1,status:0},...s.orders],order:0},true)],
 [t('Return and refund','إرجاع واسترداد'),()=>go('return',{orders:[{...initial.orders[0],id:s.orders[0].id+1},...s.orders],order:0,reason:0},true)],
 [t('Verification code','رمز التحقق'),()=>go('login',{code:''})],
 [t('Chat support','الدعم'),chat],
 ...['loading','offline','error'].map((fault,i)=>[[t('Loading','تحميل'),t('Offline','بدون اتصال'),t('Service error','خطأ الخدمة')][i],()=>update({fault,menu:false})])
 ]
 const walk=(index,step)=>{
   const key=tours[index][2].split(' ')[step]
   const status=index===4?[3,3,3,5,6][step]:index===3&&step===3?4:0
   const pickup=index===1
   const previewOrder={id:1043,items:sample,status,total:pickup?91:101,place:pickup?branches[0]:initial.addresses[0],pickup}
   set({...initial,path:[key],tour:{index,step},pickup,saved:[0],cart:['cart','delivery','address','review','pay','declined'].includes(key)?sample:{},orders:[previewOrder],rx:index===5?[0,1,2,3,3,3][step]:0,signed:index===6&&step>=2})
 }
 const tour=s.tour
 const length=tour?tours[tour.index][2].split(' ').length:0
 const panel=<div className="ku-demos">
 <h3>{t('All journeys','جميع المسارات')}</h3>
 {btn(t('Original journeys · 3 / 108 frames','المسارات الأصلية · ١٠٨ شاشات'),()=>show(true),true)}
 <p>{t('Each guided step uses fresh sample data.','تستخدم كل خطوة بيانات تجريبية جديدة.')}</p>
 <div>{tours.map(([en,arabic,path],i)=><button key={en} onClick={()=>walk(i,0)}>{t(en,arabic)} · {path.split(' ').length}</button>)}</div>
 <h3>{t('Try a scenario','جرّب سيناريو')}</h3><div>{demos.map(([text,run])=><button key={text} onClick={run}>{text}</button>)}</div>

 <button onClick={()=>set(initial)}><RotateCcw/>{t('Reset demo','إعادة التجربة')}</button></div>
 const main=s.fault?state(s.fault==='offline'?WifiOff:s.fault==='loading'?Clock:AlertCircle,s.fault==='offline'?t('You’re offline','لا يوجد اتصال'):s.fault==='loading'?t('Loading…','جار التحميل'):t('Service unavailable','الخدمة غير متاحة'),'',s.fault!=='loading'&&btn(t('Try again','إعادة المحاولة'),retry)):screens[page]
 return <div className="ku" role="dialog" aria-modal="true" aria-label="Kulud Pharmacy" dir={ar?'rtl':'ltr'} data-lenis-prevent>
 <button type="button" className="ku-exit" onClick={onClose}><X aria-hidden="true"/>{t('Close demo','إغلاق التجربة')}</button>
 <div className="ku-phone">
 <header>{page==='home'&&!s.menu?<img alt="Kulud" src={import.meta.env.BASE_URL+'logos/kulud.png'}/>:<button aria-label="Back" onClick={s.menu?()=>update({menu:false}):back}><ArrowLeft/></button>}
 <button className="ku-open" onClick={()=>update({menu:!s.menu,fault:''})}>{t('Journeys','المسارات')}</button>
 <button aria-label="Scenarios" onClick={()=>update({menu:!s.menu,fault:''})}><SlidersHorizontal/></button>
 <button aria-label="Saved" onClick={()=>go('saved')}><Heart/></button>
 <button aria-label="Notifications" onClick={()=>go('notifications',{unread:false})}><Bell/>{s.unread&&<i/>}</button>
 </header>
 {tour&&!s.menu&&<div className="ku-tour">
 <button disabled={!tour.step} onClick={()=>walk(tour.index,tour.step-1)}>{t('Prev','السابق')}</button>
 <span>{tours[tour.index][ar?1:0]} · {tour.step+1}/{length}</span>
 <button onClick={()=>tour.step+1===length?set(initial):walk(tour.index,tour.step+1)}>{tour.step+1===length?t('Finish','إنهاء'):t('Next','التالي')}</button>
 <button aria-label="Exit walkthrough" onClick={()=>update({tour:null})}><X/></button>
 </div>}
 <div className="ku-scroll"  ref={ref} key={page}>{s.menu?panel:main}{s.error&&<p role="alert">{s.error}</p>}</div>
 <nav>{tabs.map(([key,Icon,text])=><button key={key} className={page===key?'active':''} onClick={()=>go(key,{fault:'',query:'',category:-1},true)}><Icon/>{text}{key==='cart'&&count>0&&<b>{count}</b>}</button>)}</nav>
 </div>
 <aside><small>{t('INTERACTIVE CONCEPT','نموذج تفاعلي')}</small><h1>Kulud Pharmacy</h1><p>{t('Explore the app with sample data. Orders, payments and reviews are simulated.','جرّب التطبيق ببيانات وهمية. الطلبات والمدفوعات والمراجعات تجريبية.')}</p>{panel}</aside></div>
}
