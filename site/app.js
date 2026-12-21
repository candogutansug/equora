// Equora sitesi: data/companies.json dosyasını okur ve sayfaları çizer.
{
const T={
 tr:{navOv:'Genel bakış',navCo:'Şirketler',navCmp:'Karşılaştır',navWl:'İzleme listesi',search:'Şirket ara',searchPh:'Şirket veya hisse kodu ara',all:'Tümü',us:'ABD',trk:'Türkiye',
  ovT:'Kim büyürken kâr da ediyor?',ovSub:n=>`${n} şirketin son açıklanan yıllık sonuçları: yatay eksen gelir büyümesi, dikey eksen net kâr marjı.`,rankT:'Net kâr marjı sıralaması',tblT:'Tüm şirketler',thCo:'Şirket',
  histT:'Gelir ve net kâr',mgT:'Net kâr marjı',segT:'Gelir dağılımı',aiSum:'Araştırma özeti',aiTag:'Özet yapay zekâ yardımıyla yazıldı, yatırım tavsiyesi değildir.',
  cmpT:'Şirketleri karşılaştır',cmpNote:'Şirketler farklı para birimlerinde raporladığı için tutarlar yerine oranlar karşılaştırılıyor.',wlT:'İzleme listesi',
  f1:d=>`Veriler ${d} tarihinde güncellendi. ABD şirketleri SEC EDGAR’dan, Türk şirketleri KAP’ta açıklanan sonuçlardan alınır (milyar). Türk şirketlerinin TL tutarları enflasyon muhasebesine (TMS 29) göredir.`,f2:'Equora by Cadem. Bu site yatırım tavsiyesi değildir.',
  rev:'Gelir',ni:'Net kâr',nm:'Net kâr marjı',gr:'Gelir büyümesi',op:'Faaliyet kârı',ebitda:'FAVÖK',opm:'Faaliyet marjı',ebm:'FAVÖK marjı',ocf:'Faaliyet nakit akışı',fcf:'Serbest nakit akışı',na:'—',watch:'İzlenecekler',add:'+ İzle',added:'İzleniyor',vs:'önceki yıla göre',period:'Dönem',wlEmpty:'Henüz şirket eklemedin. Bir şirket sayfasında “+ İzle” düğmesine bas.',bn:'mlr',niGr:'Net kâr değişimi',opmc:'Faaliyet / FAVÖK marjı',pick:'En az bir şirket seç.',axX:'Gelir büyümesi',axY:'Net kâr marjı',
  stale:'Bu dönemin özeti henüz yazılmadı.',flag:'Bu şirketin verisinde kontrol bekleyen bir durum var:',loadErr:'Veriler yüklenemedi. Sayfayı yenile.'},
 en:{navOv:'Overview',navCo:'Companies',navCmp:'Compare',navWl:'Watchlist',search:'Search companies',searchPh:'Search company or ticker',all:'All',us:'US',trk:'Turkey',
  ovT:'Who is growing and still profitable?',ovSub:n=>`Latest reported annual results for ${n} companies: horizontal axis is revenue growth, vertical axis is net margin.`,rankT:'Net margin ranking',tblT:'All companies',thCo:'Company',
  histT:'Revenue and net income',mgT:'Net margin',segT:'Revenue mix',aiSum:'Research summary',aiTag:'Summary written with AI assistance, not investment advice.',
  cmpT:'Compare companies',cmpNote:'Companies report in different currencies, so ratios are compared instead of amounts.',wlT:'Watchlist',
  f1:d=>`Data updated on ${d}. US companies come from SEC EDGAR, Turkish companies from results published on KAP (billions). Turkish companies’ TRY figures are inflation-adjusted (IAS 29).`,f2:'Equora by Cadem. This site is not investment advice.',
  rev:'Revenue',ni:'Net income',nm:'Net margin',gr:'Revenue growth',op:'Operating income',ebitda:'EBITDA',opm:'Operating margin',ebm:'EBITDA margin',ocf:'Operating cash flow',fcf:'Free cash flow',na:'—',watch:'What to watch',add:'+ Watch',added:'Watching',vs:'vs prior year',period:'Period',wlEmpty:'No companies yet. Press “+ Watch” on a company page.',bn:'bn',niGr:'Net income change',opmc:'Operating / EBITDA margin',pick:'Pick at least one company.',axX:'Revenue growth',axY:'Net margin',
  stale:'The summary for this period has not been written yet.',flag:'This company’s data has an item awaiting review:',loadErr:'Could not load data. Please refresh.'}
};
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D=[],UPD='',L='tr',F='all',cur='',wl=['NVDA','ASELS','THYAO'],sel=['AAPL','MSFT','NVDA','ASELS','TCELL'];
try{const s=JSON.parse(localStorage.getItem('equora')||'{}');if(s.L)L=s.L;if(Array.isArray(s.wl))wl=s.wl;if(Array.isArray(s.sel))sel=s.sel}catch(e){}
const save=()=>{try{localStorage.setItem('equora',JSON.stringify({L,wl,sel}))}catch(e){}};
const t=k=>T[L][k];
const nm=d=>L==='en'&&d.en?d.en:d.n;
const lc=()=>L==='tr'?'tr-TR':'en-US';
const num=(v,f=1)=>v.toLocaleString(lc(),{minimumFractionDigits:f,maximumFractionDigits:f});
const money=(v,c)=>v==null?t('na'):(c==='USD'?'$':'\u20ba')+num(v)+' '+t('bn');
const pct=v=>v==null?t('na'):(v>0?'+':'')+num(v)+'%';
const ratio=v=>v==null?t('na'):num(v)+'%';
const last=a=>a[a.length-1],prev=a=>a[a.length-2];
const m=d=>({nm:last(d.ni)/last(d.rev)*100,gr:d.rev.length>1?(last(d.rev)/prev(d.rev)-1)*100:null,niGr:d.ni.length>1&&prev(d.ni)>0?(last(d.ni)/prev(d.ni)-1)*100:null,opm:d.op==null?null:d.op/last(d.rev)*100});
const col=d=>d.c==='US'?'var(--slate)':'var(--red)';
const W=el=>Math.max(300,el.clientWidth||el.parentNode.clientWidth||600);

function applyLang(){
 document.documentElement.lang=L;
 document.querySelectorAll('[data-i]').forEach(e=>{const v=t(e.dataset.i);if(typeof v==='string')e.textContent=v});
 document.querySelectorAll('[data-ip]').forEach(e=>e.placeholder=t(e.dataset.ip));
 $('l-tr').setAttribute('aria-pressed',L==='tr');$('l-en').setAttribute('aria-pressed',L==='en');
 $('ovSub').textContent=t('ovSub')(D.length);
 $('f1').textContent=t('f1')(UPD?new Date(UPD+'T12:00:00').toLocaleDateString(lc(),{day:'numeric',month:'long',year:'numeric'}):'');
}
function view(){const h=location.hash.slice(1).toUpperCase();return h==='COMPARE'?'cmp':h==='WATCHLIST'?'wl':D.some(d=>d.t===h)?'co':'ov'}
function list(){
 const q=$('q').value.trim().toLocaleLowerCase('tr'),v=view();
 const rows=D.filter(d=>(F==='all'||d.c===F)&&(!q||(d.t+' '+d.n+' '+(d.en||'')).toLocaleLowerCase('tr').includes(q)));
 $('list').innerHTML=rows.map(d=>`<li><a href="#${d.t.toLowerCase()}" aria-current="${d.t===cur&&v==='co'}"><span class="tk">${esc(d.t)}</span><span class="nm">${esc(nm(d))}</span><span class="fl" style="color:${col(d)}">${d.c==='US'?t('us'):t('trk')}</span></a></li>`).join('');
}

// Dağılım grafiği: etiketler çakışmasın diye her nokta için 4 konum denenir.
function scatter(){
 const svg=$('sc'),w=W(svg),h=Math.round(Math.min(480,Math.max(320,w*.58)));
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('height',h);
 const P={l:46,r:16,t:22,b:40},pts=D.map(d=>({d,...m(d)})).filter(p=>p.gr!=null);
 const xs=pts.map(p=>p.gr),ys=pts.map(p=>p.nm);
 const x0=Math.floor(Math.min(-10,...xs)/10)*10,x1=Math.ceil(Math.max(20,...xs)/10)*10,y0=Math.min(0,Math.floor(Math.min(...ys)/10)*10),y1=Math.ceil(Math.max(20,...ys)/10)*10;
 const X=v=>P.l+(v-x0)/(x1-x0)*(w-P.l-P.r),Y=v=>h-P.b-(v-y0)/(y1-y0)*(h-P.t-P.b);
 const sx=Math.ceil((x1-x0)/6/10)*10||10,sy=Math.ceil((y1-y0)/5/5)*5||5;
 let s='';
 for(let v=Math.ceil(x0/sx)*sx;v<=x1;v+=sx)s+=`<line x1="${X(v)}" x2="${X(v)}" y1="${P.t}" y2="${h-P.b}" stroke="var(--rule)"/><text x="${X(v)}" y="${h-P.b+16}" text-anchor="middle">${v}%</text>`;
 for(let v=Math.ceil(y0/sy)*sy;v<=y1;v+=sy)s+=`<line x1="${P.l}" x2="${w-P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${P.l-6}" y="${Y(v)+4}" text-anchor="end">${v}%</text>`;
 s+=`<line x1="${X(0)}" x2="${X(0)}" y1="${P.t}" y2="${h-P.b}" stroke="var(--ink)" stroke-width="1.5"/>`;
 s+=`<text x="${w-P.r}" y="${h-6}" text-anchor="end" style="fill:var(--ink);font-weight:600">${t('axX')} \u2192</text><text x="${P.l+4}" y="${P.t-8}" style="fill:var(--ink);font-weight:600">\u2191 ${t('axY')}</text>`;
 const boxes=pts.map(p=>({x:X(p.gr)-9,y:Y(p.nm)-9,w:18,h:18}));
 const hit=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
 const labels=[];
 pts.sort((a,b)=>b.nm-a.nm).forEach(p=>{
  const cx=X(p.gr),cy=Y(p.nm),lw=p.d.t.length*7.6+4,lh=14;
  const opts=[];
  for(const dy of [-7,-21,7,-35,21,-49,35])for(const o of [[cx+12,'start'],[cx-12-lw,'end']])opts.push([o[0],cy+dy,o[1]]);
  opts.splice(2,0,[cx-lw/2,cy-26,'middle'],[cx-lw/2,cy+12,'middle']);
  let pick=null,bestN=1e9;
  for(const o of opts){const b={x:o[0],y:o[1],w:lw,h:lh};if(b.x<0||b.x+lw>w||b.y<0||b.y+lh>h-P.b+12)continue;const n=[...boxes,...labels].filter(x=>hit(b,x)).length;if(n<bestN){bestN=n;pick=o;if(!n)break}}
  pick=pick||opts[0];
  if(Math.abs(pick[1]-(cy-7))>20)s+=`<line x1="${cx}" y1="${cy}" x2="${pick[2]==='end'?pick[0]+lw:pick[2]==='start'?pick[0]:pick[0]+lw/2}" y2="${pick[1]+7}" stroke="var(--mute)" stroke-width="1"/>`;
  labels.push({x:pick[0],y:pick[1],w:lw,h:lh});
  const tx=pick[2]==='start'?pick[0]:pick[2]==='end'?pick[0]+lw:pick[0]+lw/2;
  s+=`<a href="#${p.d.t.toLowerCase()}"><circle cx="${cx}" cy="${cy}" r="8" fill="${col(p.d)}" fill-opacity=".85" stroke="var(--bg)" stroke-width="2"><title>${esc(nm(p.d))}: ${pct(p.gr)}, ${ratio(p.nm)}</title></circle><text x="${tx}" y="${pick[1]+11}" text-anchor="${pick[2]}" style="fill:var(--ink);font-weight:600">${esc(p.d.t)}</text></a>`;
 });
 svg.innerHTML=s;
}
function overview(){
 const r=D.map(d=>[d,m(d)]).sort((a,b)=>b[1].nm-a[1].nm),mx=Math.max(...r.map(x=>Math.abs(x[1].nm)))||1;
 $('rank').innerHTML=r.map(([d,v])=>`<div class="cr"><span>${esc(d.t)}</span><div class="tr"><div class="fi${v.nm<0?' neg':d.c==='TR'?' tr2':''}" style="width:${Math.abs(v.nm)/mx*100}%"></div></div><b>${ratio(v.nm)}</b></div>`).join('');
 $('tbl').tBodies[0].innerHTML=r.map(([d,v])=>`<tr data-t="${esc(d.t)}"><td><b>${esc(d.t)}</b> ${esc(nm(d))}</td><td>${esc(last(d.y))}</td><td class="n">${money(last(d.rev),d.cur)}</td><td class="n ${v.gr>=0?'up':'dn'}">${pct(v.gr)}</td><td class="n">${ratio(v.nm)}</td></tr>`).join('');
 scatter();
}
function cols(d){
 const svg=$('cols'),w=W(svg),h=260,P={l:52,r:8,t:16,b:30};
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('height',h);
 const lo=Math.min(0,...d.ni),mx=Math.max(...d.rev)*1.12,n=d.y.length,gw=(w-P.l-P.r)/n,bw=Math.min(56,gw*.32);
 const Y=v=>h-P.b-(v-lo)/(mx-lo)*(h-P.t-P.b);
 let s='';
 for(let i=0;i<=4;i++){const v=lo+(mx-lo)/4*i;s+=`<line x1="${P.l}" x2="${w-P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${P.l-6}" y="${Y(v)+4}" text-anchor="end">${num(v,0)}</text>`}
 d.y.forEach((y,i)=>{const cx=P.l+gw*i+gw/2,ni=d.ni[i];
  s+=`<rect x="${cx-bw-2}" y="${Y(d.rev[i])}" width="${bw}" height="${Y(0)-Y(d.rev[i])}" fill="var(--soft)"><title>${t('rev')} ${esc(y)}: ${money(d.rev[i],d.cur)}</title></rect>`;
  s+=`<rect x="${cx+2}" y="${Math.min(Y(ni),Y(0))}" width="${bw}" height="${Math.abs(Y(0)-Y(ni))}" fill="var(--red)"><title>${t('ni')} ${esc(y)}: ${money(ni,d.cur)}</title></rect>`;
  s+=`<text x="${cx-bw/2-2}" y="${Y(d.rev[i])-5}" text-anchor="middle" style="fill:var(--ink)">${num(d.rev[i],0)}</text>`;
  s+=`<text x="${cx}" y="${h-10}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${esc(y)}</text>`});
 svg.innerHTML=s;
}
function line(d){
 const svg=$('line'),w=W(svg),h=170,P={l:52,r:24,t:22,b:28};
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('height',h);
 const v=d.y.map((_,i)=>d.ni[i]/d.rev[i]*100),lo=Math.min(0,...v),mx=Math.ceil(Math.max(...v,5)/10)*10+5,n=v.length;
 const X=i=>n===1?w/2:P.l+i*(w-P.l-P.r)/(n-1),Y=x=>h-P.b-(x-lo)/(mx-lo)*(h-P.t-P.b);
 let s=`<line x1="${P.l}" x2="${w-P.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--rule)"/>`;
 s+=`<polyline points="${v.map((x,i)=>X(i)+','+Y(x)).join(' ')}" fill="none" stroke="var(--slate)" stroke-width="3"/>`;
 v.forEach((x,i)=>{s+=`<circle cx="${X(i)}" cy="${Y(x)}" r="5" fill="var(--slate)"/><text x="${X(i)}" y="${Y(x)-10}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${ratio(x)}</text><text x="${X(i)}" y="${h-8}" text-anchor="middle">${esc(d.y[i])}</text>`});
 svg.innerHTML=s;
}
function company(){
 const d=D.find(x=>x.t===cur)||D[0],r=m(d);
 $('c-name').textContent=nm(d);
 $('c-meta').textContent=`${d.t} · ${d.x} · ${d.sec[L]} · ${t('period')}: ${last(d.y)}`;
 $('c-warn').innerHTML=d.flags&&d.flags.length?`<p class="warn">${t('flag')} ${esc(d.flags.join('; '))}</p>`:'';
 const on=wl.includes(d.t);$('star').setAttribute('aria-pressed',on);$('star').textContent=on?t('added'):t('add');
 const k=[[t('rev'),money(last(d.rev),d.cur),r.gr],[t('ni'),money(last(d.ni),d.cur),r.niGr],[t('nm'),ratio(r.nm),null],[d.opL==='ebitda'?t('ebm'):t('opm'),ratio(r.opm),null]];
 $('kpis').innerHTML=k.map(([a,b,c])=>`<div class="kpi"><span>${a}</span><b>${b}</b>${c==null?'':`<i class="${c>=0?'up':'dn'}">${pct(c)} ${t('vs')}</i>`}</div>`).join('');
 $('extra').innerHTML=[[d.opL==='ebitda'?t('ebitda'):t('op'),d.op],[t('ocf'),d.ocf],[t('fcf'),d.fcf]].map(([a,v])=>`<div><span>${a}</span><b>${money(v,d.cur)}</b></div>`).join('');
 const seg=d.seg&&(!d.segY||d.segY===last(d.y))?d.seg:null;
 $('segBox').hidden=!seg;
 if(seg){const tot=seg.reduce((a,b)=>a+b[1],0);$('seg').innerHTML=seg.map(([k,v])=>`<div class="sg"><div class="lb"><span>${esc(k[L])}</span><b>${money(v,d.cur)} · ${num(v/tot*100,0)}%</b></div><div class="tr"><div class="fi" style="width:${v/tot*100}%"></div></div></div>`).join('')}
 const fresh=d.s&&d.sy===last(d.y);
 $('c-sum').innerHTML=fresh?d.s[L].map(p=>`<p>${esc(p)}</p>`).join('')+(d.w?`<p style="font-weight:600;margin-top:14px">${t('watch')}</p><ul>${d.w[L].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''):`<p>${t('stale')}</p>`;
 cols(d);line(d);
}
function compare(){
 $('picks').innerHTML=D.map(d=>`<label><input type="checkbox" id="pk-${esc(d.t)}" value="${esc(d.t)}"${sel.includes(d.t)?' checked':''}>${esc(d.t)}</label>`).join('');
 const ds=D.filter(d=>sel.includes(d.t));
 if(!ds.length){$('cmp').innerHTML=`<p class="empty">${t('pick')}</p>`;return}
 const ms=[['nm',t('nm')],['opm',t('opmc')],['gr',t('gr')],['niGr',t('niGr')]];
 $('cmp').innerHTML=ms.map(([k,lab])=>{
  const vals=ds.map(d=>[d,m(d)[k]]).filter(v=>v[1]!=null).sort((a,b)=>b[1]-a[1]);
  if(!vals.length)return '';
  const mx=Math.max(...vals.map(v=>Math.abs(v[1])))||1;
  return `<div class="metric"><h3>${lab}</h3>${vals.map(([d,v])=>`<div class="cr"><span>${esc(d.t)}</span><div class="tr"><div class="fi${v<0?' neg':d.c==='TR'?' tr2':''}" style="width:${Math.abs(v)/mx*100}%"></div></div><b>${k==='gr'||k==='niGr'?pct(v):ratio(v)}</b></div>`).join('')}</div>`;
 }).join('');
}
function spark(d){
 const w=180,h=40,mx=Math.max(...d.rev),mn=Math.min(...d.rev)*.9,n=d.rev.length;
 const pts=d.rev.map((v,i)=>`${n===1?w/2:i*(w-8)/(n-1)+4},${h-4-(v-mn)/(mx-mn||1)*(h-8)}`).join(' ');
 return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col(d)}" stroke-width="2.5"/></svg>`;
}
function watch(){
 const ds=D.filter(d=>wl.includes(d.t));
 $('wl').innerHTML=ds.length?`<div class="wl">${ds.map(d=>{const r=m(d);return `<a href="#${d.t.toLowerCase()}"><b>${esc(nm(d))}</b><span>${esc(d.t)} · ${t('gr')} ${pct(r.gr)} · ${t('nm')} ${ratio(r.nm)}</span>${spark(d)}</a>`}).join('')}</div>`:`<p class="empty">${t('wlEmpty')}</p>`;
}
function render(){
 const v=view();
 if(v==='co')cur=location.hash.slice(1).toUpperCase();
 if(!cur&&D.length)cur=D[0].t;
 for(const [id,s] of [['ov','v-ov'],['co','v-co'],['cmp','v-cmp'],['wl','v-wl']]){$(s).hidden=v!==id;const n=$('nv-'+id);if(v===id)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')}
 $('nv-co').href='#'+cur.toLowerCase();
 applyLang();list();
 if(v==='ov')overview();else if(v==='co')company();else if(v==='cmp')compare();else watch();
}
function redraw(){const v=view();if(v==='ov')scatter();else if(v==='co'){const d=D.find(x=>x.t===cur);if(d){cols(d);line(d)}}}

$('q').addEventListener('input',list);
for(const f of ['all','US','TR'])$('f-'+f).addEventListener('click',()=>{F=f;for(const x of ['all','US','TR'])$('f-'+x).setAttribute('aria-pressed',x===F);list()});
$('l-tr').addEventListener('click',()=>{L='tr';save();render()});
$('l-en').addEventListener('click',()=>{L='en';save();render()});
$('star').addEventListener('click',()=>{wl=wl.includes(cur)?wl.filter(x=>x!==cur):[...wl,cur];save();company()});
$('picks').addEventListener('change',e=>{const v=e.target.value;sel=e.target.checked?[...sel,v]:sel.filter(x=>x!==v);save();compare()});
$('tbl').addEventListener('click',e=>{const r=e.target.closest('tr[data-t]');if(r)location.hash=r.dataset.t.toLowerCase()});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
let rt;const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(redraw,80)});ro.observe(document.querySelector('main'));
addEventListener('claude:export',e=>e.detail.setRows('#list',D.map(d=>{const r=m(d);return {Ticker:d.t,Company:nm(d),Period:last(d.y),Currency:d.cur,Revenue:last(d.rev),'Net income':last(d.ni),'Net margin %':r.nm.toFixed(1),'Revenue growth %':r.gr==null?'':r.gr.toFixed(1)}})));

fetch('data/companies.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>{
 D=(j.companies||[]).filter(d=>Array.isArray(d.y)&&d.y.length&&d.rev&&d.ni);UPD=j.updated||'';render();
}).catch(()=>{$('ovSub').textContent=T[L].loadErr});
}
