{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
$('#sv').innerHTML=C.services.map(([t,w,g,l,h,k])=>`<li class="r" data-p><div><h3>${t}</h3><ul class="kc" aria-label="Built with">${k.map(x=>`<li${x==='Voice agents'?' class="o"':''}>${x}</li>`).join('')}</ul></div><div class="d"><p>${w}</p><p class="get"><b>What you get</b>${g}</p><a href="${h}">${l}</a></div></li>`).join('');
$('#stl').innerHTML=C.sites.map(([n,d,w,i,u,c,m])=>`<article class="st" data-p><div class="fr" style="--c:${c}"><img loading="lazy" src="../../../public/work/${i}.webp" alt="${n} home page">${m?`<div class="ph"><div><img loading="lazy" src="../../../public/work/${m}.webp" alt="${n} on a phone"></div></div>`:''}</div><div><h3>${n}</h3><p>${d}</p><p class="w">${w}</p><a href="${u}" target="_blank" rel="noopener">Visit the site</a></div></article>`).join('');
$('#gr').innerHTML=C.stack.map(([n,d,,l],i)=>`<div class="grp${i?'':' on'}"><h3>${n}</h3><p>${d}</p><ul>${l.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></div>`).join('');
$('#dots').innerHTML=C.stack.map(([n])=>`<button type="button">${n}</button>`).join('');$$('#dots button').forEach((b,i)=>b.onclick=()=>{const s=$('#stack');scrollTo({top:s.offsetTop+(s.offsetHeight-innerHeight)*(i+.5)/4,behavior:calm?'auto':'smooth'})});$$('.grp li').forEach(e=>e.onpointerenter=()=>Stage.press([e.firstChild.textContent]));
$('#pr').innerHTML=C.process.map(([t,a,b],i)=>`<li><h3>${t}</h3><p>${a}</p><p>${b}</p></li>`).join('');
$('#fq').innerHTML=C.faq.map(([q,a,d,l,h],i)=>`<div><button type="button" id="q${i}" aria-expanded="${!i}" aria-controls="a${i}">${q}</button><div class="an${i?'':' on'}" id="a${i}" role="region" aria-labelledby="q${i}"><strong>${a}</strong><div><p>${d}</p><a href="${h}">${l}</a></div></div></div>`).join('');
$$('#fq button').forEach((b,i)=>b.onclick=()=>$$('#fq button').forEach((x,j)=>{const on=innerWidth<=860&&i===j&&b.dataset.o==='1'?false:i===j;x.setAttribute('aria-expanded',on);x.dataset.o=on?'1':'';$('#a'+j).classList.toggle('on',on)}));$('#q0').dataset.o='1';
$('#fl').innerHTML=C.flow.map(([w,t,d])=>`<li><small>${w}</small><b>${t}</b><p>${d}</p></li>`).join('');
$('#sw').innerHTML=C.arnio.map(([i,t,d],n)=>`<img ${n?'loading="lazy"':'class="on"'} src="../../../public/work/ar-${i}.webp" alt="Arnio ${t} screen">`).join('');
$('#tabs').innerHTML=C.arnio.map(([,t],n)=>`<button type="button" aria-pressed="${!n}">${t}</button>`).join('');
const chips=(id,n,a)=>$(id).innerHTML=a.map((t,i)=>`<label><input type="radio" name="${n}" id="${n}${i}" value="${t}"${i?'':' checked'}><span>${t}</span></label>`).join('');
chips('#c1','kind',C.kind);chips('#c2','now',C.now);

// Arnio screen switcher
let shot=-1,locked=0;const setShot=n=>{if(n===shot)return;shot=n;$$('#sw img').forEach((e,i)=>e.classList.toggle('on',i===n));$$('#tabs button').forEach((e,i)=>e.setAttribute('aria-pressed',i===n));$('#cap').textContent=C.arnio[n][2]};
setShot(0);$$('#tabs button').forEach((b,i)=>b.onclick=()=>{const a=$('#arn'),r=a.offsetHeight-innerHeight;if(innerWidth>900)scrollTo({top:a.offsetTop+r*(i+.5)/4,behavior:calm?'auto':'smooth'});else setShot(i)});

// Names marked data-fit fill their column. Text never animates on scroll.
const wide=(e,s)=>{e.style.fontSize=s+'px';const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width};
const fit=()=>{$$('[data-fit]').forEach(e=>{const W=e.parentElement.clientWidth-parseFloat(getComputedStyle(e.parentElement).paddingLeft)*2;if(W>0)e.style.fontSize=Math.min(innerHeight*(+(e.dataset.max||44))/100,100*W/wide(e,100)*.985)+'px'});
 const W=innerWidth-parseFloat(getComputedStyle($('.hero')).paddingLeft)*2;if(W<=0||!$('#word').offsetParent)return;const c=document.createElement('canvas').getContext('2d');c.font='600 100px "Inter Tight"';const m=Math.max(...C.words.map(w=>c.measureText(w[0]).width-w[0].length*6));$('#word').style.fontSize=Math.min(100*W/m,innerHeight*.33)+'px'};
let wi=0;const word=$('#word');word.innerHTML=`<span>${C.words[0][0]}</span>`;
const nextWord=()=>{if(calm||document.hidden||scrollY>innerHeight)return;const w=word.firstChild;w.animate([{transform:'none'},{transform:'translateY(-110%)'}],{duration:320,easing:'cubic-bezier(.6,0,.9,.4)'}).onfinish=()=>{wi=(wi+1)%C.words.length;w.textContent=C.words[wi][0];w.animate([{transform:'translateY(110%)'},{transform:'none'}],{duration:650,easing:'cubic-bezier(.16,1,.3,1)'});Stage.press(C.words[wi][1])}};

// Shared state read by the 3D keyboard
window.Stage={at:'hero',group:0,vis:true,press(){},p:0};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const stack=$('#stack'),con=$('#brief'),hero=$('.hero');let inCase=false;
const scroll=()=>{const H=innerHeight;if(inCase){Stage.vis=false}else{
 const rs=stack.getBoundingClientRect(),rc=con.getBoundingClientRect(),rh=hero.getBoundingClientRect();
 const at=rh.bottom>0?'hero':rs.top<H&&rs.bottom>0?'stack':rc.top<H&&rc.bottom>0?'contact':'';
 Stage.vis=!!at;if(at&&at!==Stage.at){Stage.at=at;Stage.enter&&Stage.enter()}$('#gl').classList.toggle('dark',Stage.at==='stack');
 Stage.p=at==='hero'?clamp(-rh.top/H):0;
 if(at==='stack'){const g=Math.min(3,Math.floor(clamp(-rs.top/(rs.height-H))*4));if(g!==Stage.group||!$('#dots .on')){Stage.group=g;$$('.grp').forEach((e,i)=>e.classList.toggle('on',i===g));$$('#dots button').forEach((e,i)=>e.classList.toggle('on',i===g))}}}
 $$('[data-p]').forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom<-50||r.top>H+50)return;const pj=e.classList.contains('pj');e.style.setProperty('--p',calm?1:clamp((H-r.top)/(H*(pj?1:.75))).toFixed(3));
  if(pj&&innerWidth>900){const q=clamp(-r.top/(r.height-H));e.querySelectorAll('.scr').forEach(m=>{m.style.transform=`translateY(${-q*Math.max(0,m.offsetHeight-m.parentElement.offsetHeight)}px)`});if(e.id==='arn')setShot(Math.min(3,Math.floor(q*4)))}
  else if(pj){const q=clamp((H*.6-r.top)/r.height);e.querySelectorAll('.scr').forEach(m=>{m.style.transform=`translateY(${-q*Math.max(0,m.offsetHeight-m.parentElement.offsetHeight)}px)`})}});};
