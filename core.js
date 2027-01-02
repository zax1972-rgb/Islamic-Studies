'use strict';
/* Shared helpers: storage, sound, speech, small UI parts */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const h=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const SRC=n=>window.IMG?IMG[n]:`img/${n}.webp`;
/* From Year 7 the small cartoon pictures give way to photographs (img list: data/photos.json) */
let PHOTO=new Set;fetch('data/photos.json').then(r=>r.json()).then(a=>PHOTO=new Set(a)).catch(()=>{});
const pic=(n,c='',alt='')=>!n?'':YEAR>6&&/^[uke]_/.test(n)?(PHOTO.has(n)?`<img class="${c} ph" src="photos/i/${n}.webp" alt="${esc(alt)}" draggable="false">`:''):`<img class="${c}" src="${SRC(n)}" alt="${esc(alt)}" draggable="false">`;
const photo=(id,c='')=>id?`<img class="${c}" src="photos/${id}.webp" alt="" decoding="async" draggable="false">`:'';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY='deen-explorers-1';
const S=(()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  return Object.assign({year:0,stars:{},seen:{},played:{},snd:1,read:null},d)})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let LSET=null;                     // the list the open lesson belongs to
const base=L=>`#/${L.wor?'w':L.set?'s':'l'}/${L.id}`;
/* schools of thought: the How to Worship guides change with this switch */
const SCHOOLS=[['hanafi','Hanafi'],['maliki','Maliki'],['shafii','Shafi’i'],['hanbali','Hanbali']];
/* {$:[a,b,c,d]} holds one version for each school; null means the school leaves it out */
function pick(o,s){if(Array.isArray(o)){const r=o.map(x=>pick(x,s));return o.some(x=>x&&typeof x==='object'&&x.$)?r.filter(x=>x!==null):r}if(o&&typeof o==='object'){if(o.$)return pick(o.$[s],s);const r={};for(const k in o)r[k]=pick(o[k],s);return r}return o}
/* Years 7 to 10 grow up step by step: theme classes y7, y8, y9, y10 */
const theme=(full)=>{document.body.className=[YEAR>6?'sec y'+YEAR:'',full?'full':''].join(' ').trim()};
let YEAR=1;                       // the year of the page being shown
const readOn=()=>S.read===null?YEAR<=2:!!S.read;
/* ---------- sound effects (short notes only, no music) ---------- */
let AC;
function tone(f,t=0,d=.12,type='sine',v=.12){if(!S.snd||YEAR>8)return;if(YEAR>7)v*=.5;try{AC=AC||new (window.AudioContext||webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d+.02)}catch(e){}}
const sfx={pop(){tone(620,0,.07,'triangle')},yes(){tone(660,0,.1);tone(990,.09,.16)},no(){tone(210,0,.16,'triangle',.1)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.2))},tick(){tone(900,0,.03,'square',.03)}};
/* ---------- read aloud ---------- */
let voices=[];const loadV=()=>{voices=window.speechSynthesis?speechSynthesis.getVoices():[]};loadV();if(window.speechSynthesis)speechSynthesis.onvoiceschanged=loadV;
function say(t,force){if(!window.speechSynthesis||(!force&&!readOn()))return;
  t=String(t).replace(/ﷺ/g,', peace be upon him,').replace(/\(RA\)/g,'').replace(/\(AS\)/g,', peace be upon him,').replace(/[\u0600-\u06ff\ufb50-\ufdff]+/g,' ').replace(/\p{Extended_Pictographic}/gu,'').replace(/’/g,"'").replace(/\s+/g,' ').trim();
  if(!t)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);const v=voices.find(v=>/en[-_]GB/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));if(v)u.voice=v;u.lang='en-GB';u.rate=YEAR<=2?.85:.95;speechSynthesis.speak(u)}
