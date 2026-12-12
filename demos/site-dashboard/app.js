{
const el=id=>document.getElementById(id),T=D.total,LAST=D.days.at(-1)[0],PEAK=D.days.reduce((a,b)=>b[2]>a[2]?b:a),zhName=c=>{try{return new Intl.DisplayNames(['zh-CN'],{type:'region'}).format(c)}catch{return c}}
const postDays=D.posts.reduce((o,p)=>((o[p[0]]??=[]).push(p),o),{}),came=d=>F.filter(f=>f.s==d)
const zhDate=s=>{const[y,m,d]=s.split('-');return`${y} 年 ${+m} 月 ${+d} 日`}
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
const svg=(w,h,body,attr='')=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" ${attr}>${body}</svg>`
const t=(x,y,s,str,o='')=>`<text class="sans" x="${x}" y="${y}" font-size="${s}" ${o}>${esc(str)}</text>`
const wrap=(s,w,max=2,tight)=>{const out=[''];for(const k of s.match(/[\x21-\x7e]+|\s|[^\x00-\x7f]/g)||[]){if(wid(out.at(-1)+k)>w&&out.at(-1))out.push('');if(k.trim()||out.at(-1))out[out.length-1]+=k}if(out.length==2&&wid(out[1])<w*.2&&!tight)return wrap(s,w*.74,max,1);if(out.length>max){out.length=max;out[max-1]=out[max-1].trimEnd()+'…'}return out}
const lines=(x,y,s,lh,arr,o='')=>arr.map((l,i)=>t(x,y+i*lh,s,l,o)).join('')
const I=`fill="${ink}"`,Q=`fill="${dim}"`,B='font-weight="700"',END='text-anchor="end"',MID='text-anchor="middle"'

/* ---------- passport pages, 440 x 625 each ---------- */
const head=(a,b)=>t(34,52,22,a,`${B} ${I}`)+(b?t(34,74,13.5,b,Q):'')
const COVER='#7cc3f2'
const rest=D.countries.slice(7),UNIT=500
const unit=[...D.countries.slice(0,7),['+'+rest.length,rest.reduce((a,c)=>a+c[1],0),rest.reduce((a,c)=>a+c[2],0)]].map((c,i)=>({c:c[0],v:c[1],p:c[2],k:i,n:Math.max(1,Math.round(c[1]/UNIT))}))
const UC=['#d63f27','#2d3272','#7446b8','#11806a','#b4590c','#1f6fb5','#a03472','#565c86']
const ushape=['<circle r="22"/><circle r="18.500" stroke-width=".8"/>','<rect x="-23" y="-16" width="46" height="32" rx="3"/>','<path d="M-22 0-11-19H11L22 0 11 19H-11Z"/>','<ellipse rx="24" ry="17"/>','<path d="M-9-21H9L21-9V9L9 21H-9L-21 9V-9Z"/>','<path d="M0-25 25 0 0 25-25 0Z"/>','<path d="M-19 19V-3A19 19 0 0 1 19-3V19Z"/>','<circle r="21" stroke-dasharray="4 3"/>']
const VP=[[122,178,-9],[320,212,7],[118,342,6],[318,388,-10],[170,514,-5]],VK=['dawn','noon','dusk'],seen=new Set()
const PG={
cover:()=>svg(440,625,`<rect width="440" height="625" fill="${COVER}"/>${finger(330,470,330,'#fff',1.5,.42)}<rect width="14" height="625" fill="#5aa9de"/>${t(44,74,34,'Joye Blog',`${B} ${I} letter-spacing="-.5"`)}${jojo(112,176,216)}${t(44,536,40,'护照',`${B} ${I} letter-spacing="4"`)}${t(44,572,21,'Passport',`${I} font-weight="500"`)}<g fill="none" stroke="${ink}" stroke-width="2.200"><rect x="354" y="546" width="42" height="27" rx="4"/><circle cx="375" cy="559.500" r="6.500"/><path d="M354 559.500h14.500M381.500 559.500H396"/></g>`,'data-go="1" style="cursor:pointer"'),
bio:()=>{const pad=s=>(s+'<'.repeat(44)).slice(0,36),m=[pad('P<WEBJOYE<BLOG<<JOYEHUANG<ME'),pad(`${String(D.ncommits).padStart(6,'0')}WEB250704V${T.visitors}P${T.pageviews}C${D.countries.length}F${D.friends.length}`)]
const f=(y,l,v,s=18)=>t(208,y,12.5,l,Q)+t(208,y+s+3,s,v,`${B} ${I}`)
return svg(440,625,`${land('day')}${head('护照','Passport')}${t(406,52,17,'No. '+String(D.ncommits).padStart(6,'0'),`${B} ${END} fill="#d63f27"`)}${t(406,74,13,'第 506 次提交时签发',`${END} ${Q}`)}
<clipPath id="ph"><rect x="34" y="100" width="150" height="186" rx="10"/></clipPath><image href="${AVATAR}" x="16" y="100" width="186" height="186" clip-path="url(#ph)" preserveAspectRatio="xMidYMid slice"/><rect x="34" y="100" width="150" height="186" rx="10" fill="none" stroke="#fff" stroke-width="3"/>${jojo(130,240,58)}
${f(114,'姓名 Name','Joye Blog',24)}${f(164,'住址 Address','www.joyehuang.me')}${f(210,'出生日期 Date of birth','2025.07.04')}${f(256,'已发文章 Posts',`${D.posts.length} 篇`)}
<rect x="22" y="312" width="396" height="196" rx="14" fill="#fff" opacity=".72"/>${[[40,'访客',T.visitors,0],[236,'浏览',T.pageviews,0],[40,'来自国家和地区',D.countries.length,1],[236,'盖过章的朋友',D.friends.length,1]].map(([x,l,v,r])=>t(x,340+r*84,13.5,l,Q)+t(x-2,384+r*84,44,nf(v),`${B} ${I} letter-spacing="-1.500"`)).join('')}${t(40,496,12.5,'访客与浏览从 2026 年 2 月 11 日装上统计起算',Q)}
<rect y="532" width="440" height="93" fill="#fff" opacity=".9"/><g class="ocr" ${I} font-size="17">${m.map((s,i)=>`<text x="28" y="${570+i*29}" textLength="384" lengthAdjust="spacing">${esc(s)}</text>`).join('')}</g>`)},
lands:()=>{let i=0;return svg(440,625,`${land('day',1)}<rect width="440" height="625" fill="#fff" opacity=".35"/>${head('入境章',`每枚章代表 ${UNIT} 位访客，共 ${D.countries.length} 个国家和地区`)}${unit.map(u=>Array.from({length:u.n},()=>{const x=47+(i%8)*49.5+jit(i,5),y=120+Math.floor(i/8)*52.5+jit(i+99,5),r=jit(i+50,17);i++;return`<g class="vs hit" data-u="${u.k}" style="--c:${UC[u.k]};stroke-width:2" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})"><circle r="25" stroke="none" fill="transparent"/>${ushape[u.k]}<text y="7" text-anchor="middle" font-size="${u.k==7?17:20}" font-weight="700">${u.c}</text></g>`}).join('')).join('')}`)},
// the page is held up to a lamp: every hole samples one light field that follows the pointer
holes:side=>{const X=d=>d<16?86+(d-1)*23.6:30+(d-16)*25,mo=MS.filter(m=>D.months[m]),gl=side?'lampR':'lampL',lx=X(6)-(side?440:0),ly=124+5*44;return svg(440,625,`<defs><radialGradient id="${gl}" class="lamp" data-o="${side?440:0}" gradientUnits="userSpaceOnUse" cx="${lx}" cy="${ly}" r="300"><stop stop-color="#fffdf2"/><stop offset=".35" stop-color="#ffe7a8"/><stop offset="1" stop-color="#9fd6f5"/></radialGradient><radialGradient id="${gl}b" class="lamp" data-o="${side?440:0}" gradientUnits="userSpaceOnUse" cx="${lx}" cy="${ly}" r="230"><stop stop-color="#5d68c4"/><stop offset="1" stop-color="#2d3272"/></radialGradient></defs><rect width="440" height="625" fill="url(#${gl}b)"/>
${side?t(406,52,13.5,`最亮的孔是 7 月 6 日，${nf(PEAK[2])} 次浏览`,`${END} fill="#fff"`)+`<g font-size="13.500">${t(406,74,13.5,'珊瑚点发了文章　薄荷点来了朋友',`${END} fill="#d6f3ea"`)}</g>`:t(34,52,22,'打孔日历',`${B} fill="#fff"`)+t(34,74,13.5,'一天一个孔，浏览越多孔越大。光标或手指移到哪，灯就照到哪','fill="#d6e4ff"')}
${mo.map((m,r)=>{const y=124+r*44;return(side?'':t(28,y+1,17,+m.slice(5)+' 月',`${B} fill="#fff"`)+t(28,y+16,12.5,nf(D.months[m][1]),'fill="#c3cdf5"'))+D.days.filter(d=>d[0].startsWith(m)&&(+d[0].slice(8)>15)==!!side).map(d=>{const x=X(+d[0].slice(8)),R=2.4+10.4*Math.sqrt(d[2]/PEAKV),p=postDays[d[0]],c=came(d[0]).length;return`<g class="hit" data-d="${d[0]}"><rect x="${x-12}" y="${y-20}" width="24" height="42" fill="transparent"/><circle cx="${x}" cy="${y}" r="${(R*1.45).toFixed(1)}" fill="#ffe7a8" opacity=".13"/><circle cx="${x}" cy="${y}" r="${R.toFixed(1)}" fill="#12163f"/><circle cx="${(x+R*.1).toFixed(1)}" cy="${(y+R*.12).toFixed(1)}" r="${(R*.85).toFixed(1)}" fill="url(#${gl})"/><circle cx="${x}" cy="${y}" r="${(R+.6).toFixed(1)}" fill="none" stroke="#7d88da" stroke-width="1" opacity=".7"/>${p?`<circle cx="${x-(c?5:0)}" cy="${y+18}" r="3.400" fill="#fe6a4a"/>`:''}${c?`<circle cx="${x+(p?5:0)}" cy="${y+18}" r="3.400" fill="#7fe3c4"/>`:''}</g>`}).join('')}).join('')}`)},
visas:n=>{const fs=F.slice(n*5,n*5+5),wait=!still.matches&&!seen.has(Math.floor(n/2));return svg(440,625,`${land(VK[Math.floor(n/2)],n%2)}<rect width="440" height="625" fill="#fff" opacity=".2"/>${head('签证',fs.length?[...new Set([fs[0].s,fs.at(-1).s].map(dot))].join(' 至 '):'')}${t(406,52,15,`${n+1} / 6`,`${B} ${END} ${Q}`)}${fs.map((f,j)=>{const[x,y,r]=VP[j],s=f.i%6==1?1.16:1.22;return`<g class="hit visa${wait||f.fresh?' wait':''}" data-f="${f.i}" data-c="${INK[f.ink]}" tabindex="0" role="button" aria-label="${esc(f.n)}，${zhDate(f.s)}，打开分享卡"><g transform="translate(${(x+jit(f.i,8)).toFixed(1)} ${(y+jit(f.i+40,8)).toFixed(1)}) rotate(${(r+jit(f.i+9,6)).toFixed(1)}) scale(${s})"><rect x="-80" y="-60" width="160" height="120" fill="transparent"/><g class="ink" filter="url(#ink)">${visa(f)}</g></g></g>`}).join('')}${n==5&&F.length==26?`<g class="hit" data-try="1"><rect x="222" y="118" width="186" height="168" rx="14" fill="#fff" fill-opacity=".5" stroke="${ink}" stroke-width="1.600" stroke-dasharray="6 6"/>${t(315,200,18,'下一枚盖在这里',`${B} ${MID} ${I}`)}${t(315,224,13.5,'用下方表单试试',`${MID} ${Q}`)}</g>`:''}`)}}
const pages=[['cover'],['bio'],['lands'],['holes',0],['holes',1],...[0,1,2,3,4,5].map(n=>['visas',n])],draw=p=>p?PG[p[0]](p[1]):''
const book=el('book'),L=el('L'),R=el('R'),leaf=el('leaf');let one=false,cur=0,busy=false,S=[],run=0
const names=()=>one?['封面','资料','入境章','打孔日历 1','打孔日历 2',...[1,2,3,4,5,6].map(i=>'签证 '+i)]:['封面','资料与入境章','打孔日历','签证 1','签证 2','签证 3']
function mode(){const o=innerWidth<720;if(S.length&&o==one)return;const was=one;one=o;S=o?pages.map(p=>[null,p]):[[null,pages[0]],...[1,3,5,7,9].map(i=>[pages[i],pages[i+1]])];if(was!=o&&cur)cur=o?cur*2-1:Math.floor((cur+1)/2);paint()}
const group=()=>{const p=S[cur][1];return p[0]=='visas'?Math.floor(p[1]/2):-1}
function paint(){const s=S[cur];run++;el('stamper').style.display='none';book.classList.toggle('one',one);book.classList.toggle('closed',!cur);L.innerHTML=draw(s[0]);R.innerHTML=draw(s[1]);leaf.style.display='none'
el('pages').innerHTML=`<button data-go="${cur-1}" ${cur?'':'disabled'} aria-label="上一页">←</button>`+(one?`<button aria-current="true">${names()[cur]}</button>`:names().map((n,i)=>`<button data-go="${i}" aria-current="${i==cur}">${n}</button>`).join(''))+`<button data-go="${cur+1}" ${cur<S.length-1?'':'disabled'} aria-label="下一页">→</button>`+(group()>=0?'<button id="again">再盖一遍</button>':'')
el('hint').textContent=group()>=0?'点任意一枚章，看 Ta 的资料和分享卡':cur?'':'点封面翻开'
if(group()>=0&&book.querySelector('.wait'))fall([...book.querySelectorAll('.wait')])}
async function go(n){if(busy||n==cur||!S[n])return;run++;if(one||still.matches){cur=n;paint();return}
busy=true;el('stamper').style.display='none';const f=n>cur,a=S[cur],b=S[n];L.innerHTML=draw(f?a[0]:b[0]);R.innerHTML=draw(f?b[1]:a[1]);leaf.children[0].innerHTML=draw(f?a[1]:b[1]);leaf.children[1].innerHTML=draw(f?b[0]:a[0]);leaf.style.display='block';book.classList.toggle('closed',!n)
const k=['rotateY(0)','rotateY(-180deg)'];try{await leaf.animate({transform:f?k:k.reverse()},{duration:760,easing:'cubic-bezier(.45,.05,.2,1)',fill:'forwards'}).finished}catch{}leaf.getAnimations().forEach(a=>a.cancel());cur=n;busy=false;paint()}

/* ---------- the stamper: hop, press, leave ink, lift ---------- */
const tool=el('stamper'),EI='cubic-bezier(.55,0,.9,.5)'
const spot=g=>{const r=(g.querySelector('.ink')||g).getBoundingClientRect();return[r.left+r.width/2+scrollX,r.top+r.height/2+scrollY,r.width]}
function land1(g){g.classList.remove('wait');const k=g.querySelector('.ink')||g;k.animate([{opacity:.35,transform:'scale(1.05)'},{opacity:1,transform:'scale(1)'}],{duration:170,easing:'ease-out'})}
async function fall(list,slow){const me=run;let from=null;for(let i=0;i<list.length;i++){const g=list[i];if(me!=run||!g.isConnected){tool.style.display='none';return}
const[x,y,w]=spot(g),z=Math.max(.5,Math.min(1.9,w/132*(slow?1.02:.94))),d=slow?1050:i<2?560:330,at=(dx,dy,a,s=1)=>`translate(${dx}px,${dy}px) rotate(${a}deg) scale(${z*s},${z*s})`
tool.style.cssText=`display:block;left:${x-75}px;top:${y-194}px;--c:${g.dataset.c||'#2d3272'}`
const a0=from?[from[0]-x,from[1]-y-70*z,4]:[60,-190*z,10],hit=.52
const an=tool.animate([{transform:at(...a0),opacity:from?1:0,easing:'ease-out'},{transform:at(0,-120*z,5),opacity:1,offset:.32,easing:EI},{transform:at(0,0,0),offset:hit},{transform:at(0,3,0,.97),offset:hit+.12,easing:'ease-out'},{transform:at(0,-70*z,-3),opacity:i==list.length-1?0:1}],{duration:d,fill:'forwards'})
await new Promise(r=>setTimeout(r,d*hit));if(me!=run)return an.cancel()
const desk=g.closest('#book,#sheet');desk?.animate([{transform:'translateY(0)'},{transform:`translateY(${slow?5:2.5}px)`},{transform:'translateY(0)'}],{duration:slow?190:120,easing:'ease-out'})
await new Promise(r=>setTimeout(r,d*.11));if(me!=run)return an.cancel();land1(g)
await an.finished.catch(()=>{});an.cancel();from=[x,y]}
tool.style.display='none';if(group()>=0)seen.add(group())}
const hurry=()=>{const w=document.querySelectorAll('.wait');if(!w.length)return false;run++;tool.getAnimations().forEach(a=>a.cancel());tool.style.display='none';w.forEach(g=>g.classList.remove('wait'));if(V=='passport'&&group()>=0)seen.add(group());return true}

/* ---------- stamp sheet ---------- */
const Y26=MS.filter(m=>m>='2026'),Y25=MS.filter(m=>m<'2026')
function marksOn(m,x,y){const fs=friendsIn(m),n=fs.length,rows=n>4?2:1,per=Math.ceil(n/rows),st=n>6?46:52;return fs.map((f,j)=>{const r=Math.floor(j/per),c=j%per,k=r==rows-1?n-per*(rows-1):per,px=x+SW-40-(k-1-c)*st-(rows>1&&r==0&&n==9?4:0)+jit(f.i,3),py=y+(rows>1?86+r*50:139)+jit(f.i+30,3),z=rows>1?.83:.98;return`<g class="hit mk${f.fresh?' wait':''}" data-f="${f.i}" data-c="${INK[f.ink]}" tabindex="0" role="button" aria-label="${esc(f.n)}，${zhDate(f.s)}，打开分享卡"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${33*z}" fill="transparent"/><g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${jit(f.i+7,22).toFixed(1)}) scale(${z})"><g class="ink" style="--i:${f.i}">${mark(f,markInk(f,m))}</g></g></g>`}).join('')}
const proof=(m,x,y)=>{const n=new Date(2025,+m.slice(5),0).getDate(),ps=D.posts.filter(p=>p[0].startsWith(m));return`<g transform="translate(${x} ${y})"><rect x="8" y="8" width="158" height="92" rx="2" fill="#f1f5fa" stroke="#a9b4cc" stroke-dasharray="4 4"/><path d="M8 88H166" stroke="#a9b4cc"/>${ps.map(p=>{const X=18+(+p[0].slice(8)-1)/(n-1)*138;return`<path d="M${X} 88v-5M${X-6} 83h12l-6-9ZM${X-5} 77h10l-5-8Z" fill="#14806a" stroke="#f1f5fa"/>`}).join('')}${t(16,32,18,+m.slice(5)+' 月',`${B} ${I}`)}${t(16,50,13,`${D.commits[m]||0} 次提交`,Q)}</g>`}
let sc=0
function sheet(force){const c=innerWidth<620?2:innerWidth<900?3:4;if(c==sc&&!force)return;sc=c;const r=12/c,p=26,w=c*SW+p*2,c5=c==4?6:3,pw=(c*SW)/c5,k=pw/174,r5=6/c5,top=62,h5=r5*108*k+top+20,at=i=>[p+(i%c)*SW,h5+46+Math.floor(i/c)*SH],h=h5+46+r*SH+p+8
el('sheet').innerHTML=svg(w,h,`<rect width="${w}" height="${h}" rx="4" fill="#fff"/>${t(p,36,17,'2025',`${B} ${I}`)}${t(p+46,36,13.5,c>2?'还没装统计，只印了草稿：树是发文章的日子':'还没装统计，只印了草稿',Q)}${Y25.map((m,i)=>`<g transform="translate(${p+(i%c5)*pw} ${top-12+Math.floor(i/c5)*108*k}) scale(${k})">${proof(m,0,0)}${friendsIn(m).map(f=>`<g class="hit mk" data-f="${f.i}" data-c="${INK[f.ink]}" tabindex="0" role="button" aria-label="${esc(f.n)}"><circle cx="132" cy="66" r="30" fill="transparent"/><g transform="translate(132 64) rotate(-10) scale(.9)"><g class="ink" style="--i:0">${mark(f)}</g></g></g>`).join('')}</g>`).join('')}
${t(p,h5+28,17,'2026',`${B} ${I}`)}${t(p+46,h5+28,13.5,c==4?'左上是当月浏览，山高是当天浏览，全年用同一把尺；日月停在最高的一天；几只鸟就是来了几位朋友':c>2?'山高是当天的浏览，几只鸟就是来了几位朋友':'山高是当天的浏览',Q)}${Y26.map((m,i)=>{const[x,y]=at(i);return`<g class="hit" data-m="${m}" tabindex="0" role="button" aria-label="2026 年 ${+m.slice(5)} 月" transform="translate(${x} ${y})"><rect width="${SW}" height="${SH}" fill="#fff"/>${stampM(m)}</g>`}).join('')}${perf(p,h5+46,SW,SH,c,r,'var(--hole)')}${Y26.map((m,i)=>marksOn(m,...at(i))).join('')}`)}

/* ---------- share cards ---------- */
const place=f=>DAY[f.s]?`${nf(DAY[f.s][1])} 位访客同行`:'第一批来的朋友'
const kind=f=>['dawn','dawn','noon','noon','dusk','dusk'][Math.min(5,Math.floor(f.i/5))]
const label=(x,y,l,v,k=1,c=ink,c2=dim)=>t(x,y,24*k,l,`fill="${c2}"`)+t(x,y+46*k,36*k,v,`${B} fill="${c}"`)
const CARD={
// the visa page slides out of the passport; the friend's name is printed on the cover
passport(f,w,h,p){const g=p?{x:110,y:72,w:860,h:900,r:-2.5,sx:540,sy:470,s:4.7}:{x:40,y:44,w:530,h:640,r:-3,sx:290,sy:300,s:2.6},id='c'+uid++
const page=`<g transform="rotate(${g.r} ${g.x+g.w/2} ${g.y+g.h/2})"><rect x="${g.x+10}" y="${g.y+16}" width="${g.w}" height="${g.h}" rx="26" fill="#0d1038" opacity=".35"/><clipPath id="${id}"><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="26"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${g.x} ${g.y}) scale(${g.w/440})">${land(kind(f),f.i%10>4)}<rect width="440" height="625" fill="#fff" opacity=".22"/></g></g>${t(g.x+(p?44:30),g.y+(p?76:52),p?38:27,'签证',`${B} ${I}`)}${t(g.x+g.w-(p?44:66),g.y+(p?76:52),p?38:27,`No. ${String(f.i+1).padStart(3,'0')}`,`${B} ${END} fill="#d63f27"`)}<g filter="url(#ink)"><g transform="translate(${g.sx} ${g.sy}) rotate(-6) scale(${g.s})">${visa(f)}</g></g></g>`
if(p)return`<rect width="${w}" height="${h}" fill="#2d3272"/>${finger(930,240,560,'#8f99e0',2,.35)}${page}<path d="M0 860a44 44 0 0 1 44-44H1036a44 44 0 0 1 44 44V1440H0Z" fill="${COVER}"/><clipPath id="${id}b"><path d="M0 860a44 44 0 0 1 44-44H1036a44 44 0 0 1 44 44V1440H0Z"/></clipPath><g clip-path="url(#${id}b)">${finger(900,1380,560,'#fff',2.4,.4)}</g>${t(74,976,fit(f.n,930,112),f.n,`${B} ${I} letter-spacing="-1"`)}${lines(76,1042,36,50,wrap(f.intro||'刚刚抵达',26),I)}${label(76,1196,'入境日期',dot(f.s),1.1,ink,'#2f4a7c')}${label(370,1196,'那一天',place(f),1.1,ink,'#2f4a7c')}${t(76,1364,36,f.h,`${B} ${I}`)}${jojo(806,1150,212)}${t(912,1392,26,'joyehuang.me',`${MID} ${B} ${I}`)}`
return`<rect width="${w}" height="${h}" fill="#2d3272"/>${finger(120,560,420,'#8f99e0',1.8,.35)}${page}<path d="M540 40a36 36 0 0 1 36-36V4H1200V630H540Z" fill="${COVER}" transform="translate(0 -4)"/><path d="M540 560h660v80H540Z" fill="${COVER}"/>${finger(1130,560,330,'#fff',1.800,.4)}${t(592,134,fit(f.n,540,74),f.n,`${B} ${I} letter-spacing="-1"`)}${lines(594,186,26,38,wrap(f.intro||'刚刚抵达',20),I)}${label(594,306,'入境日期',dot(f.s),.86,ink,'#2f4a7c')}${label(594,394,'那一天',place(f),.86,ink,'#2f4a7c')}${t(594,566,fit(f.h,380,28),f.h,`${B} ${I}`)}${jojo(990,376,148)}${t(1064,566,20,'joyehuang.me',`${MID} ${B} ${I}`)}`},
// a picture postcard: the month they arrived, cancelled with their own postmark
stamps(f,w,h,p){const m=SC[f.s.slice(0,7)]?f.s.slice(0,7):f.s<'2026'?'2026-02':'2026-12',c=SC[m],early=f.s<'2026',k=p?3.62:2.1,x=p?66:46,y=p?64:56
const pic=early?`<g transform="scale(${SW/174}) translate(0 8)">${proof(f.s.slice(0,7),0,0)}</g>`:stampM(m)
const st=`<g transform="translate(${x} ${y}) scale(${k})"><rect x="2" y="3" width="${SW}" height="${SH}" fill="${c.sky[0]}" opacity=".35"/><rect width="${SW}" height="${SH}" fill="#fff"/>${pic}${perf(0,0,SW,SH,1,1,'#eaf4fc')}</g>`
const pm=`<g filter="url(#ink)"><g transform="translate(${p?812:500} ${p?770:440}) rotate(-14) scale(${p?5.3:3.3})">${mark(f,INK[f.ink])}</g></g>`,halo=`<circle cx="${p?812:500}" cy="${p?770:440}" r="${p?184:115}" fill="#fff" opacity=".8"/>`
return`<rect width="${w}" height="${h}" fill="#eaf4fc"/>${st}${halo}${pm}`+(p?`${t(74,1010,fit(f.n,540,104),f.n,`${B} ${I} letter-spacing="-1"`)}${lines(76,1074,35,49,wrap(f.intro||'刚刚寄到',26),`${Q}`)}${label(76,1196,'寄到的日子',dot(f.s),1.1)}${label(370,1196,'那一天',place(f),1.1)}${t(76,1364,36,f.h,`${B} ${I}`)}${jojo(812,1150,206)}${t(914,1392,26,'joyehuang.me',`${MID} ${B} ${I}`)}`:`${t(660,134,fit(f.n,480,72),f.n,`${B} ${I} letter-spacing="-1"`)}${lines(662,186,26,38,wrap(f.intro||'刚刚寄到',19),Q)}${label(662,306,'寄到的日子',dot(f.s),.86)}${label(662,394,'那一天',place(f),.86)}${t(662,566,fit(f.h,330,28),f.h,`${B} ${I}`)}${jojo(1012,376,148)}${t(1086,566,20,'joyehuang.me',`${MID} ${B} ${I}`)}`)}}
const VARS=`svg{--latin:"Barlow Condensed","Avenir Next Condensed","Arial Narrow",sans-serif;--sans:Satoshi,"PingFang SC","Noto Sans SC",sans-serif;--ocr:Menlo,monospace}`
let V='passport',sel=F[25],tall=true
const cardSvg=(v=V,f=sel,p=tall,font)=>{const[w,h]=p?[1080,1440]:[1200,630];return svg(w,h,DEFS.replace('id="ink"','id="inkc"')+`<style>${font?`@font-face{font-family:Satoshi;src:url(${SATOSHI});font-weight:300 900}`:''}${VARS}${SVGCSS}</style>`+CARD[v](f,w,h,p).replaceAll('url(#ink)','url(#inkc)'),`width="${w}" height="${h}"`)}
const COPY={passport:f=>`我在 Joye Blog 的护照上盖了第 ${f.i+1} 枚签证。`,stamps:f=>`我的邮戳盖在了 Joye Blog ${+f.s.slice(5,7)} 月的邮票上，是第 ${f.i+1} 枚。`}
const dlg=el('share')
function openCard(f=sel){sel=f;dlg.className='';el('card').innerHTML=cardSvg();el('card').classList.toggle('wide',!tall)
el('side').innerHTML=`<h2>${esc(f.n)}</h2><p>${esc(f.intro)}</p><dl><div><dt>相识</dt><dd>${zhDate(f.s)}，第 ${f.i+1} 位</dd></div>${f.note&&!/^通过友链申请/.test(f.note)?`<div><dt>Joye 说</dt><dd>${esc(f.note)}</dd></div>`:''}${f.fresh?'':`<div><dt>网站</dt><dd><a href="${esc(f.u)}">${esc(f.h)}</a></dd></div>`}</dl><h3>分享卡</h3><div class="seg" role="group" aria-label="卡片比例"><button data-tall="1" aria-pressed="${tall}">竖版 3:4</button><button data-tall="0" aria-pressed="${!tall}">横版 1.91:1</button></div><p class="cc" id="cc">${esc(COPY[V](f))}我的站：${esc(f.u)}，盖章的地方：https://www.joyehuang.me/links</p><div class="acts"><button class="go" id="save">保存图片</button><button class="ghost" id="copy">复制文案</button></div><p id="msg" role="status"></p>`
if(!dlg.open)dlg.showModal()}
function month(m){const h=D.months[m],ps=D.posts.filter(p=>p[0].startsWith(m)),fs=friendsIn(m),tp=D.top[m];dlg.className='mon';el('card').classList.add('wide');el('card').innerHTML=svg(SW,SH,`<rect width="${SW}" height="${SH}" fill="#fff"/>${stampM(m)}${marksOn(m,0,0)}`)
el('side').innerHTML=`<h2>${m.slice(0,4)} 年 ${+m.slice(5)} 月</h2><dl><div><dt>浏览</dt><dd>${h?`${nf(h[1])} 次，${nf(h[0])} 位访客`:'还没装统计'}</dd></div><div><dt>提交</dt><dd>${D.commits[m]||0} 次</dd></div>${tp?`<div><dt>最多人读</dt><dd>${esc(tp[0])}，${nf(tp[1])} 次</dd></div>`:''}${ps.length?`<div><dt>发文</dt><dd>${ps.map(p=>esc(p[1])).join('<br>')}</dd></div>`:''}<div><dt>来的朋友</dt><dd>${fs.length?fs.map(f=>`<button class="lnk" data-f="${f.i}">${esc(f.n)}</button>`).join(''):'这个月没有'}</dd></div></dl>`;if(!dlg.open)dlg.showModal()}
async function save(){const[w,h]=tall?[1080,1440]:[1200,630],im=new Image(),u=URL.createObjectURL(new Blob([cardSvg(V,sel,tall,1)],{type:'image/svg+xml'}));try{im.src=u;await im.decode();await new Promise(r=>setTimeout(r,120));const c=Object.assign(document.createElement('canvas'),{width:w,height:h});c.getContext('2d').drawImage(im,0,0);const b=await new Promise(r=>c.toBlob(r,'image/png')),name=`joyeblog-${V}-${sel.i+1}.png`
if(window.claude?.use){const d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:name,data:b})}else{Object.assign(document.createElement('a'),{href:URL.createObjectURL(b),download:name}).click()}el('msg').textContent='图片已保存'}catch{el('msg').textContent='这里存不了图，可以直接截图'}finally{URL.revokeObjectURL(u)}}