let tick=0;const ask=()=>{if(!tick){tick=1;requestAnimationFrame(()=>{tick=0;scroll()})}};
addEventListener('scroll',ask,{passive:true});let lastW=0;addEventListener('resize',()=>{if(innerWidth!==lastW){lastW=innerWidth;fit()}ask()});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(e=>io.observe(e));

// Case studies open as their own view
let back=0;const route=()=>{const h=location.hash.slice(1),c=h.startsWith('case-')&&document.getElementById(h);if(c&&!inCase)back=route.y||0;$$('.case').forEach(e=>e.hidden=e!==c);$('#home').hidden=!!c;inCase=!!c;$('#gl').style.display=c?'none':'';
 fit();if(c)scrollTo(0,0);else if(h){const t=document.getElementById(h);if(t)scrollTo(0,h==='work'&&back?back:t.getBoundingClientRect().top+scrollY-(h==='sites'?40:0))}if(!c)back=0;scroll()};
addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const h=a.getAttribute('href').slice(1),t=document.getElementById(h);if(!t)return;e.preventDefault();route.y=scrollY;const wasCase=inCase;
 if(h.startsWith('case-')||wasCase){if(location.hash==='#'+h)history.replaceState(null,'','#');location.hash=h}else t.scrollIntoView({behavior:calm?'auto':'smooth'})});
