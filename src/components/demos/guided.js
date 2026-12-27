// Live walkthroughs that supplement the original design files.
// Each direct entry supplies the sample state needed to render that step.
const rides = [
 ['Shared trip','رحلة مشتركة','home quote trip details pay rating receipt history'],
 ['Schedule a ride','حجز رحلة','home schedule scheduled'],
 ['No matches','لا تتوفر رحلات','quote missing schedule scheduled'],
 ['Cancellation','الإلغاء','quote trip cancel home'],
 ['Payment recovery','استرداد الدفع','pay failed pay rating receipt'],
 ['Driver requests','طلبات السائق','driver request drive driver']
]
export const guided={
 rides,
 bfare:[...rides.slice(1),['Rider','الراكب','home quote trip details pay rating receipt history'],['Delivery','التوصيل','parcel handoff receipt']],
 atlantis:[
 ['Claim review','مراجعة المطالبة','home claims claim eligibility'],
 ['Denial correction','تصحيح الرفض','denials claim eligibility correct claim'],
 ['Payment posting','تسجيل دفعة','claims claim post payments'],
 ['Payment mismatch','مبلغ غير مطابق','claim post payments']
 ],
 revivee:[
 ['Find and charge','البحث والشحن','home station connect session pay receipt history'],
 ['Reservation','حجز','station reserve reserved'],
 ['Interrupted session','انقطاع الجلسة','connect fault session pay declined pay receipt'],
 ['Provider operations','عمليات المزوّد','host pricing maintenance team']
 ],
 pacha:[
 ['Shopping','التسوق','home product saved bag delivery payment success orders track'],
 ['Payment recovery','فشل الدفع','bag delivery payment failed payment success'],
 ['Order return','الإرجاع','orders track return track'],
 ['Reviews and rewards','التقييمات والمكافآت','product review rewards']
 ],
 glowjoin:[
 ['Call a contact','اتصال','home people calling call rate thanks'],
 ['Incoming call','مكالمة واردة','incoming call lost call rate thanks'],
 ['Missed call','مكالمة فائتة','calling missed chats chat'],
 ['Camera access','الكاميرا','blocked call'],
 ['Meetings','الاجتماعات','meet schedule meet call']
 ],
 resumee:[
 ['Build a résumé','إنشاء سيرة','home edit suggest design preview check'],
 ['Version history','النسخ السابقة','edit versions preview']
 ],
 metrash:[
 ['Traffic payment','دفع المخالفات','signin home services fine payment pending receipt requests'],
 ['Payment retry','إعادة الدفع','fine payment failed payment receipt'],
 ['Dispute','اعتراض','fine dispute requests'],
 ['Renewal','التجديد','renew review requests'],
 ['Documents','المستندات','wallet document family']
 ]
}
export function sampleFor(app,key,journey,step){
 const last=step===guided[app][journey][2].split(' ').length-1
 if(app==='atlantis'){
  const paid=key==='payments'
  const index=journey>=2?1:0
  return {index,claims:paid?[['CLM-4895','Plan A',320,1],['CLM-4894','Plan B',485,2]]:journey===1&&last?[['CLM-4895','Plan A',320,0,'Resubmitted']]:undefined,paid:journey===3?'120':'',memo:'Plan verified'}
 }
 if(app==='pacha')return {bag:['bag','delivery','payment','failed'].includes(key)?{'0-0':1}:{},saved:[0],orders:[{items:{'0-0':1},status:journey===2?(last?4:2):0,address:'West Bay',total:129}],selected:0,points:10}
 if(app==='metrash')return {status:key==='pending'?1:key==='receipt'||key==='requests'&&journey===0?2:journey===2&&last?3:0,renewed:journey===3&&last}
 if(app==='glowjoin')return {person:'Sara Ahmed',meeting:step>1?'Design review · 10:30':null,topic:'Design review',video:journey!==3}
 if(app==='resumee')return {versions:[{name:'Sara Ali',role:'Product designer'}]}
 if(app==='revivee')return {destination:0,booking:'Riverside · 10:30',energy:20,charging:key==='session'||key==='fault',receipt:'Riverside · 20 kWh · 24 QAR',records:['Riverside · 20 kWh · 24 QAR']}
 const receipt=key==='receipt'&&app==='bfare'&&journey===6?'Parcel · 15 QAR':'West Bay · '+(app==='rides'?'12':'24')+' QAR'
 return {scheduled:'West Bay · 10:30',step:0,car:0,destination:0,custom:'',people:0,online:true,receipt,records:[receipt],earnings:key==='driver'&&last?24:0}
}