/* ---------- events ---------- */
function view(v){if(!CARD[v])v='passport';hurry();V=v;document.body.dataset.v=v;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v==v));if(v=='stamps'&&!view.in&&!still.matches){view.in=1;el('sheet').classList.add('rain');setTimeout(()=>el('sheet').classList.remove('rain'),3200)}}
el('defs').innerHTML=svg(0,0,DEFS,'width="0" height="0" style="position:absolute"');tool.innerHTML=STAMPER
document.head.append(Object.assign(document.createElement('style'),{textContent:SVGCSS}))
el('nums').innerHTML=[['访客',nf(T.visitors)],['浏览',nf(T.pageviews)],['国家和地区',D.countries.length],['朋友',F.length]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')
const tip=el('tip')
const tell=e=>{const g=e.target.closest?.('[data-f],[data-d],[data-u],[data-m]');if(!g||dlg.open||e.pointerType=='touch'&&e.type!='click'){tip.style.opacity=0;return}const d=g.dataset;let a,b
if(d.f){const f=F[d.f];a=f.n;b=`${dot(f.s)}，${f.h}`}else if(d.d){const x=DAY[d.d],c=came(d.d);a=`${nf(x[2])} 次浏览`;b=`${zhDate(d.d)}，${nf(x[1])} 位访客`+(postDays[d.d]?`。发文：${postDays[d.d].map(p=>p[1]).join('；')}`:'')+(c.length?`。来了 ${c.map(f=>f.n).join('、')}`:'')}else if(d.u){const u=unit[d.u];a=u.k==7?`其余 ${rest.length} 个国家和地区`:zhName(u.c);b=`${nf(u.v)} 位访客，${nf(u.p)} 次浏览`}else{const h=D.months[d.m];a=`${+d.m.slice(5)} 月`;b=h?`${nf(h[1])} 次浏览，${nf(h[0])} 位访客`:'还没装统计'}
tip.innerHTML=`<b>${esc(a)}</b>${esc(b)}`;tip.style.opacity=1;const r=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-r.width-8,e.clientX+14))+'px';tip.style.top=(e.clientY+r.height+26>innerHeight?e.clientY-r.height-12:e.clientY+16)+'px'}
let raf=0;const lamp=e=>{const ls=book.querySelectorAll('.pg .lamp');if(!ls.length||raf||busy)return;raf=requestAnimationFrame(()=>{raf=0;const s=ls[0].closest('svg').getBoundingClientRect();if(!s.width)return;const k=440/s.width,x=(e.clientX-s.left)*k+ +ls[0].dataset.o,y=(e.clientY-s.top)*k;ls.forEach(l=>{l.setAttribute('cx',x-l.dataset.o);l.setAttribute('cy',y)})})}
addEventListener('pointermove',e=>{tell(e);if(V=='passport')lamp(e)});addEventListener('scroll',()=>tip.style.opacity=0,{passive:true})
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b
if(q('#again')){seen.delete(group());return paint()}
if(b=q('[data-go]'))return go(+b.dataset.go)
if(b=q('#tabs button')){view(b.dataset.v);history.replaceState(null,'','#'+b.dataset.v);return}
if(b=q('[data-tall]')){tall=b.dataset.tall=='1';return openCard()}
if(q('#save'))return save()
if(q('#copy')){const p=navigator.clipboard?.writeText(el('cc').textContent);p?.then(()=>el('msg').textContent='文案已复制',()=>el('msg').textContent='复制失败，请手动选中文字');return}
if(q('.x')||e.target==dlg)return dlg.close()
if(q('[data-try]')){el('tn').focus();return}
if(hurry()&&!q('form'))return
if(b=q('[data-f]')){tip.style.opacity=0;return openCard(F[b.dataset.f])}
if(b=q('[data-m]')){tip.style.opacity=0;return month(b.dataset.m)}
if(q('[data-d],[data-u]'))tell(e)})
document.addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName))return;if((e.key=='Enter'||e.key==' ')&&e.target.matches?.('g.hit')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}else if(V=='passport'&&!dlg.open&&/^Arrow(Left|Right)$/.test(e.key))go(cur+(e.key=='ArrowRight'?1:-1))})
el('try').addEventListener('submit',async e=>{e.preventDefault();const n=el('tn').value.trim()||'新朋友',h=host(el('tu').value.trim()||'example.com');F.length=26;const d=today(),f={i:26,n,u:'https://'+h,h,intro:el('ti').value.trim(),s:SC[d.slice(0,7)]?d:LAST,note:'',m:null,ink:'blue',fresh:1};F.push(f)
let g;if(V=='passport'){seen.add(2);if(cur!=S.length-1)await go(S.length-1);else{run++;paint()}run++;g=book.querySelector('.wait')}else{sheet(1);g=document.querySelector('#sheet .wait')}
g?.scrollIntoView({block:'center',behavior:still.matches?'auto':'smooth'});if(still.matches)g?.classList.remove('wait');else{await new Promise(r=>setTimeout(r,520));await fall([g],1);await new Promise(r=>setTimeout(r,650))}f.fresh=2;openCard(f)})
addEventListener('resize',()=>{mode();sheet()});addEventListener('hashchange',()=>view(location.hash.slice(1)))
mode();sheet(1);view(location.hash.slice(1)||'passport')
window.__card=cardSvg;window.__F=F
}
