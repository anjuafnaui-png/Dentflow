{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const P='https://dentflow-case-study.vercel.app/pf/';

/* old -> new scroll scene */
const shift=$('#shift'),nw=$('#nw'),olds=$$('#old figure'),co=$('#co'),cn=$('#cn'),t1=$('#t1'),t2=$('#t2');
function scene(){
 const r=shift.getBoundingClientRect(),tot=r.height-innerHeight;
 const p=Math.min(1,Math.max(0,-r.top/tot)),q=RM?(p>.5?1:0):Math.min(1,Math.max(0,(p-.25)/.5));
 nw.style.clipPath=`circle(${q*120}% at 50% 50%)`;
 olds.forEach(f=>{f.style.opacity=1-q*.75;f.style.transform=`translateX(${-q*24}px) scale(${1-q*.06})`});
 const on=q>.5;co.style.opacity=on?0:1;cn.style.opacity=on?1:0;t1.style.opacity=on?0:1;t2.style.opacity=on?1:0;
}
addEventListener('scroll',scene,{passive:true});addEventListener('resize',scene);scene();

/* process steps */
const ST=[
 ['Visit clinics','I went to four dental clinics and sat at the front desk, where the day actually happens.',P+'field2.webp'],
 ['Interview & observe','Owners, a chief dental surgeon, an administration officer and a doctor. Receptionists showed me their day.',P+'lg-day.webp'],
 ['Find patterns','I grouped every note from the visits. Paper, calls and WhatsApp still carried the real work.','@aff'],
 ['Sketch','Wireframes for my first version: KPI cards, doctor cards and today\'s schedule as a table.','@sk'],
 ['Design','Version 1 in blue with no AI, then a calmer green system with the queue at the centre.',P+'before-dash.webp'],
 ['Test at the clinic','I took the receptionist screens back and had receptionists use them.',P+'dash.webp'],
 ['Iterate','From a crowded, menu-first screen to one calm screen built around who goes in next. Then I reworked the confusing stages and added Flow AI and mobile. More rounds to come.','@tr']];
const NOTES=[['Work leaks out','#FFF1A8',['Register on paper first','Calls to confirm visits','Reports shared on WhatsApp']],['Effort decides adoption','#FFD9DF',['Skips features she doesn\'t know','Doctor ends up typing','Too many fields at a busy desk']],['Time is a guess','#D8F3C6',['Late arrivals push the day','Doctor overruns, nobody told','Search means scrolling']]];
function AFF(){return `<div class="aff">${NOTES.map(([h,c,ns])=>`<div class="c"><b>${h}</b>${ns.map(n=>`<div class="n" style="background:${c};--x:${(Math.random()*260-130)|0}px;--y:${(Math.random()*160-80)|0}px;--r:${(Math.random()*40-20)|0}deg;--r2:${(Math.random()*4-2).toFixed(1)}deg">${n}</div>`).join('')}</div>`).join('')}</div>`}
const SK=(()=>{let d=0;const g=(x,c='')=>{d+=.028;return x.replace('/>',` class="d ${c}" style="animation-delay:${d.toFixed(2)}s"/>`)};
 const R=(x,y,w,h,r=3,c)=>g(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`,c),Ln=(x,y,w)=>g(`<path d="M${x} ${y}h${w}"/>`),C=(x,y,r)=>g(`<circle cx="${x}" cy="${y}" r="${r}"/>`),X=(x,y,w,h)=>g(`<path d="M${x} ${y}l${w} ${h}M${x+w} ${y}l${-w} ${h}"/>`);
 let o=R(4,4,392,242,8)+g('<path d="M80 4v242"/>');
 o+=R(12,13,12,10,2)+Ln(28,18,30);o+=R(10,34,62,11,5,'hl2');for(let k=0;k<7;k++){o+=C(16,57+k*13,2.5)+Ln(23,57+k*13,28+(k*7)%16)}o+=Ln(12,150,20);o+=C(16,162,2.5)+Ln(23,162,26);o+=C(16,232,2.5)+Ln(23,232,30);
 o+=R(90,11,150,14,7)+Ln(98,18,70)+R(272,11,36,14,7)+R(312,11,36,14,7)+R(352,11,38,14,7,'hl2');
 o+=Ln(90,36,46)+Ln(90,45,80)+R(344,34,46,11,5);
 [[90,56],[138,56],[90,96],[138,96]].forEach(([x,y])=>{o+=R(x,y,44,36,4)+C(x+7,y+8,3)+Ln(x+13,y+8,22)+Ln(x+5,y+20,14)+Ln(x+5,y+29,30)});
 o+=R(188,56,202,76,4)+Ln(195,65,50)+R(352,61,32,8,4);
 for(let r=0;r<2;r++)for(let c=0;c<3;c++){const x=195+c*64,y=74+r*28;o+=R(x,y,58,24,3)+C(x+9,y+9,5)+X(x+5,y+5,8,8)+Ln(x+18,y+8,20)+Ln(x+18,y+15,30)}
 o+=R(90,138,200,104,4,'hl2')+Ln(98,148,50)+R(222,144,60,9,4)+Ln(98,163,180);
 for(let r=0;r<4;r++){const y=172+r*17;o+=R(96,y,188,14,4)+Ln(102,y+7,18)+C(132,y+7,3)+Ln(142,y+7,40)+C(196,y+7,3)+Ln(203,y+7,26)+R(244,y+3,34,8,4)}
 o+=R(296,138,94,104,4)+Ln(303,148,44);
 for(let r=0;r<4;r++){const y=160+r*20;o+=C(307,y+5,4)+Ln(315,y+3,34)+Ln(315,y+9,24)+R(356,y,28,11,5)}
 return `<div class="sk"><span class="skt">Version 1 · wireframe</span><svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid meet"><defs><filter id="pen"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter></defs><g filter="url(#pen)">${o}</g></svg></div>`})();
const TR=`<div class="trn"><img src="${P}lg-day.webp" alt="Crowded old clinic software day sheet"><img class="nw" src="${P}dash.webp" alt="DentFlow dashboard"><span class="ln"></span><span class="t t1">Their software today</span><span class="t t2">DentFlow</span></div>`;
const steps=$('#steps'),sdet=$('#sdet'),sfill=$('#sfill');
steps.insertAdjacentHTML('beforeend',ST.map((s,i)=>`<button type="button" class="pstep${i==5?' back':''}" data-i="${i}"><i>${i+1}</i><b>${s[0]}</b></button>`).join(''));
const sb=$$('.pstep');
function showStep(i){
 sb.forEach((b,j)=>{b.classList.toggle('on',j==i);b.classList.toggle('done',j<i)});
 sfill.style.width=(i/(ST.length-1))*92+'%';
 const s=ST[i];
 const vis=s[2]=='@aff'?AFF():s[2]=='@sk'?SK:s[2]=='@tr'?TR:`<img src="${s[2]}" alt="${s[0]}">`;
 sdet.innerHTML=`<div><span class="pill l">Step ${i+1} of ${ST.length}</span><h3>${s[0]}</h3><p>${s[1]}</p></div><div class="vis">${vis}</div>`;
 const af=sdet.querySelector('.aff');if(af)requestAnimationFrame(()=>requestAnimationFrame(()=>af.classList.add('go')));
}
let si=0,auto=null;showStep(0);
sb.forEach(b=>b.addEventListener('click',()=>{clearInterval(auto);auto=1;showStep(+b.dataset.i)}));
new IntersectionObserver(e=>{if(e[0].isIntersecting&&!auto&&!RM){auto=setInterval(()=>{si=(si+1)%ST.length;showStep(si)},3600)}},{threshold:.4}).observe(steps);

/* tabs */
$$('.tabs').forEach(t=>{const g=t.dataset.g,bs=[...t.children],sw=[...$(`.swap[data-g="${g}"]`).children],why=[...$(`.why[data-g="${g}"]`).children];
 bs.forEach(b=>b.addEventListener('click',()=>{const v=+b.dataset.v;bs.forEach(x=>x.classList.toggle('on',x===b));sw.forEach((el,j)=>el.style.opacity=j===v?1:0);why.forEach((d,j)=>d.hidden=j!==v)}));});

/* hotspots */
const dots=$$('.dot'),lb=$$('#leg button');
function pick(i){dots.forEach((d,j)=>d.classList.toggle('on',j==i));lb.forEach((b,j)=>b.classList.toggle('on',j==i))}
[...dots,...lb].forEach(el=>{el.addEventListener('click',()=>pick(el.dataset.i));el.addEventListener('mouseenter',()=>pick(el.dataset.i))});pick(0);

/* whatsapp story */
const N=[['Arun K','#1FA855','+91 98470 2••••'],['Fathima','#D3396D','+91 94460 1••••'],['Rajesh','#7F66FF','+91 90370 5••••'],['Meera S','#FA6533','+91 97450 8••••'],['Anil Kumar','#027EB5','+91 98950 3••••'],['Divya','#C4532D','+91 70120 6••••'],['Joseph','#5E47DE','+91 94950 4••••'],['Sana','#06CF9C','+91 81290 7••••']];
const T=[['Doctor is it ok to brush after the filling?',0],['Scaling done. Review in 6 months.',1],['',2],['Can I come at 5 today?',0],['Aligner tray 4 started 👍',0],['Payment received, thanks.',1],['Please send prescription',0],['',3],['Is Dr Amritha available tomorrow?',0],['Filling done, avoid hard food today.',1]];
const Y=['Today','Yesterday','Monday','12 March 2024','4 January 2024','18 August 2023','2 February 2022','9 November 2021'];
const ck='<svg viewBox="0 0 16 10"><path d="M1 5.5l2.6 2.6L9.5 2M6 8l.2.2L12.5 2"/></svg>';
let html='',k=0,last=-1;
for(let d=0;d<Y.length;d++){html+=`<div class="dt"><span>${Y[d]}</span></div>`;last=-1;
 for(let m=0;m<5;m++){const [txt,kind]=T[(k*3+d)%T.length];const me=kind==1;const who=k%N.length;const first=me?last!=='me':last!==who;
  const h=String(9+(k*7)%9).padStart(2,'0')+':'+String((k*13)%60).padStart(2,'0');
  const body=kind==2?`<div class="px"></div>X-ray`:kind==3?`<div class="px rx"></div>Prescription`:txt;
  const name=!me&&first?`<b style="color:${N[who][1]}">${N[who][2]}<i>~${N[who][0]}</i></b>`:'';
  html+=`<div class="m${me?' me':''}${first?' t':''}">${name}${body}<span class="sp"></span><span class="tm">${h}${me?ck:''}</span></div>`;
  last=me?'me':who;k++}}
html+=`<div class="dt"><span>5 October 2021</span></div><div class="m me t hit" id="hit"><div class="px rx"></div><mark>Lakshmi</mark> Menon: root canal done, upper left. Prescription attached.<span class="sp"></span><span class="tm">11:20${ck}</span></div>`;
const roll=$('#roll');roll.innerHTML=html;
const hit=$('#hit'),waq=$('#waq'),wan=$('#wan'),wab=$('#wab'),dfq=$('#dfq'),dfr=$('#dfr'),feed=roll.parentElement;
const Q='Lakshmi';let vis=false;
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(feed);
function frame(t){
 const c=(t/1000)%11;
 waq.textContent=Q.slice(0,Math.min(Q.length,Math.floor(c/0.18)));
 dfq.textContent=Q.slice(0,Math.min(Q.length,Math.floor(c/0.14)));
 dfr.classList.toggle('off',c<1.3);
 const max=hit.offsetTop-feed.clientHeight/2;
 const sp=Math.min(1,Math.max(0,(c-1.6)/6.4)),e=sp<.5?2*sp*sp:1-((-2*sp+2)**2)/2;
 roll.style.transform=`translateY(${-e*max}px)`;
 wan.textContent=c<1.6?'':(c<8?Math.max(1,Math.round(23-e*22))+' of 23':'1 of 23');
 wab.textContent=c<8?'Still scrolling back…':'Found it, after scrolling past everyone else';
 wab.style.opacity=c<1.6?0:1;
}
if(RM){frame(9000)}else{let t0=null;const loop=t=>{if(vis){if(t0===null)t0=t;frame(t-t0)}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
}
