{
const el=id=>document.getElementById(id),T=D.total,LAST=D.days.at(-1)[0]
const zhDate=s=>{const[y,m,d]=s.split('-');return`${y} 年 ${+m} 月 ${+d} 日`}
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
const svg=(w,h,body,attr='')=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" ${attr}>${body}</svg>`
const t=(x,y,s,str,o='')=>`<text class="sans" x="${n1(x)}" y="${n1(y)}" font-size="${n1(s)}" ${o}>${esc(str)}</text>`
const wrap=(s,w,max=2)=>{const out=[''];for(const k of s.match(/[\x21-\x7e]+|\s|[^\x00-\x7f]/g)||[]){if(wid(out.at(-1)+k)>w&&out.at(-1)&&!/^[，。、；：！？,.!?]/.test(k))out.push('');if(k.trim()||out.at(-1))out[out.length-1]+=k}if(out.length>max){out.length=max;out[max-1]=out[max-1].trimEnd()+'…'}return out}
const lines=(x,y,s,lh,arr,o='')=>arr.map((l,i)=>t(x,y+i*lh,s,l,o)).join('')
const I=`fill="${ink}"`,Q=`fill="${dim}"`,B='font-weight="700"',END='text-anchor="end"',MID='text-anchor="middle"'

/* ---------- the year sheet ---------- */
const Y26=MS.filter(m=>m>='2026'),Y25=MS.filter(m=>m<'2026')
const hitMark=(f,x,y,z,rot)=>`<g class="hit mk${f.fresh==1?' wait':''}" data-f="${f.i}" data-c="${INK[f.ink]}" tabindex="0" role="button" aria-label="${esc(f.n)}，${zhDate(f.s)}，打开分享卡"><g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${z})"><g class="ink">${mark(f)}</g></g></g>`
// up to six postmarks share the caption strip; April's nine take a second row over the empty meadow
function marksOn(m){const fs=friendsIn(m),n=fs.length,two=n>7,per=two?Math.ceil(n/2):n,z=two?.7:n>4?.66:.86,st=two?47:n>4?39:57;return fs.map((f,j)=>{const r=Math.floor(j/per),c=j%per,k=two&&r?n-per:per;return hitMark(f,SW-18-33*z-(k-1-c)*st,(two?r?262:217:251)+jit(f.i+30,1.5),z,jit(f.i+7,16))}).join('')}
const proof=(m)=>{const n=ND(m),ps=D.posts.filter(p=>p[0].startsWith(m));return`<rect x="7" y="7" width="160" height="94" rx="2" fill="#f1f5fa" stroke="#a9b4cc" stroke-dasharray="4 4"/><path d="M7 88H167" stroke="#a9b4cc"/>${ps.map(p=>{const X=18+(+p[0].slice(8)-1)/(n-1)*136;return`<path d="M${n1(X)} 88v-5M${n1(X-6)} 83h12l-6-9ZM${n1(X-5)} 77h10l-5-8Z" fill="#14806a" stroke="#f1f5fa"/>`}).join('')}${t(17,33,18,+m.slice(5)+' 月',`${B} ${I}`)}${t(17,52,14,`${D.commits[m]||0} 次提交`,Q)}`}
let cols=0
function sheet(force){const c=innerWidth<600?1:innerWidth<920?2:3;if(c==cols&&!force)return;cols=c;const p=c==1?20:26,w=c*SW+p*2,r=12/c,c5=c==1?2:c==2?4:6,kw=c*SW/c5,k=kw/174,h26=p+r*SH,r5=Math.ceil(6/c5),y5=h26+64,h=y5+r5*108*k+p
el('sheet').innerHTML=svg(w,h,`<rect width="${w}" height="${h}" rx="4" fill="#fff"/>${Y26.map((m,i)=>`<g class="hit mth" data-m="${m}" tabindex="0" role="button" aria-label="2026 年 ${+m.slice(5)} 月，看细节" transform="translate(${p+(i%c)*SW} ${p+Math.floor(i/c)*SH})"><rect width="${SW}" height="${SH}" fill="#fff"/>${stampM(m)}${marksOn(m)}</g>`).join('')}${perf(p,p,SW,SH,c,r,'var(--hole)')}
${t(p+4,y5-16,17,'2025',`${B} ${I}`)}${t(p+52,y5-16,14,c==1?'还没装统计，先留着底稿':'还没装统计，数不出人，先留着底稿。一棵树是一篇文章',Q)}${Y25.map((m,i)=>`<g transform="translate(${n1(p+(i%c5)*kw)} ${n1(y5+Math.floor(i/c5)*108*k)}) scale(${k.toFixed(3)})">${proof(m)}${friendsIn(m).map(f=>hitMark(f,134,60,.84,-10)).join('')}</g>`).join('')}`)
if(!still.matches&&!sheet.seen){sheet.seen=1;const ms=[...document.querySelectorAll('.mth')];ms.forEach(g=>g.classList.add('pre'));const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.replace('pre','grow');setTimeout(()=>e.target.classList.remove('grow'),3200)}),{threshold:.2});ms.forEach(g=>io.observe(g))}}

