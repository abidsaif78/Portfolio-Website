import sharp from 'sharp'

const ink='#27374a', muted='#53677d', edge='#adbdcc', fog='#e4ebf1', white='#fff'
let svg
function box(x,y,w,h,r=10,fill=white,stroke=edge,sw=1.6){
 svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
}
function label(x,y,t,size=16,bold=true,color=ink,anchor='start'){
 svg+='<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="Arial, sans-serif" font-size="'+size+'" font-weight="'+(bold?700:400)+'" text-anchor="'+anchor+'">'+t+'</text>'
}
function line(x,y,a,b,c=edge,w=2){
 svg+='<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'
}
function media(x,y,w,h){
 box(x,y,w,h,7,fog)
 line(x+5,y+5,x+w-5,y+h-5)
 line(x+w-5,y+5,x+5,y+h-5)
}
function group(x,y,s=1){svg+='<g transform="translate('+x+' '+y+') scale('+s+')">'}
function end(){svg+='</g>'}
function start(w,h){
 svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#d2dce5"/></pattern></defs>'
 box(0,0,w,h,0,'#f6f9fc','none')
 box(0,0,w,h,0,'url(#dots)','none')
}
async function save(id){
 await sharp(Buffer.from(svg+'</svg>')).webp({lossless:true}).toFile('public/uploads/wire-'+id+'.webp')
}
function button(y,t,light=false){
 box(16,y,262,43,21,light?white:ink,ink)
 label(147,y+27,t,16,true,light?ink:white,'middle')
}
function rows(y,items,kind='list'){
 items.forEach((item,i)=>{
 const top=y+i*63, [name,sub]=item.split('|')
 box(16,top,262,57,10,kind==='radio'&&!i?fog:white)
 if(kind==='list') media(26,top+10,37,37)
 else if(kind!=='form'){
 box(29,top+19,19,19,10,white,muted)
 if(!i||kind==='steps')box(34,top+24,9,9,5,ink,ink)
 }
 const x=kind==='list'?74:kind==='form'?32:59
 label(x,top+(sub?24:34),name,15)
 if(sub)label(x,top+43,sub,13,false,muted)
 if(kind==='list')label(256,top+35,'›',22)
 })
}
function grid(names){
 names.forEach((n,i)=>{
 const x=16+i%2*135,y=117+Math.floor(i/2)*185
 box(x,y,127,177)
 media(x+8,y+8,111,107)
 label(x+9,y+138,n,14)
 label(x+9,y+160,'$'+(39+i*20),14,false)
 label(x+101,y+161,'+',19)
 })
}
let tabs=['Home','Search','Cart','Orders','Me']
function phone(x,y,s,title,items=[],action='',kind='list',extra=''){
 group(x,y,s)
 box(5,7,294,638,35,'#d8e1ea','none')
 box(0,0,294,638,35,white,ink,3)
 label(23,29,'9:41',13)
 box(105,10,84,22,11,ink,ink)
 for(let i=0;i<4;i++)box(238+i*6,25-i*3,3,4+i*3,1,ink,'none')
 label(17,79,'‹',28)
 label(147,77,title,19,true,ink,'middle')
 line(16,96,278,96,fog)
 if(kind==='home'){
 box(16,110,262,40,20,fog)
 label(34,136,'Search products',15,false,muted)
 media(16,164,262,120)
 box(30,228,112,37,18,white,ink)
 label(48,252,'Shop now')
 ;['New','Popular','Sale','More'].forEach((n,i)=>{
 box(30+i*67,304,34,34,17,fog)
 label(47+i*67,357,n,13,false,muted,'middle')
 })
 label(16,396,'Recommended')
 rows(410,items)
 }else if(kind==='map'){
 media(16,110,262,239)
 rows(369,items,'form')
 }else if(kind==='product'){
 media(16,112,262,155)
 label(16,303,items[0],20)
 label(16,331,items[1],17,false)
 rows(354,items.slice(2),'radio')
 }else if(kind==='done'){
 box(108,212,78,78,39,fog,ink)
 line(129,251,142,264,ink,5);line(142,264,165,238,ink,5)
 label(147,330,items[0],21,true,ink,'middle')
 label(147,360,items[1],15,false,muted,'middle')
 }else if(kind==='grid')grid(items)
 else if(kind==='chat'){
 items.forEach((t,i)=>{
 box(i%2?65:16,126+i*70,213,51,15,i%2?ink:fog)
 label(i%2?78:29,158+i*70,t,14,false,i%2?white:ink)
 })
 }else{
 if(kind==='search'){
 box(16,111,262,42,20,fog)
 label(34,138,'Vitamin C',16,false)
 ;['All','Offers','Under 20'].forEach((t,i)=>{
 box(16+i*89,164,82,32,16,i?white:ink)
 label(57+i*89,185,t,14,true,i?ink:white,'middle')
 })
 }
 rows(kind==='search'?207:117,items,kind==='search'?'list':kind)
 }
 if(action)button(extra?521:566,action)
 if(extra)button(572,extra,true)
 if(!action && tabs.length){
 line(16,562,278,562,fog)
 tabs.forEach((t,i)=>label(38+i*55,596,t,13,!i,muted,'middle'))
 }
 line(99,627,195,627,ink,4)
 end()
}
const flows=[
 ['Browse and find','Explore categories, search and review a product',[
 ['Kulud',['Vitamin C tablets|QAR 13.50','Daily essentials|Shop the collection'],'','home'],
 ['Categories',['Vitamins','Skin care','Baby care','Personal care'],'Search'],
 ['Search results',['Vitamin C chewable|QAR 13.50','Vitamin C + E|QAR 24.00','Vitamin C serum|QAR 58.00'],'','search'],
 ['Vitamin C',['Vitamin C chewable','500 mg   /   QAR 13.50','Delivery in 1 hour','Collect in store'],'Add to cart','product','Add to wishlist']]],
 ['Checkout in four taps','Choose an address, delivery time and payment method',[
 ['Delivery address',['Home|Saved address','Work|Saved address'],'Deliver here','radio'],
 ['Delivery time',['Within 1 hour','Today|Choose a time','Collect in store'],'Continue','radio'],
 ['Payment',['Apple Pay','Google Pay','Card','Cash on delivery'],'Pay now','radio'],
 ['Confirmation',['Order placed','Your delivery is on its way'],'Track order','done','View receipt']]],
 ['Prescriptions and offers','Upload a prescription, follow the review and browse offers',[
 ['Upload prescription',['Take a photo','Choose a file'],'','list'],
 ['Prescription',['Upload received','A pharmacist will review it'],'View status','done','Back to home'],
 ['Review status',['Submitted|Prescription received','Pharmacist review','Ready for delivery'],'Contact pharmacy','steps'],
 ['Special offers',['Selected vitamins','Skin care bundles','Weekly essentials','Member offers']]]],
 ['Tracking and account','Track an order, reorder, switch language and contact a pharmacist',[
 ['On the way',['Order confirmed','Preparing order','Out for delivery','Delivered'],'Contact support','steps'],
 ['My orders',['Vitamin C|Delivered','Daily essentials|Delivered']],
 ['Language',['English','Arabic'],'Save','radio'],
 ['Pharmacist chat',['How can I help?','Check my order, please.','Let me look that up.'],'Write a message','chat']]]
]
for(const [i,[title,sub,screens]] of flows.entries()){
 start(1600,900)
 label(70,97,title,44);label(70,142,sub,23,false,muted)
 screens.forEach((screen,j)=>phone(145+j*337,190,1,...screen))
 await save('45-'+i)
}
function panel(x,y,w,title,items){
 box(x,y,w,80+items.length*48)
 label(x+21,y+35,title,19)
 items.forEach(([key,value],i)=>{
 const top=y+57+i*48
 line(x+20,top,x+w-20,top,fog)
 label(x+21,top+30,key,16,false)
 if(typeof value==='number'){
 box(x+w-165,top+19,140,10,5,fog,'none')
 box(x+w-165,top+19,value,10,5,muted,'none')
 }else label(x+w-21,top+30,value,15,true,ink,'end')
 })
}
const reasons=[['Eligibility',121],['Authorization',93],['Coding',67],['Documentation',35]]
for(const [i,title] of ['Revenue cycle overview','Claims','CLM-4895','Denials'].entries()){
 start(1360,860)
 box(0,0,230,860,0,white)
 label(24,52,'Atlantis RCM',23)
 ;['Dashboard','Claims','Eligibility','Denials','Payments','Reports'].forEach((n,j)=>{
 const active=j===[0,1,1,3][i]
 if(active)box(14,86+j*49,202,42,8,fog)
 box(30,100+j*49,14,14,3,active?ink:white,muted)
 label(60,113+j*49,n,16,active)
 })
 label(260,60,title,29)
 box(920,32,315,40,20);label(938,58,'Search claims and patients',15,false,muted)
 box(1290,31,42,42,21,fog)
 if(i===0){
 ;[['Clean claims','94.2%'],['Days in AR','38'],['Denial rate','6.8%'],['Outstanding','USD 42k']].forEach(([key,val],j)=>{
 const x=260+j*272
 box(x,107,253,121);label(x+19,141,key,16,false);label(x+19,191,val,31)
 })
 panel(989,258,341,'Activity by status',[['Submitted',127],['Pending',89],['Denied',43],['Paid',110]])
 }
 if(i===1)['All claims','Submitted','Pending','Denied'].forEach((n,j)=>{
 box(260+j*142,108,132,39,19,j?white:ink)
 label(326+j*142,133,n,15,true,j?ink:white,'middle')
 })
 if(i<2){
 const top=i?182:258,w=i?1070:707
 box(260,top,w,420)
 label(282,top+36,i?'All claims':'Recent claims',20)
 const data=[['Claim ID','Payer','Service date','Amount','Status'],...Array.from({length:6},(_,j)=>['CLM-'+(4895-j),'Plan '+(j+1),'12 / '+(20-j),'$'+(320+j*65),['Denied','Pending','Paid'][j%3]])]
 data.forEach((row,j)=>{
 line(282,top+54+j*50,238+w,top+54+j*50,fog)
 row.forEach((t,k)=>label(282+k*w*.2,top+86+j*50,t,15,!j||k===4))
 })
 }else if(i===2){
 panel(260,110,524,'Claim summary',[['Claim ID','CLM-4895'],['Payer','Plan 1'],['Amount','$320'],['Status','Denied']])
 panel(805,110,525,'Timeline',[['Claim created','Dec 20'],['Submitted','Dec 21'],['Denial received','Dec 22']])
 }else{
 panel(260,110,524,'Top denial reasons',reasons)
 panel(805,110,525,'Next action',[['Verify coverage','Review eligibility']])
 }
 await save('46-'+i)
}
for(const provider of [false,true]){
 start(1920,1080)
 const words=provider?['Green for','providers']:['From the first','look to the','last plug']
 label(94,201,provider?'PROVIDER APP':'DRIVER APP',19)
 words.forEach((t,j)=>label(94,273+j*63,t,57))
 const steps=provider?['Sign in','Add station','Set pricing','Publish']:['Find a charger','Plug in','Charge','Receipt']
 steps.forEach((t,j)=>label(96,514+j*48,'0'+(j+1)+'   /   '+t,24,false,muted))
 box(692,178,1130,635,18)
 label(742,256,provider?'Starting as a provider':'From plug-in to receipt',35)
 const screens=provider?[
 ['Welcome',['Email address','Password'],'Sign in','form'],
 ['Station',['Station name','Location','Connector type'],'Next','form'],
 ['Pricing',['Rate per kWh','Availability','Payment method'],'Save','form'],
 ['Review',['Station details','Charging rate','Opening hours'],'Publish','form']
 ]:[
 ['Find a charger',['Nearby stations','Available now','Connector type'],'Select station'],
 ['Connect',['Plug connected','Ready to charge'],'Start charging','done'],
 ['Charging',['72% charged','Session in progress'],'Stop charging','done'],
 ['Receipt',['Energy used','Session time','Total cost'],'Done','form']]
 screens.forEach((args,j)=>phone(773+j*256,337,.665,...args))
 await save(provider?'02-30':'02-25')
}
tabs=['Home','Explore','Cart','Saved','Me']
const products=['Headphones','Speaker','Watch','Lamp']
const shop=[
 [12,[['Shop',['Headphones','Speaker'],'','home']],['Search products','Personal picks','Shop now']],
 [13,[['Audio',products,'','grid'],['Product details',['Headphones','$39','Black','White'],'Add to cart','product']],['Browse audio','Choose a color','Add to cart']],
 [14,[['Cart',['Headphones|$39','Speaker|$59','Watch|$79','Total|$177'],'Checkout'],['Payment',['Saved card','New card','Pay on delivery'],'Place order','radio']],['Review items','Select payment','Check total','Confirm order']],
 [16,[['My orders',['Order 104|In transit','Order 103|Delivered','Order 102|Delivered']],['Saved',products,'Move to cart','grid'],['Profile',['Account details','Addresses','Payment methods','Settings','Help']]],[]]
]
for(const [id,screens,notes] of shop){
 start(1920,1080)
 const [xs,y,s]=({12:[[740],94,1.49],13:[[338,864],94,1.46],14:[[486,1004],94,1.44],16:[[202,696,1260],135,1.39]})[id]
 screens.forEach((args,j)=>phone(xs[j],id===16&&j!==1?200:y,id===16&&j!==1?1.27:s,...args))
 notes.forEach((t,j)=>{
 const right=id===13?j>0:j%2, anchor=right?xs.at(-1)+294*s:xs[0]
 const cy=({12:[287,735,447],13:[342,660,953],14:[342,375,580,940]})[id][j],x=right?anchor+60:anchor-318
 line(anchor,cy,right?x:x+258,cy,muted,2)
 box(anchor-6,cy-6,12,12,6,ink,ink)
 box(x,cy-36,258,72,12)
 label(x+18,cy+8,'0'+(j+1),20,true,muted)
 label(x+61,cy+8,t,22)
 })
 await save('08-'+id)
}

