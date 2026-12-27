import {Home,ShoppingBag,Heart,Headphones,Watch,Shirt,Lamp,Speaker,Backpack,Package,Gift,Truck,Star,MapPin,Wallet} from 'lucide-react'

export default function commerce({s,t,update,go,act,row,choose,field,hero,done,fail}){
 const products=[
  [Headphones,t('Studio headphones','سماعات استوديو'),129,'#7654bb'],
  [Watch,t('Sport watch','ساعة رياضية'),89,'#147665'],
  [Shirt,t('Cotton tee','قميص قطني'),55,'#c6753c'],
  [Lamp,t('Desk lamp','مصباح مكتب'),65,'#436db0'],
  [Speaker,t('Mini speaker','مكبر صوت'),75,'#a34d68'],
  [Backpack,t('Day pack','حقيبة ظهر'),99,'#6f7987']]
 const id=s.product||0
 const [Icon,name,price,color]=products[id]
 const saved=s.saved||[]
 const bag=s.bag||{}
 const orders=s.orders||[]
 const selected=s.selected||0
 const order=orders[selected]
 const count=Object.values(bag).reduce((a,b)=>a+b,0)
 const sub=Object.entries(bag).reduce((sum,[key,n])=>sum+n*products[key.split('-')[0]][2],0)
 const fee=s.speed?15:0
 const amount=sub+fee-(s.discount?sub*.1:0)
 const q=n=>'QAR '+n.toFixed(2)
 const toggle=i=>update({saved:saved.includes(i)?saved.filter(k=>k!==i):[...saved,i]})
 const change=(key,n)=>{
   const next={...bag}
   if(n<1)delete next[key]
   else next[key]=Math.min(n,10)
   update({bag:next,...(!Object.keys(next).length?{discount:false,coupon:''}:{})})
 }
 const save=t('Saved','المفضلة'),cart=t('Bag','السلة'),shop=t('Shop','المتجر'),history=t('Orders','الطلبات')
 const open=i=>go('product',{product:i,option:0})
 const options=i=>i===2?['S','M','L']:[t('Black','أسود'),t('White','أبيض'),t('Blue','أزرق')]
 const grid=list=><div className="dx-grid">{list.map(i=>{
 const [Art,label,cost,tint]=products[i]
 return <article key={i} style={{'--tint':tint}}><button onClick={()=>open(i)}><Art/>{label}<small>{q(cost)}</small></button>
 <button aria-label={save+' '+label} aria-pressed={saved.includes(i)} onClick={()=>toggle(i)}><Heart/></button></article>
 })}</div>
 const lines=(items,edit=false)=>Object.entries(items).map(([key,n])=>{
 const [i,opt]=key.split('-')
 const [Art,label,cost]=products[i]
 return <section key={key}><Art/> {label} · {options(+i)[opt]}<p>{n} × {q(cost)}</p>
 {edit&&<div className="dx-choices"><button onClick={()=>change(key,n-1)}>−</button><button disabled={n===10} onClick={()=>change(key,n+1)}>+</button></div>}</section>
 })
 const results=products.map((_,i)=>i).filter(i=>products[i][1].toLowerCase().includes((s.query||'').toLowerCase())&&(!s.filter||products[i][2]<90))
 if(s.sort)results.sort((a,b)=>products[a][2]-products[b][2])
 const summary=<section><p>{t('Items','المنتجات')} · {q(sub)}</p><p>{t('Delivery','التوصيل')} · {q(fee)}</p>{s.discount&&<p>− {q(sub*.1)}</p>}<h3>{t('Total','الإجمالي')} · {q(amount)}</h3></section>
 const stages=[t('Confirmed','تم التأكيد'),t('Shipped','تم الشحن'),t('Delivered','تم التسليم'),t('Cancelled','ملغي'),t('Return requested','طلب إرجاع'),t('Refund issued','تم الاسترداد')]
 const status=n=>go('track',{orders:orders.map((o,i)=>i===selected?{...o,status:n}:o)},true)
 const sample={'0-0':1,'2-1':1}
 const checkout={bag:sample,discount:false,coupon:'',speed:0}
 const mock=n=>({orders:[{items:sample,status:n,total:184,address:'West Bay'},...orders],selected:0})
 const address=s.address?.trim()||'West Bay · Doha'
 const key=id+'-'+(s.option||0)
 const submit=()=>go('success',{orders:[{items:bag,status:0,total:amount,address},...orders],selected:0,bag:{},discount:false,coupon:'',points:(s.points||0)+10},true)
 const tracking=t('Track order','تتبع الطلب')
 return {
 nav:[['home',Home,shop],['saved',Heart,save],['bag',ShoppingBag,cart+(count?' · '+count:'')],['orders',Package,history],['rewards',Gift,t('Rewards','المكافآت')]],
 examples:[[t('Search and filter','البحث والفلترة'),'home'],[t('Choose size','اختر المقاس'),'product',{product:2,option:1}],[t('Sold out','نفد المخزون'),'product',{product:5}],[t('Empty bag','سلة فارغة'),'bag',{bag:{},discount:false,coupon:''}],[t('Apply coupon','رمز الخصم'),'bag',checkout],[t('Express delivery','توصيل سريع'),'delivery',{...checkout,speed:1}],[t('Payment declined','رفض الدفع'),'failed',checkout],[tracking,'track',mock(0)],[t('Return items','إرجاع المنتجات'),'return',mock(2)],[t('Refund status','حالة الاسترداد'),'track',mock(4)]],
 views:{
 home:<>{hero(ShoppingBag,'PACHA PICKS',t('Made for your day','اختيارات يومية'),t('10% off with PACHA10','خصم ١٠٪ مع PACHA10'))}{field('query',t('Search','بحث'),t('Search products','ابحث عن منتج'))}{choose('filter',[t('All items','الكل'),t('Under QAR 90','أقل من ٩٠ ر.ق')])}{choose('sort',[t('Featured','مميز'),t('Lowest price','الأقل سعراً')])}{results.length?grid(results):act(t('Clear search','مسح البحث'),()=>update({query:'',filter:0}))}</>,
 product:<><div className="dx-art" style={{'--tint':color}}><Icon/></div><h2>{name}</h2><h3>{q(price)}</h3>{choose('option',options(id))}
 {id===5?<><p>{t('Out of stock','نفد المخزون')}</p>{act(s.alert?t('Remove alert','حذف التنبيه'):t('Notify me','نبّهني'),()=>update({alert:!s.alert}))}</>:act(t('Add to bag','أضف للسلة'),()=>go('bag',{bag:{...bag,[key]:(bag[key]||0)+1}}),false,bag[key]>=10)}
 {act(saved.includes(id)?t('Remove from saved','إزالة من المفضلة'):t('Save for later','حفظ لوقت لاحق'),()=>toggle(id),true)}
 {row(Star,t('Reviews','التقييمات'),s.reviews?.[id]||'4.8 ★','review')}</>,
 review:<><h2>{name}</h2>{choose('stars',['1','2','3','4','5'],4)}{field('comment',t('Sample review','تقييم تجريبي'))}{act(t('Save review','حفظ التقييم'),()=>go('product',{reviews:{...s.reviews,[id]:((s.stars??4)+1)+' ★ '+(s.comment||'')},comment:''}))}</>,
 saved:<><h2>{save}</h2>{saved.length?grid(saved):<><p>{t('Tap a heart to save an item.','اضغط على القلب للحفظ.')}</p>{act(shop,'home')}</>}</>,
 bag:<><h2>{cart}</h2>{!count?<><p>{t('Your bag is empty.','سلتك فارغة.')}</p>{act(shop,'home')}</>:<>{lines(bag,true)}{!s.discount&&field('coupon',t('Coupon','قسيمة'),'PACHA10')}{act(s.discount?t('Remove coupon','حذف الرمز'):t('Apply coupon','تطبيق الخصم'),()=>s.discount?update({discount:false,coupon:''}):s.coupon?.trim().toUpperCase()==='PACHA10'?update({discount:true}):fail(t('Try PACHA10.','جرّب PACHA10.')),true)}{summary}{act(t('Checkout','الدفع'),'delivery')}</>}</>,
 delivery:<><h2>{t('Delivery','التوصيل')}</h2>{field('address',t('Sample address','عنوان تجريبي'),'West Bay · Doha')}{choose('speed',[t('Standard · Free','عادي · مجاني'),t('Express · 15','سريع · ١٥')])}{summary}{act(t('Payment','الدفع'),'payment')}</>,
 payment:<>{row(MapPin,address,t('Change address','تعديل العنوان'),'delivery')}{choose('pay',['Apple Pay','Visa • 4242','Cash'])}{summary}{act(t('Place demo order','طلب تجريبي'),submit,false,!count)}{s.pay!==2&&act(t('Simulate decline','محاكاة الرفض'),'failed',true)}</>,
 failed:<>{hero(Wallet,t('Payment declined','رفض الدفع'),q(amount),t('Your bag is saved.','السلة محفوظة.'))}{act(t('Change payment','تغيير الدفع'),'payment')}</>,
 success:done(t('Order placed','تم الطلب'),'+10 '+t('points','نقاط'),act(tracking,'track')),
 orders:<><h2>{history}</h2>{orders.length?orders.map((o,i)=><div key={i}>{row(Package,'#'+(orders.length-i+400)+' · '+stages[o.status],q(o.total),()=>go('track',{selected:i}))}</div>):act(shop,'home')}</>,
 track:order&&<>{hero(Truck,order.address,stages[order.status],q(order.total))}{lines(order.items)}
 {order.status<2&&act(t('Advance shipment','تحديث الشحنة'),()=>status(order.status+1))}
 {order.status===0&&act(t('Cancel order','إلغاء الطلب'),()=>status(3),true)}
 {order.status===2&&act(t('Request return','طلب إرجاع'),'return')}
 {order.status===4&&act(t('Demo · issue refund','تجربة · رد المبلغ'),()=>status(5))}</>,
 return:<><h2>{t('Return request','طلب الإرجاع')}</h2>{choose('reason',[t('Wrong size','مقاس خاطئ'),t('Damaged','تالف')])}{choose('method',[t('Pickup','استلام'),t('Drop off','تسليم')])}{act(t('Submit request','تقديم الطلب'),()=>status(4))}</>,
 rewards:<>{hero(Gift,'Pacha',(s.points||0)+' '+t('points','نقطة'),t('Earn 10 points per order.','اكسب ١٠ نقاط لكل طلب.'))}{act(t('Redeem 10 points for 10% off','استبدل ١٠ نقاط بخصم ١٠٪'),()=>go('bag',{discount:true,points:s.points-10}),false,!count||!s.points||s.discount)}<p>{t('Add items to your bag before redeeming.','أضف منتجات قبل الاستبدال.')}</p></>
 }}
}