/* ---------- letters from everywhere: one envelope = 100 visitors ---------- */
const LET=100,zhName=c=>({CN:'中国',US:'美国',JP:'日本',SG:'新加坡',HK:'香港',AU:'澳大利亚',TW:'台湾',GB:'英国',KR:'韩国',DE:'德国',CA:'加拿大'})[c]||(()=>{try{return new Intl.DisplayNames(['zh-CN'],{type:'region'}).format(c)}catch{return c}})()
const topC=D.countries.slice(0,8),restC=D.countries.slice(8),OR=[...topC.map(c=>[zhName(c[0]),c[1]]),[`其余 ${restC.length} 个`,restC.reduce((a,c)=>a+c[1],0)]]
const LC=[['#fe6a4a','#fff3ec'],['#2d3272','#e9ecff'],['#7446b8','#f1eaff'],['#14806a','#e4f7ef'],['#e09a12','#fff5da'],['#2f7fc2','#e3f2ff'],['#b23a6b','#ffe8f0'],['#3f8f9c','#e2f5f7'],['#7d8499','#eff1f6']]
let lw=0
function letters(){const W=innerWidth<600?376:innerWidth<920?720:1096;if(W==lw)return;lw=W;const N=W==376?14:W==720?12:10,SX=20.5,SY=16,r=rng(11),SH2=N*SY+58;let x=2,row=0,o=''
OR.forEach(([n,v],i)=>{const k=Math.max(1,Math.round(v/LET)),w=Math.max(Math.ceil(k/N)*SX,wid(n)*16,wid(nf(v))*15),[a,p]=LC[i];if(x+w>W){x=2;row++}const b=row*SH2+N*SY+8;let g='';for(let j=0;j<k;j++)g+=`<g transform="translate(${n1(x+9+Math.floor(j/N)*SX)} ${n1(b-7-(j%N)*SY)}) rotate(${n1((r()-.5)*9)})"><rect x="-8.700" y="-6" width="17.400" height="12" rx="1.200" fill="${p}" stroke="${a}" stroke-width="1.200"/><path d="M-8.500-5.600 0 1.200 8.500-5.600" fill="none" stroke="${a}" stroke-width="1.200" stroke-linejoin="round"/></g>`
o+=`<g class="hit" data-u="${i}"><rect x="${n1(x)}" y="${row*SH2}" width="${n1(w)}" height="${SH2}" fill="transparent"/>${g}${t(x,b+21,15,n,`${B} fill="var(--fg)"`)}${t(x,b+39,14,nf(v),'fill="var(--mut)"')}</g>`;x+=w+16})
el('mail').innerHTML=svg(W,(row+1)*SH2,o)}