function heading(title,subtitle){
 label(106,134,title,58)
 label(108,198,subtitle,26,false,muted)
 line(108,246,1812,246)
}
function arrow(x,y,w){
 line(x,y,x+w,y,muted,3)
 line(x+w-12,y-10,x+w,y,muted,3)
 line(x+w-12,y+10,x+w,y,muted,3)
}
tabs=[]
const ride=[
 ['Bfare',['Book a ride','Travel with Bfare'],'Get started','done'],
 ['Welcome',['Set a destination','Choose a ride','Meet your driver'],'Next','steps'],
 ['Sign in',['Phone number','Verification code'],'Continue','form'],
 ['Home',['Current location','Destination'],'Find a ride','map'],
 ['Choose ride',['Economy','Comfort','Premium'],'Confirm ride','radio'],
 ['Driver',['Driver details','Vehicle number'],'Call driver','map'],
 ['Payment',['Trip fare','Payment method','Total'],'Pay now','form'],
 ['Rating',['Rate your ride','Leave feedback'],'Submit','form'],
 ['Menu',['My trips','Payments','Settings','Help']],
 ['Chat',['Where are you?','At the main gate.'],'Message','chat'],
 ['Settings',['Notifications','Location','Privacy'],'Save','form'],
 ['Invite',['Invite a friend','Share your referral code'],'Share','done']
]
start(2880,1620)
label(154,168,'Ride booking and account',80)
ride.forEach((args,i)=>{
 const x=171+i%6*432,y=420+Math.floor(i/6)*601
 phone(x,y,.81,...args)
 label(x+119,y+561,args[0],29,true,ink,'middle')
})
await save('03-11')
start(2880,1620)
label(154,168,'Operations dashboard',80)
label(154,235,'Monitor demand, review trips and manage drivers',33,false,muted)
for(const i of [1,0]){
 group(i?1470:110,i?422:560,1.30)
 box(0,0,1000,610,15,white,ink,3)
 box(0,0,170,610,14,fog)
 label(22,54,'Bfare',27)
 ;['Overview','Trips','Drivers','Payments','Support','Settings'].forEach((n,j)=>label(22,113+j*49,n,18,j===i))
 label(209,60,i?'Trip records':'Overview',27)
 if(i){
 panel(208,88,752,'Recent trips',Array.from({length:7},(_,j)=>['Trip '+(2318-j),j%3?'Completed':'In progress']))
 }else{
 ;['Trips','Drivers','Revenue','Support'].forEach((n,j)=>{
 box(208+j*195,95,177,105)
 label(223+j*195,130,n,18,false)
 label(223+j*195,173,['1,284','312','$18,420','27'][j],26)
 })
 label(208,263,'Trips by day',21)
 line(210,543,951,543)
 ;[86,111,96,146,125,167,195,161,222,193,237,218,250].forEach((h,j)=>box(219+j*56,543-h,37,h,3,j===12?ink:edge,'none'))
 }
 end()
}
await save('03-12')
start(1920,1080)
heading('Resume builder','From account setup to a finished resume and job search')
const resume=[
 ['Welcome','Build a resume','Start'],['Create account','Name|Email|Password','Continue'],
 ['Verify email','Security code','Verify'],['Set password','Password|Confirm password','Save'],
 ['Your profile','Name|Role|Location|Contact','Next'],['Dashboard','My resume|Applications|Saved jobs'],
 ['Templates','Classic|Modern|Minimal','Choose'],['Editor','Summary|Experience|Education','Preview'],
 ['Job details','Company|Role|Requirements','Apply'],['Skills','Design|Research|Writing','Save'],
 ['Personal info','Name|Phone|Location'],['Menu','Resume|Jobs|Settings|Help'],
 ['Export','PDF|Share link','Download'],['Job search','Keywords|Location|Job type','Search'],
 ['Results','Designer|Researcher|Writer'],['Saved jobs','Designer|Writer']
]
resume.forEach(([n,fields,cta],i)=>phone(170+i%8*202,298+Math.floor(i/8)*389,.54,n,fields.split('|'),cta,'form'))
await save('01-2')

