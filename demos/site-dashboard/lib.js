// Shared data helpers, the 26 friend motifs, stamps, seals and postmarks. Every mark is drawn from links.json fields.
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
const nf=n=>n.toLocaleString('en-US'),MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
const host=u=>u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'')
const dmy=s=>{const[y,m,d]=s.split('-');return`${d} ${MON[m-1]} ${y}`},dot=s=>s.replaceAll('-','.')
const still=matchMedia('(prefers-reduced-motion:reduce)')
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,jit=(i,a)=>{seed=(i+3)*7919%2147483647;rnd();return(rnd()-.5)*2*a}
const wid=s=>[...s].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:/[mwMW@]/.test(c)?.82:/[il.\-'| ]/.test(c)?.3:.54),0),fit=(s,w,max)=>Math.min(max,w/wid(s))
const INK={blue:'#1d4ea8',red:'#c3263b',violet:'#66399c',green:'#14705a',black:'#23262b'}
const px=(rows,s=4.4)=>rows.map((r,y)=>[...r].map((c,x)=>c=='#'?`<rect x="${(x-r.length/2)*s}" y="${(y-rows.length/2)*s}" width="${s}" height="${s}"/>`:'').join('')).join('')
const M={
moon:'<circle cy="-7" r="11"/><path d="M-22 11h44M-14 17h28M-7 23h14"/>',
bear:'<circle cx="-13" cy="-11" r="6"/><circle cx="13" cy="-11" r="6"/><circle cy="3" r="17" fill="#fff"/><g class="f"><circle cx="-6" cy="0" r="2"/><circle cx="6" cy="0" r="2"/><circle cy="8" r="2.6"/></g><ellipse cy="9" rx="8" ry="5.5"/>',
moss:'<path d="M0 22V-4M-13 22V6M13 22V4M-22 22h44"/><g class="f"><circle cy="-15" r="4"/><circle cx="-7" cy="-10" r="4"/><circle cx="7" cy="-10" r="4"/><circle cx="-4" cy="-3" r="4"/><circle cx="4" cy="-3" r="4"/><circle cx="-13" cy="4" r="3"/><circle cx="13" cy="2" r="3"/></g>',
blocks:'<path d="M-20 4H0V22H-20ZM0 4H20V22H0ZM-10-14H10V4H-10Z"/><path d="M-14 13h8M6 13h8M-4-5h8"/>',
wind:'<path d="M-22-8H7a7 7 0 1 0-7-7M-22 1H15a7 7 0 1 1-7 7M-22 10H-3a6 6 0 1 1-6 6"/>',
lime:'<circle r="20"/><circle r="15"/><path d="M0 0V-15M0 0 13-7.500M0 0 13 7.500M0 0V15M0 0-13 7.500M0 0-13-7.500"/>',
crown:'<path d="M-19 12-22-10-10 0 0-17 10 0 22-10 19 12ZM-19 19H19"/><g class="f"><circle cx="-22" cy="-13" r="2.500"/><circle cy="-20" r="2.500"/><circle cx="22" cy="-13" r="2.500"/></g>',
ears:'<circle cx="-17" cy="-9" r="9"/><circle cx="17" cy="-9" r="9"/><rect x="-18" y="-9" width="36" height="27" rx="5" fill="#fff"/><circle cy="5" r="8.500"/><circle class="f" cy="5" r="3"/><path d="M-6-9V-13H6V-9"/>',
cv:'<path d="M-15-21H7L16-12V21H-15ZM7-21V-12H16"/><circle cx="-6" cy="-9" r="4"/><path d="M-9 2H9M-9 8H9M-9 14H3"/>',
sprout:'<path d="M0 20V-3M0 3C-4-10-17-11-21-11-21 0-11 5 0 3M0-3C4-17 16-20 21-20 21-8 12-1 0-3M-16 20H16"/>',
scatter:'<path d="M-20-20V20H20M-16 14C-4 14 0-12 17-14"/><g class="f"><circle cx="-11" cy="-10" r="2.800"/><circle cx="-3" cy="-15" r="2.800"/><circle cx="-12" cy="2" r="2.800"/></g><circle cx="8" cy="3" r="2.800"/><circle cx="15" cy="-4" r="2.800"/><circle cx="4" cy="13" r="2.800"/>',
dove:'<g class="f">'+px(['...##.....','..####....','.##.##....','..####...#','...#####.#','...#######','....#####.','.....#.#..','....##.##.'])+'</g>',
term:'<rect x="-22" y="-17" width="44" height="34" rx="4"/><path d="M-14-6-6 1-14 8M-1 8H11"/>',
spark:'<path d="M-3-21C-1-6 2-3 17-1 2 1-1 4-3 19-5 4-8 1-23-1-8-3-5-6-3-21Z"/><path class="f" d="M15-21c.6 5 1.500 6 6 6.600-4.500.6-5.400 1.500-6 6.400-.6-4.900-1.500-5.800-6-6.400 4.500-.6 5.400-1.600 6-6.600Z"/>',
glass:'<path d="M-14-21H14M-14 21H14M-11-21C-11-8-2-5-2 0-2 5-11 8-11 21M11-21C11-8 2-5 2 0 2 5 11 8 11 21"/><path class="f" d="M-7 18C-5 12 0 10 0 10 0 10 5 12 7 18ZM-5-11H5L0-5Z"/>',
fish:'<path d="M-21 2C-12-12 7-12 15 2 7 16-12 16-21 2ZM14 2 23-7V11Z"/><circle class="f" cx="-11" cy="-1" r="2.200"/><path d="M-3-5C0 0 0 4-3 9M4-15V-23L11-25V-17"/>',
leaf:'<path d="M0 23V3M0 7-17 12-13 2-22-6-10-8-7-20 0-12 7-20 10-8 22-6 13 2 17 12ZM0 5-13-5M0 5 13-5M0 5V-9"/>',
nodes:'<path d="M0 0V-17M0 0 16-5M0 0 10 14M0 0-10 14M0 0-16-5"/><circle r="6" fill="#fff"/><g class="f"><circle cy="-18" r="4"/><circle cx="17" cy="-5" r="4"/><circle cx="11" cy="15" r="4"/><circle cx="-11" cy="15" r="4"/><circle cx="-17" cy="-5" r="4"/></g>',
cloud:'<path d="M-14 4A8.500 8.500 0 0 1-13-13 12 12 0 0 1 10-14 9 9 0 0 1 14 4ZM-12 12H2M-4 19H14"/>',
dango:'<path d="M0-24V24"/><g fill="#fff"><circle cy="-13" r="9"/><circle cy="3" r="9"/><circle cy="19" r="0"/></g><g class="f"><circle cx="-3" cy="-14" r="1.400"/><circle cx="3" cy="-14" r="1.400"/><circle cx="-3" cy="2" r="1.400"/><circle cx="3" cy="2" r="1.400"/></g>',
bug:'<ellipse cy="4" rx="11" ry="15"/><path d="M0-11V19M-6-10a6 6 0 0 1 12 0M-4-16-9-22M4-16 9-22M-11 0-20-5M-11 6H-21M-10 12-19 18M11 0 20-5M11 6H21M10 12 19 18"/>',
globe:'<circle r="20"/><ellipse rx="8.500" ry="20"/><path d="M-20 0H20M-17-10H17M-17 10H17"/>',
dunes:'<path d="M-23 18C-14 18-10 4-4 4S8 18 23 18M-23 8C-18 8-14-2-10-2S-5 2-3 4M6 11C10 6 12 2 15 2S20 6 23 8"/><circle cx="6" cy="-13" r="7"/>',
dust:'<g class="f">'+Array.from({length:30},(_,i)=>{const a=i*2.4,r=3.9*Math.sqrt(i+.6);return`<circle cx="${(r*Math.cos(a)).toFixed(1)}" cy="${(r*Math.sin(a)).toFixed(1)}" r="${(2.5-i*.05).toFixed(2)}"/>`}).join('')+'</g>',
drop:'<path d="M0-22C10-7 15-1 15 7A15 15 0 0 1-15 7C-15-1-10-7 0-22ZM-8 8A8 8 0 0 0 0 16"/>',
sun:'<path d="M-12 8a12 12 0 0 1 24 0M-22 8H22M-14 15H14M-6 22H6M0-11V-20M-13-6-19-12M13-6 19-12"/>'}
const LOOK=[['moon','blue','三一|白清'],['bear','black','翁|小|雄'],['moss','green','CRA|YON'],['blocks','violet','EVAN|LIN'],['wind','blue','YIN|FENG'],['lime','green','LIME'],['crown','violet','QUEEN'],['ears','red','图大|图耳'],['cv','blue','董|璐|瑶'],['sprout','green','ARDEN'],['scatter','red','YAYA'],['dove','violet','COO|ING'],['term','black','JOSH|UA'],['spark','blue','CXIN'],['glass','red','WEIS|LEY'],['fish','blue','歌|鱼'],['leaf','green','WU|TONG'],['nodes','violet','ZAI|XI'],['cloud','blue','雲|凌'],['dango','red','HZH'],['bug','black','ALEX'],['globe','blue','LLOYD'],['dunes','red','三|段|荒'],['dust','violet','DUSTY'],['drop','green','CLERI|MIA'],['sun','red','YI|YANG']]
const F=D.friends.map(([n,u,intro,s,note],i)=>({i,n,u,h:host(u),intro,s,note,m:LOOK[i][0],ink:LOOK[i][1],seal:LOOK[i][2].split('|')}))
F[7].n='大耳朵图图'
const DAY=Object.fromEntries(D.days.map(d=>[d[0],d])),MS=[];for(let y=2025,m=7;y*12+m<=2026*12+12;m==12?(y++,m=1):m++)MS.push(`${y}-${String(m).padStart(2,'0')}`)
const motif=(f,s=1)=>f.m?`<g class="mo" transform="scale(${s})">${M[f.m]}</g>`:`<text text-anchor="middle" y="${15*s}" font-size="${42*s}" font-weight="900" font-family="var(--serif)">${esc([...f.n][0])}</text>`
const ring=(id,r,t,size,bottom)=>`<path id="${id}" fill="none" stroke="none" d="${bottom?`M${-r} 0A${r} ${r} 0 0 0 ${r} 0`:`M${-r} 0A${r} ${r} 0 0 1 ${r} 0`}"/><text font-size="${size}" ls="1"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(t)}</textPath></text>`
let uid=0
const tx=(y,s,t,w=600,x=0)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="${w}">${esc(t)}</text>`
// Passport visa stamp, about 150 units wide, origin at centre
function visa(f){const c=INK[f.ink],H=f.h.toUpperCase(),d=dmy(f.s),id='r'+uid++,k=f.i%6
const poly=(n,r,o=0)=>Array.from({length:n},(_,i)=>{const a=(i/n)*6.28319+o;return`${(r*Math.cos(a)).toFixed(1)},${(r*Math.sin(a)).toFixed(1)}`}).join(' ')
const nm=(y,w,m)=>tx(y,fit(f.n,w,m),f.n,700)
const b=[
()=>`<circle r="66"/><circle r="61" stroke-width="1"/><circle r="43" stroke-width="1"/>${ring(id,48,H,fit(H,112,12.5))}${ring(id+'b',57,'入境 ENTRY',11,1)}<g transform="translate(0 -13)">${motif(f,.8)}</g>${nm(19,74,14)}${tx(33,12.5,d)}`,
()=>`<rect x="-82" y="-47" width="164" height="94" rx="3"/><rect x="-77" y="-42" width="154" height="84" stroke-width="1"/><path d="M-24-42V42" stroke-width="1"/><g transform="translate(-50 0)">${motif(f,.95)}</g>${tx(-24,11,'入境 ENTRY',600,26)}<g transform="translate(26 0)">${nm(-3,92,19)}${tx(17,15,d)}${tx(33,fit(H,94,11),H)}</g>`,
()=>`<ellipse rx="84" ry="56"/><ellipse rx="78" ry="50" stroke-width="1"/><g transform="translate(0 -22)">${motif(f,.78)}</g><path d="M-76 4H76M-72 21H72" stroke-width="1"/>${tx(17,14,d,700)}${nm(34,84,13)}${tx(45,fit(H,62,9.5),H)}`,
()=>`<polygon points="${poly(6,74)}"/><polygon points="${poly(6,68)}" stroke-width="1"/>${tx(-43,11,'入境 ENTRY')}<g transform="translate(0 -14)">${motif(f,.86)}</g>${nm(23,104,16)}${tx(38,13,d)}${tx(51,fit(H,70,10),H)}`,
()=>`<path d="M-56 62V-6A56 56 0 0 1 56-6V62Z"/><path d="M-51 57V-6A51 51 0 0 1 51-6V57Z" stroke-width="1"/><g transform="translate(0 -20)">${motif(f,1.1)}</g>${nm(24,92,17)}${tx(39,13,d)}${tx(52,fit(H,92,10.5),H)}`,
()=>`<polygon points="${poly(8,70,.3927)}"/><polygon points="${poly(8,64.500,.3927)}" stroke-width="1"/><g transform="translate(0 -24)">${motif(f,.9)}</g><rect x="-64.700" y="4" width="129.400" height="19" class="f" stroke="none"/><text y="18.500" text-anchor="middle" font-size="14.500" font-weight="700" style="fill:#fff">${d}</text>${nm(38,92,14)}${tx(51,fit(H,72,10),H)}`][k]()
return`<g class="vs" style="--c:${c}">${b}</g>`}
// Round postmark, radius 33
const mark=(f,c='#1d1b16')=>{const id='p'+uid++,H=f.h.toUpperCase();return`<g class="vs" style="--c:${c}"><circle r="33" stroke-width="2"/><circle r="21.500" stroke-width="1.200"/>${ring(id,24.500,H,fit(H,66,8.6))}${ring(id+'b',30.5,'JOYE BLOG',7,1)}${tx(-5,fit(f.n,37,11),f.n,700)}${tx(5.5,10.5,f.s.slice(5).replace('-','.'),700)}${tx(14.5,7.5,f.s.slice(0,4))}</g>`}
// Name seal, 100 units square
function seal(f,c='#c0202f'){const R=f.seal,k=f.i%4,solid=k==0||k==3,cjk=R[0].charCodeAt(0)>255,narrow=cjk&&R.length>1&&R[0].length==1,w=narrow?(R.length==2?56:42):90,round=R.length==1&&!cjk
const body=round?(k%2?`<circle cx="50" cy="50" r="45"/>`:`<ellipse cx="50" cy="50" rx="47" ry="32"/>`):`<rect x="${50-w/2}" y="5" width="${w}" height="90" rx="5"/>`
const ih=round?40:80,iw=round?74:w-12,rh=ih/R.length,txt=R.map((r,i)=>{const n=[...r].length,cw=iw/n;return[...r].map((ch,j)=>{const sx=cjk?1:Math.min(1.5,cw/(rh*.62));const fs=cjk?Math.min(rh,cw)*1.02:Math.min(rh*1.18,cw/.56);return`<text transform="translate(${50-iw/2+cw*(j+.5)} ${50-ih/2+rh*(i+.5)+fs*(cjk?.36:.35)}) scale(${cjk?1:1} 1)" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="900" font-family="${cjk?'var(--serif)':'var(--latin)'}">${esc(ch)}</text>`}).join('')}).join('')
return`<g fill="${solid?c:'none'}" stroke="${c}" stroke-width="${solid?0:4.5}">${body}</g><g fill="${solid?'#fffaf5':c}">${txt}</g>`}
const same=s=>DAY[s]?`同一天，有 ${nf(DAY[s][1])} 位访客路过`:'那时网站还没开始统计访客'
const DEFS=`<defs><filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3.95" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="s"/><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" result="w"/><feDisplacementMap in="s" in2="w" scale="1.3"/></filter></defs>`
const SVGCSS=`.vs{fill:none;stroke:var(--c);stroke-width:2.600;stroke-linejoin:round;stroke-linecap:round;font-family:var(--latin)}.vs text{fill:var(--c);stroke:none}.vs .f{fill:var(--c)}.vs .mo{stroke-width:2.200}.ui{font-family:var(--latin)}.zh{font-family:var(--serif)}.sans{font-family:var(--sans)}.ocr{font-family:var(--ocr)}`