/* ---------- share cards: the day they arrived, with every visitor of that day drawn in ---------- */
function layout(f){const key=DAY[f.s]?f.s.slice(0,7):'solo',n=key=='solo'?1:DAY[f.s][1];return{key,n,c:SC[key]}}
function art(f,W,H,wide){const{key,n}=layout(f),k=Math.max(.8,Math.min(1.9,Math.sqrt(W*H*.7/n)/26))*({'2026-07':1.65,'2026-09':1.2,'2026-10':1.35}[key]||1),o={W,H,n,hero:f,card:1,k:key=='solo'?1:k,salt:f.i*97,hx:W*.5,hy:H*.47,hz:wide?.2:.24,ex:[]}
if(key=='2026-10')Object.assign(o,{sx:W/2,sy:H*(wide?.29:.28),sk:wide?1.35:1.75,hz:wide?.56:.52})
else if(key=='2026-12')Object.assign(o,{hz:.3,hy:mix(H*.3+14,H,.5)})
else if(key=='2026-05')Object.assign(o,{hz:.3,hy:H*(wide?.5:.46)})
else if(key=='2026-08')Object.assign(o,{hx:W*.4,hy:H*.42})
else if(key=='2026-09')Object.assign(o,{hx:W*.42,hy:H*.46})
else if(key=='solo')Object.assign(o,{hx:W*.6,hy:H*.36})
if(key!='2026-10'&&key!='solo')o.ex=[{r:key=='2026-12'?76:key=='2026-06'?88:key=='2026-05'?62:72,x:o.hx,y:o.hy},...(key=='2026-05'?[{x0:o.hx-30,x1:o.hx+30,y0:o.hy,y1:o.hy+130}]:[]),{x0:0,x1:W*(wide?.36:.36),y0:0,y1:H*(wide?.27:.2)}]
return scene(key,o)}
const story=f=>{const{key,n,c}=layout(f);return key=='solo'?'那时网站还没装统计，雪地里只画得出第一位朋友。':`画里的 ${nf(n)} ${c.word}，就是那天来过的 ${nf(n)} 位访客。`}
const VARS=`svg{--latin:"Barlow Condensed","Avenir Next Condensed","Arial Narrow",sans-serif;--sans:Satoshi,"PingFang SC","Noto Sans SC",sans-serif}`
let sel=F[25],tall=true
function card(f,p){const{c}=layout(f),no=String(f.i+1),pm=(x,y,s)=>`<g class="pm" data-c="${INK[f.ink]}"><g transform="translate(${x} ${y}) rotate(-13) scale(${s})"><g class="ink">${mark(f)}</g></g></g>`
const onPic=(x,y,s)=>t(x,y,s,'Joye Blog',`${B} fill="${c.tx}"`)+t(x,y+s*1.25,s*.78,`第 ${no} 位朋友`,`font-weight="500" fill="${c.tx}"`)
if(p){const S=2.2,nm=fit(f.n,600,100)
return`<rect width="1080" height="1440" fill="${c.deep}"/><rect x="40" y="40" width="1000" height="1360" fill="#fff"/>${perf(40,40,1000,1360,1,1,c.deep,40,13)}<g transform="translate(88 88) scale(${S})">${art(f,411,418)}</g>${onPic(122,152,40)}${t(90,1118,nm,f.n,`${B} ${I} letter-spacing="-1"`)}${lines(92,1176,34,46,wrap(f.intro||'刚刚抵达',21),Q)}${t(92,1290,30,f.h,`${B} ${I}`)}${(s=>t(92,1336,fit(s,724,24),s,Q))(`${dot(f.s)} 抵达。`+story(f))}${jojo(862,1166,120)}${t(922,1336,22,'joyehuang.me',`${MID} ${B} ${I}`)}${pm(838,1000,4.3)}`}
const nm=fit(f.n,400,66),iw=wrap(f.intro||'刚刚抵达',16,9),long=iw.length>2||iw.length==2&&wid(iw[1])<4
return`<rect width="1200" height="630" fill="${c.deep}"/><rect x="24" y="23" width="1152" height="584" fill="#fff"/>${perf(24,23,1152,584,1,1,c.deep,32,10)}<g transform="translate(58 57) scale(1.72)">${art(f,366,300,1)}</g>${onPic(82,102,29)}${t(726,128,nm,f.n,`${B} ${I} letter-spacing="-.5"`)}${(long?lines(728,168,21,29,wrap(f.intro,20),Q):lines(728,172,25,35,wrap(f.intro||'刚刚抵达',16),Q))}${t(728,256,24,f.h,`${B} ${I}`)}${t(728,306,21,`${dot(f.s)} 抵达。`,Q)}${lines(728,336,21,30,story(f).split(/(?<=，)/),Q)}${jojo(1010,436,100)}${t(1060,566,20,'joyehuang.me',`${MID} ${B} ${I}`)}${pm(756,492,2.9)}`}
const cardSvg=(f=sel,p=tall,font)=>{const[w,h]=p?[1080,1440]:[1200,630];return svg(w,h,DEFS.replace('id="ink"','id="inkc"')+`<style>${font?`@font-face{font-family:Satoshi;src:url(${SATOSHI});font-weight:300 900}`:''}${VARS}${SVGCSS}</style>`+card(f,p).replaceAll('url(#ink)','url(#inkc)'),`width="${w}" height="${h}"`)}