tabs=['Home','Calls','Chats','People','Me']
const communication=[
 [['Welcome',['GlowJoin','Calls and messages'],'Get started','done'],
 ['Phone number',['Country','Mobile number'],'Continue','form'],
 ['Verification',['Enter the code','Resend code'],'Verify','form'],
 ['Create profile',['Full name','Profile photo'],'Continue','form'],
 ['Permissions',['Contacts','Microphone','Camera'],'Allow access','form'],
 ['Home',['Recent calls','New message','Schedule a call']]],
 [['Contacts',['Sara Ahmed','Omar Ali','James Lee','Maya Ali'],'Start a call'],
 ['Calling',['Sara Ahmed','Connecting'],'Cancel','done'],
 ['In call',['Sara Ahmed','00:42'],'End call','done'],
 ['Call history',['Sara Ahmed|Outgoing','Omar Ali|Missed','James Lee|Incoming']],
 ['Chats',['Sara Ahmed|Hello','Omar Ali|See you soon','James Lee|Thanks'],'New chat'],
 ['Schedule a call',['Participants','Date','Time'],'Schedule','form']]
]
for(const [i,screens] of communication.entries()){
 start(1920,1080)
 heading(i?'Calls and chats':'Getting started',i?'Choose a contact, make a call, review history or schedule a conversation':'Verify a phone number, set up a profile and grant permissions')
 screens.forEach((args,j)=>{
 const x=106+j*301,y=290+j%2*161
 phone(x,y,.68,...args)
 if(j<5)arrow(x+218,596,66)
 label(x+100,y+485,args[0],23,true,ink,'middle')
 })
 await save('05-'+(i+2))
}

