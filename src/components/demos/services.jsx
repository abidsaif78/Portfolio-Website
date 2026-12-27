import {Home,Car,Wallet,Clock,FileText,IdCard,ShieldCheck,Users,ChartColumn,TriangleAlert,Receipt,Building2} from 'lucide-react'

export default function services({app,s,t,go,update,act,row,field,choose,hero,done,fail}){
 const confirm=t('Confirm','تأكيد')
 if(app==='metrash'){
 const fine=t('Traffic fine','مخالفة مرورية'),wallet=t('Wallet','المحفظة'),requests=t('Requests','الطلبات')
 const statuses=[t('Payment due','مستحق الدفع'),t('Under review','قيد المراجعة'),t('Paid','مدفوع'),t('Disputed','قيد الاعتراض')]
 const status=s.status||0
 const pending=()=>go('pending',{status:1},true)
 const paid=()=>go('receipt',{status:2},true)
 const renewal=t('Residency renewal','تجديد الإقامة')
 const route=['fine','pending','receipt','requests'][status]
 const docs=[t('Qatar ID','البطاقة الشخصية'),t('Driving licence','رخصة القيادة'),t('Vehicle registration','تسجيل المركبة')]
 const scenarios=[[t('Sign in','تسجيل الدخول'),'signin'],[t('Sign-in problem','مشكلة الدخول'),'signin',{code:'0000'}],[fine,'fine',{status:0}],[t('Payment failed','فشل الدفع'),'failed',{status:0}],[t('Payment pending','الدفع معلّق'),'pending',{status:1}],[t('Dispute fine','اعتراض'),'dispute',{status:0}],[renewal,'renew'],[wallet,'wallet'],[t('Family members','أفراد الأسرة'),'family'],[t('Payment receipt','إيصال الدفع'),'receipt',{status:2}]]
 return {
 nav:[['home',Home,t('Home','الرئيسية')],['services',Building2,t('Services','الخدمات')],['wallet',Wallet,wallet],['requests',Clock,requests]],
 examples:scenarios,
 views:{
 home:<>{hero(ShieldCheck,t('UNOFFICIAL DEMO','نموذج غير رسمي'),t('Welcome, Sara','مرحباً سارة'),t('Sample data only','بيانات تجريبية فقط'))}{row(Car,fine+' · 300 QAR',statuses[status],route)}{row(IdCard,renewal,s.renewed?t('Submitted','تم الإرسال'):t('Review details','مراجعة البيانات'),s.renewed?'requests':'renew')}{row(Users,t('Family members','أفراد الأسرة'),s.family||'1','family')}{row(ShieldCheck,t('Account access','الدخول'),s.signed?t('Signed in','مسجل الدخول'):t('Verify','تحقق'),'signin')}</>,
 signin:<><h2>{t('Demo sign in','دخول تجريبي')}</h2>{field('code',t('Sample code · 1234','رمز تجريبي · 1234'))}{act(confirm,()=>s.code==='1234'?go('home',{signed:true,code:''},true):fail(t('Incorrect code. Try 1234.','رمز غير صحيح. جرّب 1234.')))}{act(t('Use demo code','استخدم الرمز التجريبي'),()=>update({code:'1234'}),true)}</>,
 services:<><h2>{t('Services','الخدمات')}</h2>{row(Car,fine,statuses[status],route)}{row(IdCard,renewal,'QID •• 214',s.renewed?'requests':'renew')}{row(Users,t('Family members','أفراد الأسرة'),'Sara','family')}{row(Wallet,wallet,'3','wallet')}</>,
 fine:<>{hero(Car,'DEMO · 4218','300 QAR',statuses[status])}<section>Doha · 12 Dec<br/>{t('Parking violation','مخالفة وقوف')}</section>{status===0?<>{act(t('Continue to payment','متابعة الدفع'),'payment')}{act(t('Dispute fine','اعتراض'),'dispute',true)}</>:act(requests,'requests')}</>,
 payment:<><h2>300 QAR</h2>{choose('method',['Visa • 4242','Apple Pay'])}{act(t('Confirm demo payment','تأكيد الدفع التجريبي'),paid,false,!!status)}{act(t('Simulate pending','تجربة التعليق'),pending,true)}{act(t('Simulate failure','تجربة الفشل'),'failed',true)}</>,
 failed:<>{hero(TriangleAlert,fine,t('Payment failed','فشل الدفع'),t('No charge in this demo.','لم يتم الخصم.'))}{act(t('Try again','حاول مجدداً'),'payment')}</>,
 pending:<>{hero(Clock,fine,statuses[1],t('A second payment is disabled.','تم تعطيل الدفع المكرر.'))}{act(t('Demo · confirm settlement','تجربة · تأكيد التسوية'),paid)}</>,
 receipt:done(statuses[2],'DEMO-4218 · 300 QAR',act(requests,'requests')),
 dispute:<><h2>{fine}</h2>{choose('reason',[t('Incorrect vehicle','مركبة خاطئة'),t('Already paid','مدفوع مسبقاً')])}{field('note',t('Sample explanation','شرح تجريبي'))}{act(confirm,()=>s.note?.trim()?go('requests',{status:3},true):fail(t('Add an explanation.','أضف شرحاً.')))}</>,
 wallet:<><h2>{wallet}</h2>{docs.map((d,i)=><div key={d}>{row(IdCard,d,'DEMO •• '+(214+i),()=>go('document',{doc:i}))}</div>)}</>,
 document:<>{hero(IdCard,'DEMO',docs[s.doc||0],'Sara · •• '+(214+(s.doc||0)))}{act(wallet,'wallet')}</>,
 renew:<>{hero(IdCard,'QID •• 214',renewal,'Sara')}{choose('years',[t('1 year','سنة'),t('2 years','سنتان')])}{act(t('Review request','مراجعة الطلب'),'review')}</>,
 review:<><h2>{renewal}</h2><section>Sara · {(s.years||0)+1} {t('year(s)','سنة')}</section>{act(t('Submit sample request','تقديم طلب تجريبي'),()=>go('requests',{renewed:true},true))}</>,
 family:<><h2>{t('Family members','أفراد الأسرة')}</h2><section>Sara · {s.family}</section>{field('member',t('Sample member name','اسم تجريبي'))}{act(confirm,()=>s.member?.trim()?go('home',{family:s.member}):fail(t('Enter a sample name.','أدخل اسماً تجريبياً.')))}</>,
 requests:<><h2>{requests}</h2><section>{fine} · {statuses[status]}</section>{status!==3&&act(t('View details','عرض التفاصيل'),route)}{s.renewed&&<section>{renewal} · {statuses[1]} · DEMO-214</section>}</>
 }}
 }
 const claims=s.claims||[
 ['CLM-4895','Plan A',320,1],['CLM-4894','Plan B',485,0],['CLM-4893','Plan C',620,2],['CLM-4892','Plan A',810,0],['CLM-4891','Plan B',270,1],['CLM-4890','Plan C',510,2]]
 const labels=[t('Pending','معلقة'),t('Denied','مرفوضة'),t('Paid','مدفوعة')]
 const index=s.index||0
 const [id,payer,amount,status]=claims[index]
 const search=t('Claims','المطالبات'),denials=t('Denials','الرفض'),payments=t('Payments','المدفوعات')
 const list=(filter,query='')=>{
 const matches=claims.filter(c=>(filter==null||c[3]===filter)&&c.join(' ').toLowerCase().includes(query.toLowerCase()))
 return matches.length?matches.map(c=><div key={c[0]}>{row(FileText,c[0]+' · '+c[1],labels[c[3]]+' · $'+c[2],()=>go('claim',{index:claims.indexOf(c),memo:'',paid:''}))}</div>):<p>{t('No matching claims','لا توجد نتائج')}</p>
 }
 const change=(next,memo)=>go('claim',{claims:claims.map((c,i)=>i===index?[id,payer,amount,next,memo]:c)},true)
 const total=paid=>claims.reduce((sum,c)=>sum+((c[3]===2)===paid?c[2]:0),0)
 const sample={claims:undefined,index:0,memo:''}
 return {
 nav:[['home',ChartColumn,t('Overview','نظرة عامة')],['claims',FileText,search],['denials',TriangleAlert,denials],['payments',Receipt,payments]],
 examples:[[search,'claims',{query:'',filter:0}],[t('No matches','لا نتائج'),'claims',{query:'99999'}],[t('Claim details','تفاصيل المطالبة'),'claim',sample],[t('Eligibility','الأهلية'),'eligibility',sample],[t('Resubmit denial','إعادة التقديم'),'correct',sample],[t('Post payment','تسجيل دفعة'),'post',{index:1,claims:undefined,paid:''}],[t('Amount mismatch','مبلغ غير مطابق'),'post',{index:1,claims:undefined,paid:'120'}],[payments,'payments']],
 views:{
 home:<>{hero(ChartColumn,t('REVENUE CYCLE','دورة الإيرادات'),'$'+total(false),t('Outstanding balance','الرصيد المستحق'))}<div className="dx-metrics">{labels.map((l,i)=><button key={l} onClick={()=>go('claims',{filter:i+1,query:''})}><strong>{claims.filter(c=>c[3]===i).length}</strong>{l}</button>)}</div><h3>{search}</h3>{list()}</>,
 claims:<>{field('query',search,'CLM-4895')}{choose('filter',[t('All','الكل'),...labels])}{list(s.filter?s.filter-1:null,s.query)}</>,
 claim:<>{hero(FileText,payer,id,'$'+amount+' · '+labels[status])}<section>{claims[index][4]||t('Sample claim received','تم استلام المطالبة التجريبية')}</section>{row(ShieldCheck,t('Check eligibility','تحقق من الأهلية'),payer,'eligibility')}{status===1&&act(t('Correct denial','تصحيح الرفض'),'correct')}{status===0&&act(t('Post payment','تسجيل دفعة'),'post')}{status===2&&act(payments,'payments')}</>,
 eligibility:<>{hero(ShieldCheck,id,payer,t('Sample coverage verified','تم التحقق التجريبي'))}{act(t('Back to claim','العودة للمطالبة'),'claim')}</>,
 correct:<><h2>{id}</h2>{choose('correction',[t('Eligibility','الأهلية'),t('Authorization','التصريح')])}{field('memo',t('Correction note','ملاحظة التصحيح'))}{act(t('Resubmit','إعادة التقديم'),()=>s.memo?.trim()?change(0,s.memo):fail(t('Enter a correction.','أدخل التصحيح.')))}</>,
 post:<><h2>{id} · ${amount}</h2>{field('paid',t('Amount received','المبلغ المستلم'),String(amount),'number')}{act(confirm,()=>Number(s.paid)===amount?change(2,t('Payment posted','تم تسجيل الدفعة')):fail(t('Amount must match the claim.','المبلغ لا يطابق المطالبة.')))}</>,
 denials:<><h2>{denials}</h2>{list(1)}</>,
 payments:<>{hero(Receipt,payments,'$'+total(true),t('Collected','تم تحصيله'))}{list(2)}</>
 }}
}