/* ---------- the stamper: drop, press, leave ink, lift ---------- */
const tool=Object.assign(document.createElement('div'),{id:'stamper',innerHTML:STAMPER,ariaHidden:'true'});let run=0
async function press(g,hostEl,fast){const me=++run,k=g.querySelector('.ink'),a=k.getBoundingClientRect(),h=hostEl.getBoundingClientRect(),x=a.left+a.width/2-h.left+hostEl.scrollLeft,y=a.top+a.height/2-h.top+hostEl.scrollTop,z=Math.max(.36,Math.min(1.9,a.width/132*1.02)),d=fast?800:1050,at=(dx,dy,r,s=1)=>`translate(${dx}px,${dy}px) rotate(${r}deg) scale(${z*s})`
hostEl.append(tool);tool.style.cssText=`display:block;left:${x-75}px;top:${y-194}px;--c:${g.dataset.c}`
const an=tool.animate([{transform:at(46,-150*z,10),opacity:0,easing:'ease-out'},{transform:at(0,-115*z,5),opacity:1,offset:.34,easing:'cubic-bezier(.55,0,.9,.5)'},{transform:at(0,0,0),offset:.52},{transform:at(0,3,0,.97),offset:.64,easing:'ease-out'},{transform:at(0,-80*z,-3),opacity:0}],{duration:d,fill:'forwards'})
const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(d*.52);if(me==run){hostEl.firstElementChild.animate([{transform:'translateY(0)'},{transform:'translateY(5px)'},{transform:'translateY(0)'}],{duration:190,easing:'ease-out'});await wait(d*.1)}
g.classList.remove('wait');k.animate([{opacity:.3,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],{duration:180,easing:'ease-out'});await an.finished.catch(()=>{});an.cancel();if(me==run)tool.style.display='none'}

/* ---------- dialogs ---------- */
const dlg=el('share')
function openCard(f=sel,stampIt=true){sel=f;dlg.className=tall?'':'wide';el('card').innerHTML=cardSvg()
el('side').innerHTML=`<h2>${esc(f.n)}</h2><p>${esc(f.intro)}</p><dl><div><dt>相识</dt><dd>${zhDate(f.s)}，第 ${f.i+1} 位</dd></div>${f.note&&!/^通过友链申请/.test(f.note)?`<div><dt>Joye 说</dt><dd>${esc(f.note)}</dd></div>`:''}${f.fresh?'':`<div><dt>网站</dt><dd><a href="${esc(f.u)}">${esc(f.h)}</a></dd></div>`}</dl><h3>分享卡</h3><div class="seg" role="group" aria-label="卡片比例"><button data-tall="1" aria-pressed="${tall}">竖版</button><button data-tall="0" aria-pressed="${!tall}">横版</button></div><p class="cc" id="cc">我的邮戳盖在了 Joye Blog 的邮票上，第 ${f.i+1} 枚。${esc(story(f))}我的站：${esc(f.u)}，盖章的地方：https://www.joyehuang.me/links</p><div class="acts"><button class="go" id="save">保存图片</button><button class="ghost" id="copy">复制文案</button></div><p id="msg" role="status"></p>`
if(!dlg.open)dlg.showModal();dlg.scrollTop=0
if(stampIt&&!still.matches){const g=el('card').querySelector('.pm');g.classList.add('wait');setTimeout(()=>g.isConnected&&press(g,el('card')),260)}}
let focusM=null
function month(m){const h=D.months[m],ps=D.posts.filter(p=>p[0].startsWith(m)),fs=friendsIn(m),tp=D.top[m];focusM=m;dlg.className='wide mon';el('card').innerHTML=svg(PW,PH,scene(m))+`<p id="day" aria-live="polite">${h?'点一下或指向画里的任意一天':''}</p>`
el('side').innerHTML=`<h2>${m.slice(0,4)} 年 ${+m.slice(5)} 月</h2><p>${h?`画了 ${nf(COUNT(m))} ${SC[m].word}，每${SC[m].word[0]}是 ${PER} 位访客。越靠右，来得越晚。`:'统计是 2 月 11 日装上的，这个月有没有人来，已经没法知道了。'}</p><dl>${h?`<div><dt>访客</dt><dd>${nf(h[0])} 位，浏览 ${nf(h[1])} 次</dd></div>`:''}${tp?`<div><dt>最多人读</dt><dd>${esc(tp[0])}</dd></div>`:''}${ps.length?`<div><dt>发文</dt><dd>${ps.map(p=>esc(p[1])).join('<br>')}</dd></div>`:''}<div><dt>来的朋友</dt><dd>${fs.length?fs.map(f=>`<button class="lnk" data-f="${f.i}">${esc(f.n)}</button>`).join(''):'这个月没有'}</dd></div></dl>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
// point at the picture: that day's visitors stay lit, the rest step back
function pickDay(e){if(!dlg.open||!dlg.classList.contains('mon'))return;const s=el('card').querySelector('svg'),b=s.getBoundingClientRect(),inn=e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom;if(!inn||!D.months[focusM]){s.classList.remove('focus');return}
const x=(e.clientX-b.left)/b.width*PW,n=+(e.target.closest?.('.d')?.dataset.n||Math.max(1,Math.min(ND(focusM),Math.round((x-14)/(PW-28)*ND(focusM)+.5)))),iso=`${focusM}-${String(n).padStart(2,'0')}`,d=DAY[iso],ps=D.posts.filter(p=>p[0]==iso),fs=F.filter(f=>f.s==iso)
s.classList.add('focus');s.querySelectorAll('.d').forEach(g=>g.classList.toggle('on',g.dataset.n==n));el('day').textContent=`${+focusM.slice(5)} 月 ${n} 日，`+(d?`${nf(d[1])} 位访客`:iso>LAST?'还没到':'还没装统计')+(ps.length?`，发了《${ps[0][1]}》`:'')+(fs.length?`，${fs.map(f=>f.n).join('、')} 来了`:'')}
async function save(){const[w,h]=tall?[1080,1440]:[1200,630],im=new Image(),u=URL.createObjectURL(new Blob([cardSvg(sel,tall,1)],{type:'image/svg+xml'}));try{im.src=u;await im.decode();await new Promise(r=>setTimeout(r,120));const c=Object.assign(document.createElement('canvas'),{width:w,height:h});c.getContext('2d').drawImage(im,0,0);const b=await new Promise(r=>c.toBlob(r,'image/png')),name=`joyeblog-stamp-${sel.i+1}.png`
if(window.claude?.use){const d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:name,data:b})}else Object.assign(document.createElement('a'),{href:URL.createObjectURL(b),download:name}).click()
el('msg').textContent='图片已保存'}catch{el('msg').textContent='这里存不了图，可以直接截图'}finally{URL.revokeObjectURL(u)}}

/* ---------- events ---------- */
el('defs').innerHTML=svg(0,0,DEFS,'width="0" height="0" style="position:absolute"')
document.head.append(Object.assign(document.createElement('style'),{textContent:SVGCSS}))
el('key').innerHTML=[[17,31,1.5,umbrella(rng(3),'#fe6a4a')],[17,12,1.05,kite('#2d3272','#6fb9ec')],[17,31,1.75,tulip('#e8385c','#ff6d86')],[17,22,1.1,balloon('#fe6a4a','#ffdcc9','#5b3522')],[17,18,2.1,parasol(5.6,'#fff','#fe6a4a')],[17,18,1.5,lantern('#ff8438')],[17,24,2,fan(rng(8))]].map(([x,y,s,b])=>svg(34,34,at(x,y,s,b),'width="34" height="34"')).join('')
const tip=el('tip')
const tell=e=>{const g=e.target.closest?.('[data-f],[data-u],[data-m]');if(!g||g.tagName=='BUTTON'||dlg.open||e.pointerType=='touch'&&e.type!='click'){tip.style.opacity=0;return}const d=g.dataset;let a,b
if(d.f){const f=F[d.f];a=f.n;b=`${zhDate(f.s)} 来的，点开看分享卡`}else if(d.u){const[n,v]=OR[d.u];a=n+(d.u==topC.length?'国家和地区':'');b=`${nf(v)} 位访客，${Math.max(1,Math.round(v/LET))} 封信`}else{const h=D.months[d.m];a=h?`${nf(h[0])} 位访客`:'还没装统计';b=h?`${nf(COUNT(d.m))} ${SC[d.m].word} × ${PER}，点开看每一天`:'2 月 11 日才装上'}
tip.innerHTML=`<b>${esc(a)}</b>${esc(b)}`;tip.style.opacity=1;const r=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-r.width-8,e.clientX+14))+'px';tip.style.top=(e.clientY+r.height+26>innerHeight?e.clientY-r.height-12:e.clientY+16)+'px'}
addEventListener('pointermove',e=>{tell(e);pickDay(e)});addEventListener('scroll',()=>tip.style.opacity=0,{passive:true})
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b
if(b=q('[data-tall]')){tall=b.dataset.tall=='1';return openCard(sel,false)}
if(q('#save'))return save()
if(q('#copy')){navigator.clipboard?.writeText(el('cc').textContent).then(()=>el('msg').textContent='文案已复制',()=>el('msg').textContent='复制失败，请手动选中文字');return}
if(q('.x')||e.target==dlg)return dlg.close()
if(b=q('[data-f]')){tip.style.opacity=0;return openCard(F[b.dataset.f])}
if(b=q('[data-m]')){tip.style.opacity=0;return month(b.dataset.m)}
if(q('[data-u]'))return tell(e)
pickDay(e)})
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches?.('g.hit')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}})
el('try').addEventListener('submit',async e=>{e.preventDefault();const n=el('tn').value.trim()||'新朋友',h=host(el('tu').value.trim()||'example.com');F.length=26;const d=today(),f={i:26,n,u:'https://'+h,h,intro:el('ti').value.trim(),s:DAY[d]?d:LAST,note:'',m:null,ink:'blue',fresh:1};F.push(f);sheet(1)
const g=document.querySelector('#sheet .wait');g.scrollIntoView({block:'center',behavior:still.matches?'auto':'smooth'});if(still.matches)g.classList.remove('wait');else{await new Promise(r=>setTimeout(r,650));await press(g,el('sheet'));await new Promise(r=>setTimeout(r,450))}f.fresh=2;openCard(f,false)})
addEventListener('resize',()=>{sheet();letters()})
sheet(1);letters()
window.__card=cardSvg;window.__F=F
}