addEventListener('hashchange',route);

// Answer flow in the case study
const fl=$$('#fl li');let ft=0;$('#fb').onclick=()=>{clearInterval(ft);let i=0;const on=n=>fl.forEach((e,j)=>e.classList.toggle('on',j===n));on(0);ft=setInterval(()=>{i+=1;on(i);if(i>=fl.length)clearInterval(ft)},900)};

// Clock
const clock=()=>{const f=z=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:z}).format(new Date());$('#clk').textContent=f('Asia/Karachi');const d=(300+new Date().getTimezoneOffset())/60,a=Math.abs(d),n=a===1?'1 hour':a+' hours';
 $('#tzt').textContent=d===0?'That is the time in Lahore. We are in the same time zone.':`That is the time in Lahore. I am ${n} ${d>0?'ahead of':'behind'} you, and I reply by email, so nothing waits for a call.`};clock();setInterval(clock,2e4);

// Brief builder
const val=n=>$(`input[name=${n}]:checked`).value,lines=()=>{const k=val('kind'),role=k===C.kind[4],s=role?'A role on our team':k==='Not sure yet'?'A project':'Project: '+k.toLowerCase(),b=['Hi Asif,','',role?'I would like to talk about a role on our team.':k==='Not sure yet'?'I have a project and I am not sure yet what it needs.':`I need a ${k.toLowerCase()}.`,{0:'Right now it is just an idea.',1:'I already have a design.',2:'I have a live site today.',3:'It is half built.'}[C.now.indexOf(val('now'))]];
 if(role)b.splice(3,1);const l=$('#lk').value.trim(),m=$('#ms').value.trim(),n=$('#nm').value.trim();if(l)b.push('Link: '+l);if(m)b.push('',m);b.push('',n||'[your name]');return[s,b.join('\n')]};
const draw=()=>{const[s,b]=lines();$('#ml').innerHTML=`<b>${esc(s)}</b>${esc(b)}`;$('#snd').href=`mailto:hello@asifzulfiqar.xyz?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`};
$('#fm').addEventListener('input',()=>{draw();Stage.press(["Let's talk"])});$('#fm').onsubmit=e=>e.preventDefault();
$('#cp').onclick=async()=>{const[s,b]=lines();let t='Copied';try{await navigator.clipboard.writeText(`To: hello@asifzulfiqar.xyz\nSubject: ${s}\n\n${b}`)}catch{t='Select the text above to copy'}$('#cp').textContent=t;Stage.press(["Let's talk"]);setTimeout(()=>$('#cp').textContent='Copy the email',2200)};
draw();lastW=innerWidth;route();document.fonts.ready.then(()=>{fit();scroll()});document.fonts.load('600 40px "Inter Tight"').then(()=>{fit();scroll()});
setInterval(nextWord,3000);
}
