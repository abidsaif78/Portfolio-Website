import {Car,MapPin,Truck,Navigation,Wallet,PlugZap,Clock,Package,Building2,Users,Star,Route,TriangleAlert} from 'lucide-react'

function routeMap(ev,idx){
 const points=[[294,44],[186,97],[243,146]]
 const [x,y]=points[idx]
 return <svg className="dx-map" viewBox="0 0 340 180" aria-hidden="true">
 <rect width="340" height="180" fill="#e8e9df"/>
 <path fill="#c8dfc4" d="M0 22L110 0 136 57 0 92M220 180L312 101 340 159 340 180"/>
 <path d="M274 -10Q214 35 286 88T297 190" fill="none" stroke="#add9e8" strokeWidth="24"/>
 <g stroke="white" strokeWidth="6">{Array.from({length:8},(_,i)=><path key={i} d={'M'+(i*54-40)+' 0l70 180 M0 '+(i*42)+'l340 -90'}/>)}</g>
 <path d={'M52 137 L128 118 111 73 178 55 186 97 '+x+' '+y} fill="none" stroke="var(--brand)" strokeWidth="5" strokeLinejoin="round"/>
 <circle cx="52" cy="137" r="8" fill="var(--brand)" stroke="white" strokeWidth="3"/>
 <circle cx={x} cy={y} r="16" fill="var(--brand)"/><text x={x} y={y+5} textAnchor="middle" fontSize="15" fill="white">{ev?'ϟ':'B'}</text>
 </svg>
}
export default function mobility({app,s,t,go,update,act,row,choose,field,hero,done,fail}){
 const ev=app==='revivee',shared=app==='rides'
 const idx=s.destination||0
 const places=ev?['Riverside • 150 kW','City Centre • 60 kW','Marina • 22 kW']:['West Bay','Msheireb','The Pearl']
 const map=routeMap(ev,idx)
 const history=t('History','السجل')
 const historyView=<><h2>{history}</h2>{s.records?.length?s.records.map((r,i)=><section key={i}>{r}</section>):<p>{t('No completed trips or sessions yet.','لا توجد رحلات أو جلسات مكتملة.')}</p>}</>
 const record=text=>go('receipt',{receipt:text,records:[text,...(s.records||[])]},true)
 const receipt=done(t('Receipt ready','الإيصال جاهز'),s.receipt,act(history,'history'))
 const explore=t('Explore','استكشف')
 const confirm=t('Confirm','تأكيد')
 if(ev){
 const rate=[Number(s.price||1.2),0.9,0.6][idx]
 const energy=s.energy??12
 const cost=(energy*rate).toFixed(2)
 const busy=idx===2||s.closed&&idx===0
 const host=t('Provider','المزوّد')
 return {
 nav:[['home',MapPin,explore],['session',PlugZap,t('Charging','الشحن')],['history',Clock,history],['host',Building2,host]],
 examples:[[t('Find a station','إيجاد محطة'),'home'],[t('All ports busy','المنافذ مشغولة'),'station',{destination:2,charging:false}],[t('Reserve a slot','حجز موعد'),'reserve',{destination:1,charging:false}],[t('Live charging','شحن مباشر'),'session',{charging:true,destination:1,energy:18}],[t('Connector fault','عطل في الموصل'),'fault',{charging:true}],[t('Card declined','رفض البطاقة'),'declined',{charging:false}],[host,'host'],[t('Change pricing','تغيير السعر'),'pricing'],[t('Port maintenance','صيانة المنفذ'),'maintenance']],
 views:{
 home:<>{hero(PlugZap,t('DRIVER','السائق'),t('Charge nearby','محطات قريبة'),t('3 stations · CCS and Type 2','٣ محطات · CCS و Type 2'))}{map}
 {s.charging?act(t('View active session','عرض الجلسة'),'session'):<>{choose('plug',['All','CCS','Type 2'])}{places.map((p,i)=>(!s.plug||s.plug===(i===2?2:1))&&<div key={p}>{row(PlugZap,p,(i===2||!i&&s.closed?t('Unavailable','غير متاح'):t('Available','متاح'))+' · '+[Number(s.price||1.2),.9,.6][i]+' QAR/kWh',()=>go('station',{destination:i}))}</div>)}</>}</>,
 station:<>{map}<h2>{places[idx]}</h2><p>{rate} QAR / kWh · {idx===2?'Type 2':'CCS'}</p>{busy?<>{act(s.waiting?t('Leave waitlist','مغادرة القائمة'):t('Join waitlist','انضم لقائمة الانتظار'),()=>update({waiting:!s.waiting}))}{act(explore,'home',true)}</>:<>{act(t('Connect charger','توصيل الشاحن'),'connect')}{act(t('Reserve for later','احجز لاحقاً'),'reserve',true)}</>}</>,
 reserve:<><h2>{t('Reserve a charger','حجز شاحن')}</h2><p>{places[idx]}</p>{choose('slot',['10:30','12:00','15:00'])}{act(confirm,()=>go('reserved',{booking:places[idx]+' · '+['10:30','12:00','15:00'][s.slot||0]}))}</>,
 reserved:done(t('Reservation confirmed','تم تأكيد الحجز'),s.booking,act(t('Cancel reservation','إلغاء الحجز'),()=>go('home',{booking:null},true))),
 connect:<>{hero(PlugZap,'CCS',places[idx],t('Plug in before starting.','وصّل الكابل قبل البدء.'))}{act(t('Start charging','بدء الشحن'),()=>go('session',{charging:true,energy:0},true))}{act(t('Connection failed','تعذّر الاتصال'),'fault',true)}</>,
 fault:<>{hero(TriangleAlert,'CCS',t('Connection interrupted','انقطع الاتصال'),t('Session paused','الجلسة متوقفة مؤقتاً'))}{act(t('Reconnect','إعادة الاتصال'),s.charging?'session':'connect')}{s.charging&&act(t('End session','إنهاء الجلسة'),()=>go('pay',{charging:false},true),true)}</>,
 session:s.charging?<>{hero(PlugZap,places[idx],energy+' kWh',cost+' QAR')}<progress max="60" value={energy}/>{act(t('Advance 10 minutes','تقديم ١٠ دقائق'),()=>update({energy:Math.min(60,energy+10)}),true,energy===60)}{act(t('Stop and pay','إيقاف ودفع'),()=>go('pay',{charging:false},true))}</>:<>{s.booking&&row(Clock,s.booking,t('Upcoming reservation','حجز قادم'),'reserved')}<h2>{t('No active session','لا توجد جلسة نشطة')}</h2>{act(explore,'home')}</>,
 pay:<>{hero(Wallet,places[idx],cost+' QAR',energy+' kWh')}{choose('method',['Visa • 4242','Apple Pay'])}{act(confirm,()=>record(places[idx]+' · '+energy+' kWh · '+cost+' QAR'))}{act(t('Simulate decline','تجربة الرفض'),'declined',true)}</>,
 declined:<><h2>{t('Payment failed','فشل الدفع')}</h2>{act(t('Change payment method','تغيير طريقة الدفع'),'pay')}</>,
 host:<>{hero(Building2,host,'Riverside',s.closed?t('Offline','متوقفة'):t('Online','متصلة'))}{row(Wallet,t('Energy price','سعر الطاقة'),(s.price||'1.20')+' QAR/kWh','pricing')}{row(PlugZap,t('Manage port','إدارة المنفذ'),'CCS 01','maintenance')}{row(Users,t('Team access','الفريق'),s.invited||'2 operators','team')}</>,
 pricing:<>{field('draft',t('Price per kWh','السعر لكل كيلوواط'),'1.20','number')}{act(confirm,()=>Number(s.draft)>0&&Number(s.draft)<100?go('host',{price:Number(s.draft).toFixed(2)}):fail(t('Enter a price between 0 and 100.','أدخل سعراً بين ٠ و١٠٠.')))}</>,
 maintenance:<><h2>Riverside · CCS 01</h2>{act(s.closed?t('Reopen port','فتح المنفذ'):t('Pause for maintenance','إيقاف للصيانة'),()=>go('host',{closed:!s.closed}))}</>,
 team:<>{field('member',t('Demo teammate','زميل تجريبي'),'Sam')}{choose('role',[t('Operator','مشغّل'),t('Viewer','مشاهد')])}{act(confirm,()=>s.member?.trim()?go('host',{invited:s.member+' · '+(s.role?'Viewer':'Operator')}):fail(t('Enter a sample name.','أدخل اسماً تجريبياً.')))}</>,
 history:historyView,receipt
 }}
 }
 const driver=t('Drive','القيادة'),parcel=t('Parcel','طرد')
 const fare=Math.ceil(([24,18,36][idx]+[0,9,18][s.car||0])/(shared?(s.people||0)+2:1))
 const dest=s.custom?.trim()||places[idx]
 const price=fare+' QAR'+(shared?t(' per person',' للشخص'):'')
 const steps=[t('Driver assigned','تم تعيين السائق'),t('Driver arrived','وصل السائق'),t('On the way','في الطريق')]
 const step=s.step||0
 return {
 nav:[['home',MapPin,explore],['driver',Car,driver],...shared?[]:[['parcel',Package,parcel]],['history',Clock,history]],
 examples:[[t('Choose a ride','اختيار رحلة'),'quote',{custom:'',destination:1}],[t('Schedule a ride','جدولة رحلة'),'schedule'],[t('No drivers nearby','لا سائقين بالقرب'),'missing'],[t('Active trip','رحلة نشطة'),'trip',{step:2}],[t('Cancel ride','إلغاء الرحلة'),'cancel'],[t('Payment failed','فشل الدفع'),'failed'],[driver,'driver'],...shared?[[t('Split fare','تقسيم الأجرة'),'quote',{people:2}]]:[[parcel,'parcel'],[t('Courier handoff','تسليم الطرد'),'handoff']]],
 views:{
 home:<>{hero(Route,shared?t('SHARED TRIPS','رحلات مشتركة'):'BFare',t('Where to?','إلى أين؟'),t('Pickup · Doha Corniche','الانطلاق · كورنيش الدوحة'))}{map}{s.scheduled&&row(Clock,s.scheduled,t('Scheduled ride','رحلة مجدولة'),'scheduled')}{places.map((p,i)=><div key={p}>{row(MapPin,p,[14,9,22][i]+' min',()=>go('quote',{destination:i,custom:''}))}</div>)}{field('custom',t('Other destination','وجهة أخرى'))}{act(t('See fares','عرض الأسعار'),()=>s.custom?.trim()?go('quote'):fail(t('Enter a destination.','أدخل الوجهة.')))}</>,
 quote:<>{map}<h2>{dest}</h2>{choose('car',['Eco','Comfort','XL'])}{shared&&<><h3>{t('Passengers sharing','الركاب المشاركون')}</h3>{choose('people',['2','3','4'])}</>}<h2>{price}</h2>{act(shared?t('Match riders','البحث عن ركاب'):t('Book ride','احجز رحلة'),()=>go('trip',{step:0}))}{act(t('Schedule','جدولة'),'schedule',true)}{act(t('Simulate no drivers','تجربة عدم توفر سائق'),'missing',true)}</>,
 schedule:<><h2>{dest}</h2>{field('when',t('Departure time','وقت المغادرة'),'','time')}{act(t('Reserve','حجز'),()=>s.when?go('scheduled',{scheduled:dest+' · '+s.when},true):fail(t('Choose a time.','اختر وقتاً.')))}</>,
 scheduled:done(t('Ride scheduled','تمت الجدولة'),s.scheduled,act(t('Cancel booking','إلغاء الحجز'),()=>go('home',{scheduled:null},true))),
 missing:<><h2>{t('No drivers available','لا يوجد سائقون')}</h2>{act(t('Try again','حاول مجدداً'),()=>go('trip',{step:0}))}{act(t('Schedule','جدولة'),'schedule',true)}</>,
 trip:<>{map}<h2>{steps[step]}</h2><section>Omar · Toyota · 4812<br/>{dest} · {price}</section>{row(Navigation,t('Trip details','تفاصيل الرحلة'),shared?((s.people||0)+2)+' riders':'PIN 2481','details')}{act([t('Driver arrives','وصول السائق'),t('Start ride','بدء الرحلة'),t('Finish ride','إنهاء الرحلة')][step],()=>step===2?go('pay',{},true):update({step:step+1}))}{step<2&&act(t('Cancel ride','إلغاء الرحلة'),'cancel',true)}</>,
 details:<>{hero(Car,'PIN 2481',dest,price)}{field('note',t('Pickup note','ملاحظة للسائق'))}{act(t('Save note','حفظ الملاحظة'),'trip')}</>,
 cancel:<><h2>{t('Cancel this ride?','إلغاء الرحلة؟')}</h2>{choose('reason',[t('Plans changed','تغيّرت الخطة'),t('Long wait','انتظار طويل')])}{act(t('Confirm cancellation','تأكيد الإلغاء'),()=>go('home',{step:0},true))}{act(t('Keep ride','الاحتفاظ بالرحلة'),'trip',true)}</>,
 pay:<>{hero(Wallet,dest,price,t('Demo fare','أجرة تجريبية'))}{choose('payment',['Visa • 4242','Cash'])}{act(t('Pay demo fare','دفع تجريبي'),'rating')}{act(t('Simulate decline','تجربة الرفض'),'failed',true)}</>,
 failed:<><h2>{t('Payment declined','رُفض الدفع')}</h2>{act(t('Retry payment','إعادة الدفع'),'pay')}</>,
 rating:<>{hero(Star,'Omar',t('Rate the ride','قيّم الرحلة'),dest)}{choose('stars',['1','2','3','4','5'],4)}{act(t('Finish','إنهاء'),()=>record(dest+' · '+price+' · '+((s.stars??4)+1)+' ★'))}</>,
 driver:<>{hero(Car,driver,(s.earnings||0)+' QAR',t('Demo earnings','أرباح تجريبية'))}{s.online?row(Route,'Corniche → West Bay','24 QAR','request'):<p>{t('Go online to see requests.','اتصل لرؤية الطلبات.')}</p>}{act(s.online?t('Go offline','قطع الاتصال'):t('Go online','الاتصال'),()=>update({online:!s.online}))}</>,
 request:<>{map}<h2>West Bay · 24 QAR</h2>{act(t('Accept request','قبول الطلب'),'drive')}{act(t('Decline','رفض'),'driver',true)}</>,
 drive:<>{hero(Navigation,'West Bay','24 QAR','14 min')}{act(t('Complete trip','إتمام الرحلة'),()=>go('driver',{earnings:(s.earnings||0)+24},true))}</>,
 parcel:<>{hero(Package,parcel,'Corniche → West Bay','15 QAR')}{choose('size',['S','M','L'])}{field('recipient',t('Sample recipient','مستلم تجريبي'))}{act(t('Request courier','طلب مندوب'),()=>s.recipient?.trim()?go('handoff'):fail(t('Enter a name.','أدخل اسماً.')))}</>,
 handoff:<>{hero(Truck,s.recipient||'Sara',t('Parcel in transit','الطرد في الطريق'),'PIN 4321')}{field('pin',t('Handoff PIN','رمز التسليم'))}{act(t('Confirm delivery','تأكيد التسليم'),()=>s.pin==='4321'?record(parcel+' · 15 QAR'):fail(t('Incorrect PIN. Try 4321.','رمز خاطئ. جرّب 4321.')))}</>,
 history:historyView,receipt
 }}
}
