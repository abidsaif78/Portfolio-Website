import {Home,FileText,PenLine,Palette,Download,Video,Users,Calendar,MessageCircle,Phone,History,Star} from 'lucide-react'

export default function workspace({app,s,t,go,update,act,row,choose,field,hero,done,fail}){
 const save=t('Save','حفظ')
 if(app==='resumee'){
 const sample={name:'Sara Ali',role:'Product Designer',work:'Designed a bilingual shopping app at Studio North.',education:'BA Design',skills:'Figma, Prototyping, Research',summary:'I design accessible digital products.'}
 const keys=Object.keys(sample)
 const labels=[t('Full name','الاسم'),t('Job title','المسمى الوظيفي'),t('Experience','الخبرة'),t('Education','التعليم'),t('Skills','المهارات'),t('Summary','الملخص')]
 const draft=Object.fromEntries(keys.map(k=>[k,s[k]??sample[k]]))
 const percent=Math.round(Object.values(draft).filter(x=>x.trim()).length/6*100)
 const templates=[t('Modern','حديث'),t('Classic','تقليدي'),t('Minimal','بسيط')]
 const preview=t('Preview','معاينة')
 const edit=t('Edit résumé','تحرير السيرة')
 const design=t('Design','التصميم')
 const paper=<section className={'dx-paper style'+(s.style||0)} style={{'--ink':['#593bb8','#127065','#233046'][s.ink||0]}}>
 <h2>{draft.name}</h2><b>{draft.role}</b><p>{draft.summary}</p>{[2,3,4].map(i=><div key={i}><h3>{labels[i]}</h3><p>{draft[keys[i]]}</p></div>)}</section>
 const start=Object.fromEntries(keys.map(k=>[k,'']))
 const versions=s.versions||[]
 const check=t('Check completeness','فحص الاكتمال')
 return {
 nav:[['home',Home,t('Home','الرئيسية')],['edit',PenLine,edit],['design',Palette,design],['preview',FileText,preview]],
 examples:[[t('Blank résumé','سيرة فارغة'),'edit',start],[t('Import sample','استيراد نموذج'),'edit',sample],[t('Choose template','اختر قالباً'),'design'],[t('Writing help','مساعدة الكتابة'),'suggest'],[check,'check'],[t('Restore version','استعادة إصدار'),'versions',{versions:[...versions,sample]}],[t('Export','تصدير'),'preview']],
 views:{
 home:<>{hero(FileText,t('MY RÉSUMÉ','سيرتي الذاتية'),draft.name||t('New draft','مسودة جديدة'),draft.role)}<progress value={percent} max="100"/>{row(PenLine,edit,percent+'%','edit')}{row(Palette,design,templates[s.style||0],'design')}{row(History,t('Saved versions','النسخ المحفوظة'),String(versions.length),'versions')}{row(Download,preview,'TXT','preview')}{act(t('Start new','بدء سيرة جديدة'),()=>go('edit',{...start,versions:[draft,...versions]}),true)}</>,
 edit:<><h2>{edit}</h2>{keys.map((k,i)=><label className="dx-field" key={k}>{labels[i]}<input value={draft[k]} maxLength={200} onChange={e=>update({[k]:e.target.value})}/></label>)}{act(save,()=>draft.name.trim()&&draft.role.trim()?go('preview',{versions:[draft,...versions]}):fail(t('Add a name and job title.','أضف الاسم والمسمى الوظيفي.')))}{act(t('Improve summary','تحسين الملخص'),'suggest',true)}</>,
 suggest:<><h2>{t('Sample summaries','ملخصات مقترحة')}</h2>{[t('I turn research into accessible digital experiences.','أحوّل الأبحاث إلى تجارب رقمية سهلة الاستخدام.'),t('I work with product teams to test ideas and improve usability.','أتعاون مع فرق المنتجات لاختبار الأفكار وتحسين سهولة الاستخدام.')].map(text=><div key={text}>{row(PenLine,text,t('Use this text','استخدم النص'),()=>go('edit',{summary:text}))}</div>)}</>,
 design:<><h2>{design}</h2>{choose('style',templates)}{choose('ink',[t('Violet','بنفسجي'),t('Teal','فيروزي'),t('Ink','كحلي')])}{paper}{act(preview,'preview')}</>,
 preview:<>{paper}{act(check,'check')}{draft.name.trim()&&draft.role.trim()?<a className="dx-primary" download="resume.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(keys.map((k,i)=>labels[i]+' — '+draft[k]).join('\n\n'))}>{t('Download as text','تحميل نصي')}</a>:act(edit,'edit')}</>,
 check:<>{hero(FileText,check,percent+'%',t('Fields completed','الحقول المكتملة'))}{keys.map((k,i)=><div key={k}>{row(PenLine,labels[i],draft[k].trim()?'✓':t('Missing','ناقص'),'edit')}</div>)}</>,
 versions:<><h2>{t('Restore a draft','استعادة مسودة')}</h2>{versions.map((v,i)=><div key={i}>{row(History,v.name||'—',v.role,()=>go('preview',v))}</div>)}{!versions.length&&act(edit,'edit')}</>
 }}
 }
 const contacts=['Sara Ahmed','Khalid Ali','Maya Noor']
 const person=s.person||contacts[0]
 const chats=s.chats||{}
 const messages=chats[person]||[]
 const calls=t('Calls','المكالمات'),chat=t('Chats','المحادثات'),meet=t('Meetings','الاجتماعات')
 const people=t('Contacts','جهات الاتصال')
 const join=()=>go('call',{muted:false,video:true})
 const send=()=>s.text?.trim()?update({chats:{...chats,[person]:[...messages,s.text.trim()]},text:''}):fail(t('Type a message.','اكتب رسالة.'))
 return {
 nav:[['home',Phone,calls],['people',Users,people],['chats',MessageCircle,chat],['meet',Calendar,meet]],
 examples:[[t('Incoming call','مكالمة واردة'),'incoming'],[t('Permission denied','رفض الوصول'),'blocked'],[t('In call','أثناء الاتصال'),'call',{video:true}],[t('Lost connection','فقد الاتصال'),'lost'],[t('Group call','مكالمة جماعية'),'call',{person:'Design team',video:true}],[t('Schedule meeting','جدولة اجتماع'),'schedule'],[chat,'chats'],[t('Rate call','قيّم المكالمة'),'rate']],
 views:{
 home:<>{hero(Video,'GlowJoin',t('Stay in touch','ابقَ على اتصال'),t('Simulated audio and video','صوت وفيديو تجريبيان'))}{act(t('New call','مكالمة جديدة'),'people')}{act(t('Group call','مكالمة جماعية'),()=>go('call',{person:'Design team',video:true,muted:false}),true)}<h3>{t('Recent calls','المكالمات الأخيرة')}</h3>{(s.log||contacts).map((p,i)=><div key={i}>{row(Phone,p,t('Call again','إعادة الاتصال'),()=>go('calling',{person:p}))}</div>)}</>,
 people:<>{field('search',people,t('Find a contact','ابحث عن جهة اتصال'))}{contacts.filter(p=>p.toLowerCase().includes((s.search||'').toLowerCase())).map(p=><div key={p}>{row(Users,p,calls,()=>go('calling',{person:p}))}</div>)}{s.search&&act(t('Clear','مسح'),()=>update({search:''}),true)}</>,
 calling:<>{hero(Phone,calls,person,t('Calling…','جار الاتصال'))}{act(t('Simulate answer','تجربة الرد'),join)}{act(t('No answer','لا رد'),'missed',true)}</>,
 missed:<><h2>{t('No answer','لا رد')}</h2>{act(t('Call again','اتصل مجدداً'),'calling')}{act(chat,'chat',true)}</>,
 incoming:<>{hero(Phone,calls,person,t('Incoming call','مكالمة واردة'))}{act(t('Accept','قبول'),join)}{act(t('Decline','رفض'),'home',true)}</>,
 blocked:<><h2>{t('Camera unavailable','الكاميرا غير متاحة')}</h2>{act(t('Join with audio only','الانضمام بالصوت فقط'),()=>go('call',{video:false}))}</>,
 call:<><div className="dx-call"><strong>{person[0]}</strong><h2>{person}</h2><p>{s.video?t('Video on','الفيديو يعمل'):t('Audio only','صوت فقط')} · {s.muted?t('Muted','مكتوم'):t('Mic on','الصوت يعمل')}</p></div>
 {act(s.muted?t('Unmute','إلغاء الكتم'):t('Mute','كتم'),()=>update({muted:!s.muted}),true)}
 {act(t('Toggle video','تبديل الفيديو'),()=>update({video:!s.video}),true)}
 {act(t('End call','إنهاء المكالمة'),()=>go('rate',{log:[person,...(s.log||contacts)]},true))}</>,
 lost:<><h2>{t('Connection lost','انقطع الاتصال')}</h2>{act(t('Reconnect','إعادة الاتصال'),'call')}</>,
 rate:<>{hero(Star,person,t('Call ended','انتهت المكالمة'),t('How was the quality?','كيف كانت الجودة؟'))}{choose('score',['1','2','3','4','5'],4)}{act(save,'thanks')}</>,
 thanks:done(t('Thanks for your feedback','شكراً لتقييمك'),((s.score??4)+1)+' ★'),
 chats:<><h2>{chat}</h2>{[...contacts,'Design team'].map(p=><div key={p}>{row(MessageCircle,p,chats[p]?.at(-1)||'…',()=>go('chat',{person:p,text:''}))}</div>)}</>,
 chat:<><h2>{person}</h2>{messages.map((m,i)=><section key={i}>{m}</section>)}{field('text',t('Sample message','رسالة تجريبية'))}{act(t('Send','إرسال'),send)}{messages.length>0&&act(t('Delete last message','حذف آخر رسالة'),()=>update({chats:{...chats,[person]:messages.slice(0,-1)}}),true)}</>,
 meet:<><h2>{meet}</h2>{s.meeting&&<>{row(Calendar,s.meeting,t('Join','انضم'),()=>go('call',{person:s.topic,video:true}))}{act(t('Cancel meeting','إلغاء الاجتماع'),()=>update({meeting:null}),true)}</>}{act(t('Schedule a meeting','جدولة اجتماع'),'schedule')}</>,
 schedule:<>{field('topic',t('Topic','الموضوع'))}{field('date',t('Date and time','التاريخ والوقت'),'','datetime-local')}{act(save,()=>s.topic?.trim()&&s.date?go('meet',{meeting:s.topic+' · '+s.date.replace('T',' ')}):fail(t('Enter topic and time.','أدخل الموضوع والوقت.')))}</>
 }}
}