tabs=['Home','Services','Wallet','Alerts','Me']
const traffic=[
 ['Home',['Traffic alert|One outstanding fine','Services','Digital wallet'],'View fine'],
 ['Fine details',['Violation','Date and location','Amount due'],'Continue','form'],
 ['Payment',['Saved card','New card'],'Confirm payment','radio'],
 ['Under review',['Payment pending','Do not pay again'],'Check status','form']
]
const services=[
 traffic[0],['Services',['Traffic','Residency','Travel','Family']],
 ['Wallet',['Digital ID','Driving licence','Vehicle registration']],traffic[2]
]
for(const [i,screens] of [traffic,services].entries()){
 start(1920,1080)
 heading(i?'Core service screens':'Traffic fine payment',i?'Home, services, digital documents and payment':'From a traffic alert to a pending payment')
 screens.forEach((args,j)=>{
 const x=i?112+j*323:245+j*404
 phone(x,315,.96,...args)
 if(!i&&j<3)arrow(x+310,620,68)
 label(x+141,980,i?args[0]:['Find the alert','Review the amount','Confirm the method','Avoid a second payment'][j],21,true,ink,'middle')
 })
 if(i){
 box(1420,315,388,612,28,ink)
 label(1453,411,'1,000+',68,true,white)
 label(1453,460,'screens and states',29,true,white)
 ;['Traffic and parking','Residency and travel','Digital ID and licences','Payment outcomes','Family and alerts','English and Arabic'].forEach((t,j)=>label(1453,550+j*56,t,22,false,white))
 }
 await save('21-'+(5+i))
}