const hush=()=>{try{speechSynthesis.cancel()}catch(e){}stopAyah()};
let AY=null;
function stopAyah(){if(AY){AY.pause();AY.src='';AY=null;$$('.playing').forEach(e=>e.classList.remove('playing'))}}
function playAyah([s,a,b],btn){if(AY){stopAyah();return}try{speechSynthesis.cancel()}catch(e){}const p=n=>String(n).padStart(3,'0');let i=a;AY=new Audio();btn.classList.add('playing');
  const go=()=>{if(!AY)return;AY.src=`https://everyayah.com/data/Husary_128kbps/${p(s)}${p(i)}.mp3`;AY.play().catch(()=>{if(AY){stopAyah();toast('The recitation needs the internet. Try again in a moment.')}})};
  AY.onended=()=>{i<b?(i++,go()):stopAyah()};go()}
/* ---------- little UI parts ---------- */
let tT;function toast(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(tT);tT=setTimeout(()=>e.className='',2800)}
function confetti(n=70){if(calm()||YEAR>8)return;if(YEAR>6)n=YEAR>7?16:36;const c=h('<div class="confetti" aria-hidden="true"></div>'),C=['#ffc531','#ff6b57','#2fa866','#12a5b5','#7b4fd0','#fff'];
  for(let i=0;i<n;i++)c.append(h(`<i style="left:${Math.random()*100}%;background:${C[i%6]};animation-delay:${Math.random()*.6}s;animation-duration:${1.6+Math.random()*1.4}s;--r:${Math.random()*900-450}deg;--x:${Math.random()*160-80}px"></i>`));document.body.append(c);setTimeout(()=>c.remove(),3800)}
const LEVEL=['Not started','Developing','Secure','Mastered'];
const starRow=(n,c='')=>YEAR>8?`<span class="lvl l${n} ${c}">${LEVEL[n]}</span>`:`<span class="stars ${c}" role="img" aria-label="${n} out of 3 stars">${[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=n?'on':''}"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.800 9.200l7.100-.9z"/></svg>`).join('')}</span>`;
/* the lantern: our lesson marker. lit = glowing */
/* one design in ten steps: flat drawing in Year 1, aged brass and glass by Year 10 */
const lantern=(lit,num='',c='',y=YEAR)=>y>1?`<span class="lan im ${lit?'lit':''} ${y>6?'real':''} ${c}" aria-hidden="true"><img src="img/lan${y}_${lit?1:0}.webp" alt="" draggable="false">${num!==''?`<b>${num}</b>`:''}</span>`:`<svg class="lan ${lit?'lit':''} ${c}" viewBox="0 0 80 112" aria-hidden="true"><path class="ring" d="M40 4a8 8 0 1 1-.01 0" fill="none" stroke-width="4"/><path class="cap" d="M40 16l19 17H21z"/><rect class="cap" x="17" y="32" width="46" height="7" rx="3"/><path class="glass" d="M20 39h40l7 22-9 31H22l-9-31z"/>${lit?'<path class="flame" d="M40 48c10 13 13 18 13 26a13 13 0 0 1-26 0c0-8 3-13 13-26z"/>':''}<path class="bar" d="M20 39l-7 22 9 31M60 39l7 22-9 31" fill="none" stroke-width="4" stroke-linejoin="round"/><rect class="cap" x="18" y="91" width="44" height="8" rx="3"/><rect class="cap" x="26" y="99" width="28" height="7" rx="3"/>${num!==''?`<text x="40" y="76" text-anchor="middle">${num}</text>`:''}</svg>`;
const ICON={back:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',home:'M3 11.500L12 4l9 7.500M6 10v10h12V10',snd:'M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12',mute:'M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5',ear:'M4 5h16v11H9l-5 4zM8 9h8M8 12.500h5',full:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',x:'M5 5l14 14M19 5L5 19',play:'M8 5v14l11-7z',lock:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',adult:'M12 4a4 4 0 1 1-.01 0M4 21c0-5 3.500-8 8-8s8 3 8 8',book:'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',print:'M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z',re:'M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500'};
const ic=(n)=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
function modal(html,cls=''){closeModal();const m=h(`<div class="veil"><div class="box ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>`),was=document.activeElement;$('#modal').append(m);m.addEventListener('pointerdown',e=>{if(e.target===m)closeModal()});m.back=was;$('.box',m).focus();return $('.box',m)}
function closeModal(){const m=$('#modal').firstElementChild;if(m){m.remove();try{m.back&&m.back.focus()}catch(e){}}}
