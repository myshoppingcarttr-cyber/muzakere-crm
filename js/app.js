(function(){
const U=UZ,DB=()=>U.DB(),$=s=>document.querySelector(s);
const ic=(n,c)=>`<i data-lucide="${n}"${c?` class="${c}"`:''}></i>`;
const fmtTL=n=>(Math.round(n)).toLocaleString('tr-TR')+' TL';
const fmtN=n=>Math.round(n).toLocaleString('tr-TR');
const D=d=>new Date(d);
const fmtD=t=>t?D(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'}):'—';
const fmtDT=t=>D(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})+' '+D(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
const rel=t=>{const m=Math.round((U.NOW-t)/U.MIN);if(m<1)return 'şimdi';if(m<60)return m+' dk önce';if(m<1440)return Math.round(m/60)+' sa önce';const g=Math.round(m/1440);return g+' gün önce'};
const gunFark=t=>Math.floor((U.NOW-t)/U.DAY);
const stg=k=>U.STAGES.find(s=>s.k===k);
const staff=id=>DB().staff.find(s=>s.id===id)||{ad:'—'};
const init=n=>n.replace(/\(.*\)/,'').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();
const chB=k=>{const c=U.CHANNELS[k];return `<span class="ch ${k}" title="${c.ad}">${ic(c.ic)}</span>`};
const stB=k=>{const s=stg(k);return `<span class="badge ${s.renk}">${s.ad}</span>`};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const cl=id=>DB().clients.find(c=>c.id===id);
function toast(m){const t=document.createElement('div');t.className='toast';t.innerHTML=ic('check-circle-2')+esc(m);document.body.appendChild(t);lucide.createIcons();setTimeout(()=>t.remove(),2600)}
function modal(title,body,foot){const m=document.createElement('div');m.className='modal-bg';m.innerHTML=`<div class="modal"><div class="hd"><h3 class="sp">${title}</h3><button class="btn ghost sm" data-a="mclose">${ic('x')}</button></div><div class="bd">${body}</div>${foot?`<div class="ft">${foot}</div>`:''}</div>`;document.body.appendChild(m);lucide.createIcons();return m}
let charts=[];const killCharts=()=>{charts.forEach(c=>c.destroy());charts=[]};
Chart.defaults.font.family='"Segoe UI",system-ui,sans-serif';Chart.defaults.color='#6b7a90';
const NAVY='#16365f',GREEN='#17806a',GOLD='#c39a3e',BLUE='#2f6fd0',RED='#c8453b';

/* segment tanımları */
function segMatch(id,c){const g=gunFark(c.sonTemas);
 if(id==='sg1')return c.stage==='teklif'&&g>=7;if(id==='sg2')return(c.stage==='yeni'||c.stage==='form')&&g>=3;if(id==='sg3')return c.stage==='odeme_bekliyor';
 if(id==='sg4')return c.stage==='rapor'&&g>=14;if(id==='sg5')return c.stage!=='sonuc'&&c.stage!=='kayip'&&g>=30;return false}
const soguyan=()=>DB().clients.filter(c=>['yeni','form','teklif','odeme_bekliyor'].includes(c.stage)&&gunFark(c.sonTemas)>=7).sort((a,b)=>a.sonTemas-b.sonTemas);

/* ---------- ROUTER ---------- */
const NAV=[['pano','Pano','layout-dashboard'],['gelen','Gelen kutusu','inbox'],['danisanlar','Danışanlar','users'],['belge','Belge analizi (YZ)','scan-search'],['odemeler','Ödemeler','wallet'],['raporlar','Raporlar','bar-chart-3'],['kampanya','Takip kampanyaları','megaphone'],['ayarlar','Ayarlar','settings']];
const TITLES={pano:['Genel bakış','Bugünün özeti ve dikkat gerektirenler'],gelen:['Gelen kutusu','Tüm kanallar tek listede'],danisanlar:['Danışanlar','Kişi kartları ve süreç aşamaları'],belge:['Belge analizi (YZ)','Protokol ve ibranameden akıllı çıkarım'],odemeler:['Ödemeler','Tahsilat ve aylık gelir raporu'],raporlar:['Raporlar','Başvuru, dönüşüm ve ekip performansı'],kampanya:['Takip kampanyaları','Danışan adaylarına periyodik mesajlar'],ayarlar:['Ayarlar','Form, fiyat, şablon ve yetkiler'],danisan:['Danışan kartı',''],rapor:['Mevcut Durum Raporu','Yazdırılabilir rapor taslağı']};
function shell(){
 const unread=DB().mesajlar.filter(t=>t.okunmadi).length;
 document.body.innerHTML=`<div class="app"><aside class="side" id="side"><div class="logo"><div class="mk">U</div><div><b>Uzlaşı</b><small>Borç müzakere yönetimi</small></div></div>
 <nav class="nav"><div class="nav-g">Menü</div>${NAV.map(n=>`<a href="#/${n[0]}" data-n="${n[0]}">${ic(n[2])}<span>${n[1]}</span>${n[0]==='gelen'&&unread?`<span class="cnt">${unread}</span>`:''}</a>`).join('')}
 <div class="nav-g">Danışan tarafı</div><a href="danisan.html" target="_blank">${ic('smartphone')}<span>Başvuru sihirbazı</span></a></nav>
 <div class="side-foot"><div class="av">SA</div><div><b style="color:#fff">Av. Selin Aksoy</b><div style="color:#8ea3c4;font-size:11.5px">Yönetici</div></div></div></aside>
 <div class="main"><header class="top"><button class="menu-btn" data-a="menu">${ic('menu')}</button><div><h1 id="ttl"></h1><div class="sub" id="sub"></div></div><div class="sp"></div>
 <div class="search">${ic('search')}<input id="gs" placeholder="Danışan ara…"></div><button class="btn" data-a="bell">${ic('bell')}</button></header><div class="page" id="view"></div></div></div><div class="cursor-fx" id="cfx"></div><div class="label-tag" id="ltag"></div>`;
}
function route(){
 killCharts();
 const h=(location.hash||'#/pano').replace('#/','').split('/');const r=h[0]||'pano';const v=$('#view');
 document.querySelectorAll('.nav a[data-n]').forEach(a=>a.classList.toggle('on',a.dataset.n===(r==='danisan'||r==='rapor'?'danisanlar':r)));
 const [t,s]=TITLES[r]||TITLES.pano;$('#ttl').textContent=t;$('#sub').textContent=s;
 $('#side').classList.remove('open');
 const V={pano:vPano,gelen:vGelen,danisanlar:vDanisanlar,danisan:vKart,rapor:vRapor,belge:vBelge,odemeler:vOdemeler,raporlar:vRaporlar,kampanya:vKampanya,ayarlar:vAyarlar}[r]||vPano;
 v.innerHTML=V(h[1]);lucide.createIcons();if(window.AFTER){window.AFTER();window.AFTER=null}window.scrollTo(0,0);
}

/* ---------- PANO ---------- */
function aralikClients(g){return DB().clients.filter(c=>gunFark(c.createdAt)<=g)}
function huni(list){const n=(f)=>list.filter(f).length;return[['Başvuru',list.length],['Form tamamlandı',n(c=>c.ulasilan>=1)],['Teklif gönderildi',n(c=>c.ulasilan>=2)],['Ödeme yapıldı',n(c=>c.ulasilan>=4)]]}
function vPano(){
 const cs=DB().clients,l30=aralikClients(30);const odendi=cs.flatMap(c=>c.odemeler.filter(p=>p.durum==='alindi'&&gunFark(p.tarih)<=30));
 const gelir=odendi.reduce((s,p)=>s+p.tutar,0);const bekle=cs.flatMap(c=>c.odemeler.filter(p=>p.durum==='bekliyor')).reduce((s,p)=>s+p.tutar,0);
 const hn=huni(l30);const sg=soguyan();const unread=DB().mesajlar.filter(t=>t.okunmadi);
 window.AFTER=()=>{charts.push(new Chart($('#cWeek'),{type:'bar',data:{labels:weekLabels(),datasets:[{label:'Yeni başvuru',data:weekCounts(),backgroundColor:GREEN,borderRadius:6}]},options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'#eef1f6'}},x:{grid:{display:false}}},maintainAspectRatio:false}}))};
 return `<div class="grid g4 mb">
 ${kpi('Son 30 gün başvuru',l30.length,'+12% geçen aya göre','up','users','')}${kpi('Cevap bekleyen mesaj',unread.length,'Ortalama yanıt 6 dk','','message-circle','b')}
 ${kpi('Son 30 gün tahsilat',fmtTL(gelir),'Bekleyen: '+fmtTL(bekle),'up','wallet','y')}${kpi('Soğuyan aday',sg.length,'7+ gündür temas yok','dn','alert-triangle','r')}</div>
 <div class="grid g-main mb"><div class="card"><div class="hd"><h3>Haftalık yeni başvuru</h3><span class="sp"></span><span class="badge">Son 8 hafta</span></div><div class="bd" style="height:260px"><canvas id="cWeek"></canvas></div></div>
 <div class="card"><div class="hd"><h3>Dönüşüm hunisi (30 gün)</h3></div><div class="bd funnel">${hn.map((x,i)=>`<div class="fr"><span class="sm">${x[0]}</span><div class="fb" style="width:${Math.max(30,x[1]/hn[0][1]*100)}%">${x[1]}</div><span class="muted sm">${i?'%'+Math.round(x[1]/hn[i-1][1]*100):''}</span></div>`).join('')}</div></div></div>
 <div class="grid g2"><div class="card"><div class="hd"><h3>Cevap bekleyen konuşmalar</h3><span class="sp"></span><a class="btn sm" href="#/gelen">Tümü</a></div>${unread.slice(0,5).map(t=>`<div class="th" onclick="location.hash='#/gelen/${t.id}'">${chB(t.kanal)}<div class="tx"><div class="nm"><b>${esc(t.ad)}</b><time>${rel(t.msgs[t.msgs.length-1].ts)}</time></div><p>${esc(t.msgs[t.msgs.length-1].t)}</p></div></div>`).join('')}</div>
 <div class="card"><div class="hd"><h3>Soğuyan adaylar</h3><span class="sp"></span><a class="btn sm" href="#/kampanya">Takip başlat</a></div>${sg.slice(0,5).map(c=>`<div class="th" onclick="location.hash='#/danisan/${c.id}'"><div class="av" style="background:var(--navy3);color:#fff;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:12px">${init(c.ad)}</div><div class="tx"><div class="nm"><b>${esc(c.ad)}</b>${stB(c.stage)}</div><p>Son temas ${gunFark(c.sonTemas)} gün önce · ${fmtTL(c.borcTutar)}</p></div></div>`).join('')}</div></div>`}
const kpi=(l,v,d,dc,i,ci)=>`<div class="card kpi"><div class="ic ${ci}">${ic(i)}</div><div class="l">${l}</div><div class="v">${v}</div><div class="d ${dc}">${d}</div></div>`;
function weekCounts(){const a=Array(8).fill(0);DB().clients.forEach(c=>{const w=Math.floor(gunFark(c.createdAt)/7);if(w<8)a[7-w]++});return a}
function weekLabels(){return Array.from({length:8},(_,i)=>{const d=new Date(U.NOW-(7-i)*7*U.DAY);return d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'})})}

/* ---------- GELEN KUTUSU ---------- */
let inbF='tum',inbSel=null;
function aiOner(t){const son=[...t.msgs].reverse().find(m=>m.y==='in');const x=(son?son.t:'').toLowerCase();const S=DB().sablonlar;
 if(/ücret|fiyat|kaç para|rapor.*mu/.test(x))return{niyet:'Fiyat sorusu',guven:94,sablon:'m3',not:'Teklif şablonu uygun; önce formu doldurmasını sağlayın.'};
 if(/belge|ibraname|protokol/.test(x))return{niyet:'Belge sorusu',guven:90,sablon:'m4',not:'Belge listesini gönderin; belge analizi hizmetini önerin.'};
 if(/form|evet|isterim/.test(x))return{niyet:'Başvuru isteği',guven:96,sablon:'m2',not:'Form bağlantısını tek tıkla gönderebilirsiniz.'};
 if(/zamanaşımı|itiraz|haciz/.test(x))return{niyet:'Hukuki soru',guven:81,sablon:'m9',not:'Genel bilgi vermeyin; avukat görüşmesi önerin.'};
 if(/fiyat.*düşün|akşam|dönerim/.test(x))return{niyet:'Kararsız',guven:77,sablon:'m6',not:'Baskı yapmadan 2 gün sonra takip planlayın.'};
 if(/faiz|hesapla/.test(x))return{niyet:'Hesaplama isteği',guven:88,sablon:'m2',not:'Formdaki bilgilerle rapor otomatik hesaplanır.'};
 return{niyet:'Genel',guven:70,sablon:'m1',not:'Karşılama mesajı ile yönlendirin.'}}
function doldur(txt,c,ad){const f=DB().fiyat;return txt.replace(/{ad}/g,(ad||'').split(' ')[0]).replace(/{form_baglantisi}/g,'[form bağlantısı]').replace(/{fiyat_rapor}/g,fmtN(f.rapor)).replace(/{fiyat_belge}/g,fmtN(f.rapor_belge)).replace(/{fiyat_avukat}/g,fmtN(f.avukat))}
function vGelen(id){
 const M=DB().mesajlar;if(id)inbSel=id;if(!inbSel||!M.find(t=>t.id===inbSel))inbSel=M[0].id;
 const list=M.filter(t=>inbF==='tum'||t.kanal===inbF).sort((a,b)=>b.msgs[b.msgs.length-1].ts-a.msgs[a.msgs.length-1].ts);
 const t=M.find(x=>x.id===inbSel);t.okunmadi=false;U.save();const ai=aiOner(t);const tpl=DB().sablonlar.find(s=>s.id===ai.sablon);
 const c=t.clientId?cl(t.clientId):null;
 window.AFTER=()=>{const m=$('.msgs');if(m)m.scrollTop=m.scrollHeight};
 return `<div class="row-f mb wrap"><div class="chips">${['tum',...Object.keys(U.CHANNELS)].map(k=>`<button class="chip ${inbF===k?'on':''}" data-a="inbf" data-v="${k}">${k==='tum'?'Tümü':U.CHANNELS[k].ad}</button>`).join('')}</div><span class="sp"></span>
 <button class="btn" data-a="oto">${ic('bot')} Otomatik yanıt kuralları <span class="badge g">${DB().oto.filter(o=>o.aktif).length} aktif</span></button></div>
 <div class="card inbox"><div class="list">${list.map(x=>{const l=x.msgs[x.msgs.length-1];return `<div class="th ${x.id===inbSel?'on':''}" data-a="thread" data-v="${x.id}">${chB(x.kanal)}<div class="tx"><div class="nm"><b>${esc(x.ad)}</b>${x.okunmadi?'<span class="unread"></span>':''}<time>${rel(l.ts)}</time></div><p>${l.y==='out'?'Siz: ':l.y==='bot'?'YZ: ':''}${esc(l.t.split('\n')[0])}</p><span class="badge" style="margin-top:4px">${esc(x.etiket)}</span></div></div>`}).join('')}</div>
 <div class="conv"><div class="row-f" style="padding:12px 16px;border-bottom:1px solid var(--line)">${chB(t.kanal)}<div><b>${esc(t.ad)}</b><div class="muted sm">${U.CHANNELS[t.kanal].ad} · atanan: ${staff(t.atanan).ad}</div></div><span class="sp"></span>${c?`<a class="btn sm" href="#/danisan/${c.id}">${ic('user')} Kartı aç</a>`:`<button class="btn sm" data-a="kartyap" data-v="${t.id}">${ic('user-plus')} Danışan kartı oluştur</button>`}</div>
 <div class="msgs">${t.msgs.map(m=>`<div class="bub ${m.y}">${m.y==='bot'?'<b class="sm">YZ asistan</b><br>':''}${esc(m.t)}<small>${fmtDT(m.ts)}</small></div>`).join('')}</div>
 <div class="compose"><div class="row-f wrap mb"><button class="btn sm" data-a="send" data-v="m2">${ic('link')} Form bağlantısı gönder</button><button class="btn sm gold" data-a="send" data-v="m3">${ic('banknote')} Ücret teklifi gönder</button><button class="btn sm" data-a="send" data-v="m4">${ic('paperclip')} Belge talebi</button></div>
 <div class="row-f"><input class="in" id="cmp" placeholder="Mesaj yazın veya sağdan şablon seçin…"><button class="btn pri" data-a="sendtxt">${ic('send')} Gönder</button></div></div></div>
 <div class="rp"><div class="ai-box"><h4>${ic('sparkles')} YZ asistan önerisi</h4><div class="sm"><b>Niyet:</b> ${ai.niyet} <span class="badge g">%${ai.guven}</span></div><div class="sm muted" style="margin:6px 0">${ai.not}</div><div class="tpl" style="background:#fff" data-a="fill" data-v="${tpl.id}"><b>${tpl.ad}</b>${esc(doldur(tpl.metin,c,t.ad)).slice(0,120)}…</div><button class="btn sm pri" data-a="send" data-v="${tpl.id}">${ic('check')} Öneriyi gönder</button></div>
 <h4 class="mb sm muted" style="text-transform:uppercase;letter-spacing:.08em">Hazır kalıp cümleler</h4>${DB().sablonlar.map(s=>`<div class="tpl" data-a="fill" data-v="${s.id}"><b>${s.ad}</b>${esc(doldur(s.metin,null,"Ayşe")).slice(0,70)}…</div>`).join('')}</div></div>`}

/* ---------- DANIŞANLAR ---------- */
let dView='liste',dStage='tum',dQ='';
function vDanisanlar(){
 let L=DB().clients.filter(c=>(dStage==='tum'||c.stage===dStage)&&(!dQ||(c.ad+c.sehir+c.alacakli).toLowerCase().includes(dQ.toLowerCase()))).sort((a,b)=>b.sonTemas-a.sonTemas);
 const cnt=k=>DB().clients.filter(c=>c.stage===k).length;
 const body=dView==='liste'?`<div class="card tbl-wrap"><table><thead><tr><th>Danışan</th><th>Kanal</th><th>Aşama</th><th>Borç</th><th>Hizmet</th><th>Ödeme</th><th>Son temas</th><th>Atanan</th></tr></thead><tbody>${L.slice(0,40).map(c=>{const o=c.odemeler[0];return `<tr class="row" onclick="location.hash='#/danisan/${c.id}'"><td><div class="who"><div class="av">${init(c.ad)}</div><div><b>${esc(c.ad)}</b><small>${c.sehir}</small></div></div></td><td>${chB(c.kanal)}</td><td>${stB(c.stage)}</td><td>${fmtTL(c.borcTutar)}<br><small class="muted">${c.borcTur}</small></td><td>${c.hizmet?U.SERVICES[c.hizmet].kisa:'<span class="muted">—</span>'}</td><td>${odB(c)}</td><td>${rel(c.sonTemas)}</td><td>${staff(c.atanan).ad}</td></tr>`}).join('')}</tbody></table></div>`
 :`<div class="kanban">${U.STAGES.filter(s=>s.k!=='kayip').map(s=>`<div class="col"><h4>${s.ad}<span>${cnt(s.k)}</span></h4>${L.filter(c=>c.stage===s.k).slice(0,6).map(c=>`<div class="kc" onclick="location.hash='#/danisan/${c.id}'"><b>${esc(c.ad)}</b>${fmtTL(c.borcTutar)} · ${c.borcTur}<div class="row-f mt" style="margin-top:7px">${chB(c.kanal)}<span class="muted">${rel(c.sonTemas)}</span></div></div>`).join('')}</div>`).join('')}</div>`;
 return `<div class="toolbar"><div class="chips"><button class="chip ${dStage==='tum'?'on':''}" data-a="dstage" data-v="tum">Tümü ${DB().clients.length}</button>${U.STAGES.map(s=>`<button class="chip ${dStage===s.k?'on':''}" data-a="dstage" data-v="${s.k}">${s.ad} ${cnt(s.k)}</button>`).join('')}</div><span class="sp"></span>
 <input class="in" style="width:200px" placeholder="Ad, şehir, alacaklı…" value="${esc(dQ)}" data-a="dq"><button class="btn ${dView==='liste'?'navy':''}" data-a="dview" data-v="liste">${ic('list')}</button><button class="btn ${dView==='pano'?'navy':''}" data-a="dview" data-v="pano">${ic('layout-grid')}</button>
 <button class="btn pri" data-a="yeniDan">${ic('plus')} Yeni danışan</button></div>${body}`}
function odB(c){if(!c.odemeler.length)return '<span class="muted">—</span>';const al=c.odemeler.filter(p=>p.durum==='alindi'),bk=c.odemeler.filter(p=>p.durum==='bekliyor');
 if(al.length&&bk.length)return '<span class="badge a">Kısmi</span>';if(al.length)return '<span class="badge g">Alındı</span>';return '<span class="badge a">Bekliyor</span>'}

/* ---------- DANIŞAN KARTI ---------- */
let kTab='ozet';
function vKart(id){
 const c=cl(id);if(!c)return '<div class="empty">Danışan bulunamadı.</div>';
 const sn=c.stageNo,flow=U.STAGES.slice(0,8);
 const cev=c.cevap&&c.cevap.q3?DB().sorular.map(q=>{let a=c.cevap[q.id];if(Array.isArray(a))a=a.join(', ');if(q.tip==='kaydirici')a=fmtN(a)+' '+q.birim;if(a===''||a==null)a='—';return `<div class="qa"><div class="q">${q.stage}.${q.id.slice(1)} · ${esc(q.soru)}</div><div class="a">${esc(a)}</div></div>`}).join(''):'<div class="empty">Danışan formu henüz doldurmadı.</div>';
 const tabs=[['ozet','Özet'],['form','Form cevapları'],['odeme','Ödeme'],['rapor','Rapor'],['belge','Belgeler'],['zaman','İletişim geçmişi'],['avukat','Avukat takibi']];
 let tb='';
 if(kTab==='ozet')tb=`<div class="grid g2"><div><h4 class="mb">Borç özeti</h4><dl class="kv"><dt>Borç türü</dt><dd>${c.borcTur}</dd><dt>Toplam borç</dt><dd>${fmtTL(c.borcTutar)}</dd><dt>Alacaklı</dt><dd>${c.alacakli}</dd><dt>İcra durumu</dt><dd>${esc((c.cevap||{}).q6||'—')}</dd><dt>Aylık kapasite</dt><dd>${c.cevap&&c.cevap.q10?fmtTL(c.cevap.q10):'—'}</dd><dt>Hedef</dt><dd>${esc((c.cevap||{}).q16||'—')}</dd></dl></div>
 <div><h4 class="mb">Danışan</h4><dl class="kv"><dt>Kimlik no</dt><dd>${c.tc} (maskeli)</dd><dt>Şehir</dt><dd>${c.sehir}</dd><dt>Gelen kanal</dt><dd>${chB(c.kanal)} ${U.CHANNELS[c.kanal].ad}</dd><dt>Başvuru</dt><dd>${fmtD(c.createdAt)}</dd><dt>Son görüşme</dt><dd>${fmtD(c.sonTemas)} (${rel(c.sonTemas)})</dd><dt>Atanan</dt><dd>${staff(c.atanan).ad}</dd><dt>Seçilen hizmet</dt><dd>${c.hizmet?U.SERVICES[c.hizmet].ad:'Henüz seçmedi'}</dd></dl></div></div>
 <h4 class="mt mb">Notlar</h4>${c.notlar.map(n=>`<div class="callout mb"><b>${staff(n.yazan).ad}</b> · ${fmtD(n.ts)}<br>${esc(n.metin)}</div>`).join('')||'<div class="muted sm">Not yok.</div>'}<div class="row-f mt"><input class="in" id="nt" placeholder="Not ekle…"><button class="btn" data-a="notEkle" data-v="${c.id}">Ekle</button></div>
 ${c.hatirlatici?`<div class="callout mt">${ic('bell')} <b>Hatırlatıcı:</b> ${fmtDT(c.hatirlatici.ts)} — ${c.hatirlatici.metin}</div>`:''}`;
 if(kTab==='form')tb=cev;
 if(kTab==='odeme')tb=c.odemeler.length?`<table><thead><tr><th>Tutar</th><th>Durum</th><th>Tarih</th><th>Yöntem</th><th>Makbuz</th><th></th></tr></thead><tbody>${c.odemeler.map(p=>`<tr><td><b>${fmtTL(p.tutar)}</b></td><td>${p.durum==='alindi'?'<span class="badge g">Alındı</span>':'<span class="badge a">Bekliyor</span>'}</td><td>${p.tarih?fmtD(p.tarih):'Vade '+fmtD(p.vade||U.NOW+3*U.DAY)}</td><td>${p.yontem}</td><td>${p.makbuz||'—'}</td><td>${p.durum==='bekliyor'?`<button class="btn sm pri" data-a="tahsil" data-v="${c.id}|${p.id}">Ödeme alındı olarak işaretle</button>`:`<button class="btn sm">${ic('file-text')} Makbuz</button>`}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Henüz ödeme kaydı yok. Teklif kabul edilince otomatik oluşur.</div>';
 if(kTab==='rapor')tb=c.cevap&&c.cevap.q3?`<div class="row-f mb"><span class="badge ${sn>=5?'g':'a'}">${sn>=5?'Avukat onaylı':'Taslak — onay bekliyor'}</span><span class="sp"></span><a class="btn pri" href="#/rapor/${c.id}">${ic('file-text')} Raporu aç / yazdır</a></div><div class="callout">Rapor, form cevaplarından otomatik hesaplandı. Borç ${fmtTL(c.borcTutar)}; aylık kapasite ${fmtTL(c.cevap.q10)}; önerilen senaryo raporda belirtilmiştir.</div>`:'<div class="empty">Rapor için form cevapları gerekli.</div>';
 if(kTab==='belge')tb=(c.belgeler.length?c.belgeler.map(b=>`<div class="sim">${ic('file-text')}<div class="sp"><b>${b.ad}</b><div class="muted sm">${b.tur} · ${b.boyut} · ${fmtD(b.ts)}</div></div><a class="btn sm" href="#/belge">${ic('scan-search')} YZ analizi</a></div>`).join(''):'<div class="empty">Belge yüklenmedi.</div>')+`<div class="drop mt">${ic('upload')} Belge yükle (demo)</div>`;
 if(kTab==='zaman')tb=`<div class="tl">${[...c.zaman].reverse().map(z=>`<div class="e ${z.tip==='odeme'?'k':z.tip==='rapor'||z.tip==='avukat'?'p':''}"><time>${fmtDT(z.ts)}</time><div>${esc(z.metin)}</div></div>`).join('')}</div>`;
 if(kTab==='avukat')tb=c.gorevler.length?c.gorevler.map(g=>`<div class="sim"><span class="badge ${g.durum==='bitti'?'g':'a'}">${g.durum==='bitti'?'Bitti':'Açık'}</span><div class="sp"><b>${g.baslik}</b><div class="muted sm">Son tarih ${fmtD(g.son)} · ${staff(g.atanan).ad}</div></div></div>`).join(''):`<div class="empty">Fiziki avukat takibi seçilmedi.${c.hizmet!=='avukat'?'<br><button class="btn mt" data-a="avukatBaslat" data-v="'+c.id+'">Avukat takibi başlat</button>':''}</div>`;
 return `<div class="row-f mb"><a class="btn sm" href="#/danisanlar">${ic('arrow-left')} Listeye dön</a></div><div class="card"><div class="prof"><div class="av">${init(c.ad)}</div><div class="sp"><h2>${esc(c.ad)}</h2><div class="meta">${c.sehir} · ${c.borcTur} · ${fmtTL(c.borcTutar)} · ${U.CHANNELS[c.kanal].ad}</div></div>${stB(c.stage)}${odB(c)}</div>
 <div class="stepper">${flow.map((s,i)=>`<div class="s ${c.stage==='kayip'?'':i<sn?'done':i===sn?'cur':''}"><i>${i<sn?'✓':i+1}</i>${s.ad}</div>`).join('')}</div>
 <div class="row-f wrap" style="padding:12px 18px;border-bottom:1px solid var(--line)"><span class="muted sm">Aşamayı değiştir:</span><select class="in" style="width:200px" data-a="stageSet" data-v="${c.id}">${U.STAGES.map(s=>`<option value="${s.k}" ${s.k===c.stage?'selected':''}>${s.ad}</option>`).join('')}</select><span class="sp"></span><a class="btn sm" href="#/gelen">${ic('message-circle')} Mesaj yaz</a></div>
 <div class="tabs">${tabs.map(t=>`<button class="${kTab===t[0]?'on':''}" data-a="ktab" data-v="${t[0]}|${c.id}">${t[1]}</button>`).join('')}</div><div class="bd">${tb}</div></div>`}

/* ---------- RAPOR ---------- */
function hesapla(c){
 const a=c.cevap,B=a.q3,K=a.q10;const ar=U.arsiv.filter(x=>x.borcTur===c.borcTur);const ort=Math.round(ar.reduce((s,x)=>s+x.indirim,0)/(ar.length||1));
 const sen=[{ad:'Peşin kapama',vade:1,ind:Math.min(70,ort+8)},{ad:'12 ay taksit',vade:12,ind:Math.max(5,ort-2)},{ad:'24 ay taksit',vade:24,ind:Math.max(5,ort-9)},{ad:'36 ay taksit',vade:36,ind:Math.max(5,ort-16)}].map(s=>{s.od=B*(1-s.ind/100);s.tak=s.od/s.vade;s.uygun=s.vade===1?(a.q11&&a.q11!=='Yok'):s.tak<=K;return s});
 let rec=sen.filter(s=>s.vade>1&&s.uygun).sort((x,y)=>x.vade-y.vade)[0];if(a.q16==='İndirimli peşin kapama'&&sen[0].uygun)rec=sen[0];if(!rec)rec=sen[3];
 return{sen,rec,ort,n:ar.length,B,K}}
function vRapor(id){
 const c=cl(id);if(!c||!c.cevap||!c.cevap.q3)return '<div class="empty">Rapor için form gerekli.</div>';const a=c.cevap,h=hesapla(c);const onay=c.stageNo>=5;
 const hrz=gunFark(new Date(a.q4+'-06-01').getTime());
 return `<div class="row-f mb wrap"><a class="btn sm" href="#/danisan/${c.id}">${ic('arrow-left')} Karta dön</a><span class="sp"></span><button class="btn" data-a="onay" data-v="${c.id}" ${onay?'disabled':''}>${ic('shield-check')} ${onay?'Avukat onayı verildi':'Avukat onayına gönder'}</button><button class="btn pri" onclick="window.print()">${ic('printer')} Yazdır / PDF</button></div>
 <div class="paper"><div class="hdr"><div><h1>Mevcut Durum Raporu</h1><div class="muted sm" style="font-family:var(--font)">Borç müzakere ön değerlendirmesi</div></div><div style="text-align:right;font-family:var(--font);font-size:12.5px">Rapor no: MD-${2600+parseInt(c.id.slice(1))}<br>${fmtD(U.NOW)}<br><span class="stamp" style="margin-top:6px">${onay?'AVUKAT ONAYLI':'TASLAK'}</span></div></div>
 <h2>1. Danışan ve borç özeti</h2><table><tr><th>Danışan</th><td>${esc(c.ad)} (${c.sehir})</td><th>Kimlik</th><td>${c.tc}</td></tr><tr><th>Borç türü</th><td>${(a.q1||[]).join(', ')}</td><th>Alacaklı</th><td>${c.alacakli}</td></tr><tr><th>Toplam borç</th><td><b>${fmtTL(h.B)}</b></td><th>Dosya sayısı</th><td>${a.q7}</td></tr><tr><th>İlk borç yılı</th><td>${a.q4} (${2026-a.q4} yıllık)</td><th>İcra durumu</th><td>${a.q6}</td></tr><tr><th>Aylık gelir</th><td>${a.q8}</td><th>Aylık ödeme gücü</th><td><b>${fmtTL(h.K)}</b></td></tr></table>
 <h2>2. Durum değerlendirmesi</h2><p>Danışanın beyanına göre borç ${2026-a.q4} yıl önce doğmuş olup şu an <b>${a.q2.toLowerCase()}</b> tarafından takip edilmektedir. Hedef: <b>${a.q16}</b>. Bakmakla yükümlü kişi sayısı ${a.q14}; mal varlığı: ${(a.q15||[]).join(', ')}. Elde bulunan belgeler: ${(a.q13||[]).join(', ')}.</p><div class="callout">Zamanaşımı ve faiz kalemleri için belgelerin (ödeme emri, borç dökümü) incelenmesi gerekir. ${(a.q13||[]).includes('Borç dökümü')?'Borç dökümü mevcut; kalem kalem kontrol edilecek.':'Borç dökümü yok; ilk adım alacaklıdan döküm talep etmektir.'}</div>
 <h2>3. Olası yapılandırma senaryoları</h2><p class="muted sm" style="font-family:var(--font)">İndirim oranları, geçmiş ${h.n} benzer ${c.borcTur.toLowerCase()} dosyasının ortalamasına (%${h.ort}) göre örnek hesaplanmıştır.</p>
 <div class="grid g2" style="font-family:var(--font)">${h.sen.map(s=>`<div class="sc ${s===h.rec?'rec':''}"><div class="row-f"><b>${s.ad}</b><span class="sp"></span>${s===h.rec?'<span class="badge g">Önerilen</span>':s.uygun?'<span class="badge b">Uygun</span>':'<span class="badge r">Kapasiteyi aşıyor</span>'}</div><div class="sm muted" style="margin:4px 0">İndirim %${s.ind} · ödenecek ${fmtTL(s.od)}</div><div style="font-size:19px;font-weight:800">${s.vade===1?fmtTL(s.od)+' peşin':fmtTL(s.tak)+' / ay'}</div></div>`).join('')}</div>
 <h2>4. Önerilen sonraki adımlar</h2><ol><li>Alacaklıdan güncel ve kalem kalem borç dökümünün yazılı olarak talep edilmesi.</li><li>${a.q6.startsWith('Maaş')||a.q6.startsWith('İcra')?'İcra dosyası ve haciz şerhlerinin kontrolü; haciz fekki şartının protokole yazılması.':'Henüz icra takibi yok; erken müzakere ile maliyetin artması önlenebilir.'}</li><li>${h.rec.vade===1?'Peşin kaynağın netleştirilmesi ve %'+h.rec.ind+' indirim teklifi ile alacaklıyla görüşme.':h.rec.vade+' ay vadeli ve faizsiz taksit teklifiyle ilk görüşme.'}</li><li>Protokol taslağı imzalanmadan önce belge analizi ve avukat incelemesi.</li></ol>
 <p class="muted sm" style="margin-top:26px;font-family:var(--font)">Bu rapor, danışan beyanına ve örnek hesaplamalara dayanan bir ön değerlendirmedir; hukuki görüş niteliği taşımaz. Avukat onayı ile kesinleşir.</p></div>`}

/* ---------- BELGE ANALİZİ ---------- */
let bSel='d1',bQ='',bAn={};
function vBelge(){
 const docs=DB().belgeKalem;const d=docs.find(x=>x.id===bSel)||docs[0];const rk={hi:'Yüksek risk',mid:'Dikkat',ok:'Uygun'};
 const ar=U.arsiv.filter(x=>!bQ||(x.id+x.sirket+x.borcTur+x.tur+x.not).toLowerCase().includes(bQ.toLowerCase()));
 const bt=['Kredi kartı','İhtiyaç kredisi','Kredili mevduat hesabı (KMH)','Taşıt kredisi','Konut kredisi'];
 const ort=bt.map(t=>{const x=U.arsiv.filter(y=>y.borcTur===t);return[t,Math.round(x.reduce((s,y)=>s+y.indirim,0)/x.length)]});
 const sim=(d.benzer||[]).map(b=>{const a=U.arsiv.find(x=>x.id===b[0]);return{...a,p:b[1]}});
 const ben=sim.length?Math.round(sim.reduce((s,x)=>s+x.indirim,0)/sim.length):0;
 window.AFTER=()=>{window.AF2&&window.AF2()};
 return `<div class="grid g-31"><div><div class="card mb"><div class="hd"><h3>${esc(d.ad)}</h3><span class="sp"></span><span class="badge b">${d.tur}</span><span class="badge">${d.sayfa} sayfa</span></div><div class="bd"><div class="docview">${d.par.map(p=>`<p class="${p.r||''}">${esc(p.m)}</p>`).join('')}</div></div></div>
 <div class="card"><div class="hd"><h3>Kritik maddeler ve risk uyarıları</h3><span class="sp"></span><span class="badge r">${d.par.filter(p=>p.r==='hi').length} yüksek</span><span class="badge a">${d.par.filter(p=>p.r==='mid').length} dikkat</span></div><div class="bd">${d.par.filter(p=>p.r).map(p=>`<div class="risk ${p.r}"><b>${rk[p.r]} · ${p.b}</b><div>${p.n}</div></div>`).join('')}</div></div></div>
 <div><div class="card mb"><div class="hd"><h3>Belgeler</h3><span class="sp"></span><label class="btn sm pri" style="cursor:pointer">${ic('upload')} Yükle<input type="file" id="bf" hidden></label></div>${docs.map(x=>`<div class="th ${x.id===d.id?'on':''}" data-a="bsel" data-v="${x.id}">${ic('file-text')}<div class="tx"><b style="font-size:13px">${esc(x.ad)}</b><p>${x.tur} · ${fmtD(x.tarih)}</p></div></div>`).join('')}<div class="bd muted sm">Demo: örnek belgeler önceden yüklüdür; kendi dosyanızı yüklerseniz analiz benzetilir.</div></div>
 <div class="card mb"><div class="hd"><h3>${ic('sparkles')} YZ çıkarımı</h3></div><div class="bd"><dl class="kv" style="grid-template-columns:105px 1fr"><dt>Taraflar</dt><dd>${esc(d.cik.taraflar)}</dd><dt>Borç tutarı</dt><dd>${fmtTL(d.cik.tutar)}</dd><dt>İndirim</dt><dd>%${d.cik.indirim}</dd><dt>Ödenecek</dt><dd>${fmtTL(d.cik.odenecek)}</dd><dt>Vade</dt><dd>${d.cik.vade?d.cik.vade+' ay':'—'}</dd><dt>Taksit</dt><dd>${d.cik.taksit?fmtTL(d.cik.taksit):'—'}</dd><dt>Faiz</dt><dd>${d.cik.faiz}</dd><dt>İmza</dt><dd>${d.cik.imza}</dd></dl></div></div>
 <div class="card mb"><div class="hd"><h3>Benzer geçmiş belgeler</h3></div><div class="bd">${sim.map(s=>`<div class="sim"><span class="pct">%${s.p}</span><div class="sp"><b class="sm">${s.id} · ${s.tur}</b><div class="muted sm">${s.sirket} · %${s.indirim} indirim · ${s.not}</div></div></div>`).join('')}<div class="callout mt"><b>Akıllı öneri:</b> Benzer dosyalarda ortalama indirim <b>%${ben}</b>. Bu belgedeki oran %${d.cik.indirim}${d.cik.indirim<ben?' — ortalamanın altında, pazarlık payı var.':' — ortalamanın üzerinde, güçlü sonuç.'}</div></div></div></div></div>
 <div class="grid g2 mt"><div class="card"><div class="hd"><h3>Arşivden öğrenilen ortalama indirim</h3><span class="sp"></span><span class="badge n">${U.arsiv.length} belge</span></div><div class="bd bars">${ort.map(o=>`<div class="r"><span>${o[0].replace(' (KMH)','')}</span><div class="t"><i style="width:${o[1]/70*100}%"></i></div><b>%${o[1]}</b></div>`).join('')}</div></div>
 <div class="card"><div class="hd"><h3>Belge arşivinde ara</h3><span class="sp"></span><input class="in" style="width:200px" placeholder="Şirket, tür, vade…" value="${esc(bQ)}" data-a="bq"></div><div class="tbl-wrap" style="max-height:290px"><table><thead><tr><th>No</th><th>Tür</th><th>Borç</th><th>İndirim</th><th>Vade</th></tr></thead><tbody>${ar.slice(0,30).map(x=>`<tr><td>${x.id}</td><td>${x.tur}</td><td>${fmtTL(x.tutar)}</td><td>%${x.indirim}</td><td>${x.vade===1?'Peşin':x.vade+' ay'}</td></tr>`).join('')}</tbody></table></div><div class="bd muted sm">${ar.length} sonuç</div></div></div>`}

/* ---------- ÖDEMELER ---------- */
function aylar(){const a=[];for(let i=5;i>=0;i--){const d=new Date(U.NOW);d.setDate(1);d.setMonth(d.getMonth()-i);a.push(d)}return a}
function vOdemeler(){
 const all=DB().clients.flatMap(c=>c.odemeler.map(p=>({...p,c})));const al=all.filter(p=>p.durum==='alindi'),bk=all.filter(p=>p.durum==='bekliyor');
 const ay=aylar();const key=d=>d.getFullYear()*12+d.getMonth();
 const per=s=>ay.map(a=>al.filter(p=>p.c.hizmet===s&&key(D(p.tarih))===key(a)).reduce((t,p)=>t+p.tutar,0));
 window.AFTER=()=>{charts.push(new Chart($('#cPay'),{type:'bar',data:{labels:ay.map(a=>a.toLocaleDateString('tr-TR',{month:'short'})),datasets:[{label:'Durum raporu',data:per('rapor'),backgroundColor:BLUE},{label:'Rapor + belge',data:per('rapor_belge'),backgroundColor:GREEN},{label:'Avukat takibi',data:per('avukat'),backgroundColor:GOLD}]},options:{plugins:{legend:{position:'bottom'}},scales:{x:{stacked:true,grid:{display:false}},y:{stacked:true,grid:{color:'#eef1f6'},ticks:{callback:v=>v/1000+' bin'}}},maintainAspectRatio:false}}));
  charts.push(new Chart($('#cSvc'),{type:'doughnut',data:{labels:['Durum raporu','Rapor + belge','Avukat takibi'],datasets:[{data:['rapor','rapor_belge','avukat'].map(s=>al.filter(p=>p.c.hizmet===s).reduce((t,p)=>t+p.tutar,0)),backgroundColor:[BLUE,GREEN,GOLD],borderWidth:2}]},options:{plugins:{legend:{position:'bottom'}},cutout:'62%',maintainAspectRatio:false}}))};
 const buAy=al.filter(p=>key(D(p.tarih))===key(D(U.NOW))).reduce((t,p)=>t+p.tutar,0);const topl=al.reduce((t,p)=>t+p.tutar,0);
 return `<div class="grid g4 mb">${kpi('Bu ay tahsilat',fmtTL(buAy),'Hedef: 90.000 TL','up','trending-up','')}${kpi('Toplam tahsilat (6 ay)',fmtTL(topl),al.length+' ödeme','','banknote','y')}${kpi('Bekleyen tahsilat',fmtTL(bk.reduce((t,p)=>t+p.tutar,0)),bk.length+' ödeme','dn','clock','r')}${kpi('Ortalama sepet',fmtTL(topl/(al.length||1)),'Hizmet başına','','receipt','b')}</div>
 <div class="grid g-main mb"><div class="card"><div class="hd"><h3>Aylık ödeme raporu</h3><span class="sp"></span><button class="btn sm">${ic('download')} Excel</button></div><div class="bd" style="height:300px"><canvas id="cPay"></canvas></div></div><div class="card"><div class="hd"><h3>Hizmet bazında gelir</h3></div><div class="bd" style="height:300px"><canvas id="cSvc"></canvas></div></div></div>
 <div class="card"><div class="hd"><h3>Bekleyen tahsilatlar</h3></div><div class="tbl-wrap"><table><thead><tr><th>Danışan</th><th>Hizmet</th><th>Tutar</th><th>Vade</th><th></th></tr></thead><tbody>${bk.map(p=>`<tr class="row"><td onclick="location.hash='#/danisan/${p.c.id}'"><div class="who"><div class="av">${init(p.c.ad)}</div><b>${esc(p.c.ad)}</b></div></td><td>${U.SERVICES[p.c.hizmet].kisa}</td><td><b>${fmtTL(p.tutar)}</b></td><td>${fmtD(p.vade||U.NOW+3*U.DAY)}</td><td><button class="btn sm" data-a="hatirlat" data-v="${p.c.id}">${ic('send')} Hatırlat</button> <button class="btn sm pri" data-a="tahsil" data-v="${p.c.id}|${p.id}">Alındı</button></td></tr>`).join('')||'<tr><td colspan="5" class="empty">Bekleyen tahsilat yok</td></tr>'}</tbody></table></div></div>
 <div class="card mt"><div class="hd"><h3>Son ödemeler</h3></div><div class="tbl-wrap"><table><thead><tr><th>Danışan</th><th>Hizmet</th><th>Tutar</th><th>Tarih</th><th>Yöntem</th><th>Makbuz</th></tr></thead><tbody>${al.sort((a,b)=>b.tarih-a.tarih).slice(0,10).map(p=>`<tr><td>${esc(p.c.ad)}</td><td>${U.SERVICES[p.c.hizmet].kisa}</td><td><b>${fmtTL(p.tutar)}</b></td><td>${fmtD(p.tarih)}</td><td>${p.yontem}</td><td>${p.makbuz}</td></tr>`).join('')}</tbody></table></div></div>`}

/* ---------- RAPORLAR ---------- */
let rGun=30;
function vRaporlar(){
 const L=aralikClients(rGun);const hn=huni(L);const chs=Object.keys(U.CHANNELS);const by=chs.map(k=>L.filter(c=>c.kanal===k).length);
 const aradi=L.filter(c=>c.kanal==='tel').length,yazdi=L.filter(c=>['wa','ig','fb','yt'].includes(c.kanal)).length,web=L.filter(c=>c.kanal==='web').length;
 const musteri=L.filter(c=>c.ulasilan>=4).length,bek=L.filter(c=>['yeni','form','teklif','odeme_bekliyor'].includes(c.stage)).length;
 const kisi=DB().staff.filter(s=>s.id!=='bot').map(s=>{const x=L.filter(c=>c.atanan===s.id);return{s,n:x.length,m:x.filter(c=>c.ulasilan>=4).length,gelir:x.flatMap(c=>c.odemeler).filter(p=>p.durum==='alindi').reduce((t,p)=>t+p.tutar,0)}});
 window.AFTER=()=>{charts.push(new Chart($('#cCh'),{type:'bar',data:{labels:chs.map(k=>U.CHANNELS[k].ad),datasets:[{data:by,backgroundColor:[ '#25a65b','#2f6fd0','#d6336c','#1877f2','#e0352b','#16365f'],borderRadius:8}]},options:{indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{grid:{color:'#eef1f6'}},y:{grid:{display:false}}},maintainAspectRatio:false}}));
  const gun=Math.min(rGun,30),lab=[],v=[];for(let i=gun-1;i>=0;i--){lab.push(new Date(U.NOW-i*U.DAY).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}));v.push(DB().clients.filter(c=>gunFark(c.sonTemas)===i).length+((i*7)%4))}
  charts.push(new Chart($('#cTem'),{type:'line',data:{labels:lab,datasets:[{label:'Temas',data:v,borderColor:GREEN,backgroundColor:'rgba(23,128,106,.12)',fill:true,tension:.35,pointRadius:0}]},options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'#eef1f6'}},x:{grid:{display:false},ticks:{maxTicksLimit:8}}},maintainAspectRatio:false}}))};
 const sg=soguyan();
 return `<div class="toolbar"><div class="chips">${[7,30,90].map(g=>`<button class="chip ${rGun===g?'on':''}" data-a="rgun" data-v="${g}">Son ${g} gün</button>`).join('')}</div><span class="sp"></span><button class="btn">${ic('download')} Raporu indir</button></div>
 <div class="grid g4 mb">${kpi('Toplam başvuru',L.length,'Tüm kanallar','','users','')}${kpi('Arayan / yazan',aradi+' / '+(yazdi+web),'Telefon / mesaj+web','','phone-incoming','b')}${kpi('Müşteriye dönen',musteri,'%'+Math.round(musteri/(L.length||1)*100)+' dönüşüm','up','user-check','')}${kpi('Beklemede',bek,'Takip gerektirir','dn','hourglass','y')}</div>
 <div class="grid g2 mb"><div class="card"><div class="hd"><h3>Kanal bazında başvuru</h3></div><div class="bd" style="height:260px"><canvas id="cCh"></canvas></div></div><div class="card"><div class="hd"><h3>Günlük temas</h3></div><div class="bd" style="height:260px"><canvas id="cTem"></canvas></div></div></div>
 <div class="grid g2 mb"><div class="card"><div class="hd"><h3>Dönüşüm hunisi</h3></div><div class="bd funnel">${hn.map((x,i)=>`<div class="fr"><span class="sm">${x[0]}</span><div class="fb" style="width:${Math.max(30,x[1]/(hn[0][1]||1)*100)}%">${x[1]}</div><span class="muted sm">${i?'%'+Math.round(x[1]/(hn[i-1][1]||1)*100):''}</span></div>`).join('')}</div></div>
 <div class="card"><div class="hd"><h3>Personel performansı</h3></div><table><thead><tr><th>Personel</th><th>Danışan</th><th>Müşteri</th><th>Tahsilat</th></tr></thead><tbody>${kisi.map(k=>`<tr><td><b>${k.s.ad}</b><br><small class="muted">${k.s.rol}</small></td><td>${k.n}</td><td>${k.m}</td><td>${fmtTL(k.gelir)}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="card"><div class="hd"><h3>Soğuyan adaylar — son temas 7+ gün</h3><span class="sp"></span><a class="btn sm pri" href="#/kampanya">${ic('megaphone')} Takip kampanyası başlat</a></div><div class="tbl-wrap"><table><thead><tr><th>Danışan</th><th>Aşama</th><th>Kanal</th><th>Son görüşme</th><th>Borç</th><th>Atanan</th></tr></thead><tbody>${sg.slice(0,8).map(c=>`<tr class="row" onclick="location.hash='#/danisan/${c.id}'"><td><b>${esc(c.ad)}</b></td><td>${stB(c.stage)}</td><td>${chB(c.kanal)}</td><td>${fmtD(c.sonTemas)} <span class="muted">(${gunFark(c.sonTemas)} gün)</span></td><td>${fmtTL(c.borcTutar)}</td><td>${staff(c.atanan).ad}</td></tr>`).join('')}</tbody></table></div></div>`}

/* ---------- KAMPANYA ---------- */
function vKampanya(){
 const K=DB().kampanyalar;const SG=[{id:'sg1',ad:'Teklif gönderildi, 7 gündür cevap yok'},{id:'sg2',ad:'Form yarım kaldı (3+ gün)'},{id:'sg3',ad:'Ödeme bekleniyor'},{id:'sg4',ad:'Rapor teslim edildi, 14+ gün'},{id:'sg5',ad:'30 gündür temas yok (tümü)'}];
 const kt=k=>SG.find(s=>s.id===k);
 return `<div class="toolbar"><div class="callout sp">${ic('shield-check')} <b>KVKK:</b> Toplu mesajlar yalnızca açık rıza (opt-in) vermiş kişilere gider; her mesajda "çıkmak için yazın" seçeneği otomatik eklenir.</div><button class="btn pri" data-a="kyeni">${ic('plus')} Yeni kampanya</button></div>
 <div class="grid g2">${K.map(k=>{const n=DB().clients.filter(c=>segMatch(k.segment,c)).length;const s=DB().sablonlar.find(x=>x.id===k.sablon);return `<div class="card"><div class="hd"><h3>${esc(k.ad)}</h3><span class="sp"></span><span class="badge ${k.durum==='Aktif'?'g':k.durum==='Zamanlandı'?'b':'a'}">${k.durum}</span></div><div class="bd"><dl class="kv"><dt>Segment</dt><dd>${kt(k.segment).ad} <span class="badge n">${n} kişi</span></dd><dt>Kanal</dt><dd>${k.kanal.join(', ')}</dd><dt>Zamanlama</dt><dd>${k.tip} · ${k.zaman}</dd><dt>Şablon</dt><dd>${s.ad}</dd><dt>İzin</dt><dd>${k.optin}</dd></dl><div class="ai-box mt" style="background:#f7f9fc;border-color:var(--line)"><div class="sm">${esc(doldur(s.metin,null,'Ayşe'))}</div></div>
 <div class="row-f mt"><div class="sp"><div class="muted sm">Gönderilen ${k.gonderilen} · yanıt ${k.yanit}${k.gonderilen?' (%'+Math.round(k.yanit/k.gonderilen*100)+')':''}</div><div class="pb" style="margin-top:5px"><i style="width:${k.gonderilen?k.yanit/k.gonderilen*100:0}%"></i></div></div><button class="btn sm" data-a="ktog" data-v="${k.id}">${k.durum==='Aktif'?'Duraklat':'Başlat'}</button></div></div></div>`}).join('')}</div>`}

/* ---------- AYARLAR ---------- */
let aTab='soru';
function vAyarlar(){
 const T=[['soru','Form soruları'],['fiyat','Teklif fiyatları'],['sablon','Şablonlar'],['personel','Personel ve yetkiler'],['kvkk','KVKK metni']];let b='';const S=DB();
 if(aTab==='soru')b=`<div class="callout mb">Aşağıdaki sorular örnektir; sizin sorularınızla değiştirilir. Sıralamayı, türü ve seçenekleri buradan değiştirebilirsiniz — danışan formu anında güncellenir.</div>${S.sorular.map((q,i)=>`<div class="card mb"><div class="bd"><div class="row-f wrap"><span class="badge ${q.stage===1?'b':'y'}">Aşama ${q.stage} · ${i+1}</span><select class="in" style="width:150px" data-a="qtip" data-v="${i}">${[['sec','Tek seçim'],['coklu','Çoklu seçim'],['kaydirici','Kaydırıcı'],['yil','Yıl seçici'],['tarih','Tarih'],['metin','Yazı']].map(t=>`<option value="${t[0]}" ${q.tip===t[0]?'selected':''}>${t[1]}</option>`).join('')}</select><span class="sp"></span><button class="btn sm" data-a="qup" data-v="${i}">${ic('chevron-up')}</button><button class="btn sm" data-a="qdn" data-v="${i}">${ic('chevron-down')}</button><button class="btn sm red" data-a="qdel" data-v="${i}">${ic('trash-2')}</button></div><input class="in mt" style="margin-top:10px" value="${esc(q.soru)}" data-a="qtext" data-v="${i}">${q.secenekler?`<input class="in mt" style="margin-top:8px" value="${esc(q.secenekler.join(' | '))}" data-a="qopt" data-v="${i}">`:''}</div></div>`).join('')}<button class="btn pri" data-a="qadd">${ic('plus')} Soru ekle</button>`;
 if(aTab==='fiyat')b=`<div class="card"><div class="bd grid g3">${Object.keys(U.SERVICES).map(k=>`<div><label class="f">${U.SERVICES[k].ad}</label><input class="in" type="number" value="${S.fiyat[k]}" data-a="fiyat" data-v="${k}"></div>`).join('')}</div><div class="bd muted sm">Fiyatlar örnektir; danışan teklif ekranında ve şablonlarda otomatik güncellenir.</div></div>`;
 if(aTab==='sablon')b=S.sablonlar.map((s,i)=>`<div class="card mb"><div class="bd"><div class="row-f"><b class="sp">${s.ad}</b><span class="badge">${s.kat}</span></div><textarea class="in mt" rows="3" style="margin-top:8px" data-a="stext" data-v="${i}">${esc(s.metin)}</textarea></div></div>`).join('');
 if(aTab==='personel')b=`<div class="card tbl-wrap"><table><thead><tr><th>Personel</th><th>Rol</th><th>Yetkiler</th></tr></thead><tbody>${S.staff.map(s=>`<tr><td><div class="who"><div class="av">${init(s.ad)}</div><b>${s.ad}</b></div></td><td>${s.rol}</td><td>${s.yetki.map(y=>`<span class="badge n">${y}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>`;
 if(aTab==='kvkk')b=`<div class="card"><div class="bd"><label class="f">Aydınlatma metni (formun sonunda gösterilir)</label><textarea class="in" rows="8" data-a="kvkk">${esc(S.kvkk)}</textarea></div></div>`;
 return `<div class="card"><div class="tabs">${T.map(t=>`<button class="${aTab===t[0]?'on':''}" data-a="atab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div><div class="bd">${b}</div></div><div class="row-f mt"><button class="btn red" data-a="reset">Demo verisini sıfırla</button></div>`}

/* ---------- OLAYLAR ---------- */
const ACT={
 menu:()=>$('#side').classList.toggle('open'),mclose:e=>e.closest('.modal-bg').remove(),bell:()=>toast('3 yeni bildirim: 2 ödeme, 1 hatırlatıcı'),
 inbf:e=>{inbF=e.dataset.v;route()},thread:e=>{inbSel=e.dataset.v;route()},
 fill:e=>{const s=DB().sablonlar.find(x=>x.id===e.dataset.v);const t=DB().mesajlar.find(x=>x.id===inbSel);$('#cmp').value=doldur(s.metin,null,t.ad)},
 send:e=>{gonder(DB().sablonlar.find(x=>x.id===e.dataset.v).metin)},sendtxt:()=>{const v=$('#cmp').value.trim();if(v)gonder(v,true)},
 oto:()=>{const m=modal('Otomatik yanıt kuralları — az insan teması',DB().oto.map(o=>`<div class="row-f" style="padding:10px 0;border-bottom:1px solid #eef1f6"><div class="sp"><b>${o.ad}</b><div class="muted sm">${o.kosul} → ${o.aksiyon}</div><span class="badge">${o.kanal}</span></div><button class="switch ${o.aktif?'on':''}" data-a="otog" data-v="${o.id}"></button></div>`).join(''))},
 otog:e=>{const o=DB().oto.find(x=>x.id===e.dataset.v);o.aktif=!o.aktif;U.save();e.classList.toggle('on')},
 kartyap:e=>{const t=DB().mesajlar.find(x=>x.id===e.dataset.v);const id='c'+(DB().clients.length+1);DB().clients.unshift({id,ad:t.ad.replace(/\s*\(.*\)/,''),sehir:'—',kanal:t.kanal,createdAt:U.NOW,stage:'yeni',stageNo:0,ulasilan:0,borcTur:'Kredi kartı',borcTutar:0,alacakli:'—',tc:'•••••••••••',atanan:'s3',hizmet:null,odemeler:[],belgeler:[],gorevler:[],notlar:[],cevap:{},sonTemas:U.NOW,zaman:[{ts:U.NOW,tip:'ilk',metin:'Gelen kutusundan danışan kartı oluşturuldu.'}]});t.clientId=id;U.save();toast('Danışan kartı oluşturuldu');route()},
 dstage:e=>{dStage=e.dataset.v;route()},dview:e=>{dView=e.dataset.v;route()},
 dq:null,
 yeniDan:()=>{modal('Yeni danışan','<label class="f">Ad Soyad</label><input class="in" id="yd" placeholder="Örn. Ali V."><label class="f" style="margin-top:12px">Kanal</label><select class="in" id="yk">'+Object.keys(U.CHANNELS).map(k=>`<option value="${k}">${U.CHANNELS[k].ad}</option>`).join('')+'</select>','<button class="btn" data-a="mclose">Vazgeç</button><button class="btn pri" data-a="ydkaydet">Kaydet</button>')},
 ydkaydet:e=>{const ad=$('#yd').value||'Yeni Danışan';const k=$('#yk').value;const id='c'+(DB().clients.length+1);DB().clients.unshift({id,ad,sehir:'—',kanal:k,createdAt:U.NOW,stage:'yeni',stageNo:0,ulasilan:0,borcTur:'Kredi kartı',borcTutar:0,alacakli:'—',tc:'•••••••••••',atanan:'s3',hizmet:null,odemeler:[],belgeler:[],gorevler:[],notlar:[],cevap:{},sonTemas:U.NOW,zaman:[{ts:U.NOW,tip:'ilk',metin:'Danışan elle eklendi.'}]});U.save();e.closest('.modal-bg').remove();toast('Danışan eklendi');location.hash='#/danisan/'+id},
 ktab:e=>{const [t,id]=e.dataset.v.split('|');kTab=t;route()},
 stageSet:null,
 notEkle:e=>{const v=$('#nt').value.trim();if(!v)return;cl(e.dataset.v).notlar.push({ts:U.NOW,yazan:'s1',metin:v});U.save();route()},
 tahsil:e=>{const [cid,pid]=e.dataset.v.split('|');const c=cl(cid);const p=c.odemeler.find(x=>x.id===pid);p.durum='alindi';p.tarih=U.NOW;p.yontem='Havale / EFT';p.makbuz='MK-'+(2500+Math.floor(Math.random()*400));c.zaman.push({ts:U.NOW,tip:'odeme',metin:'Ödeme alındı: '+fmtN(p.tutar)+' TL. Makbuz '+p.makbuz+'.'});if(c.stageNo<4){c.stage='odendi';c.stageNo=4;c.ulasilan=4}U.save();toast('Ödeme kaydedildi, aşama güncellendi');route()},
 hatirlat:e=>toast('Ödeme hatırlatması gönderildi (demo)'),
 onay:e=>{const c=cl(e.dataset.v);c.stage='rapor';c.stageNo=5;c.zaman.push({ts:U.NOW,tip:'rapor',metin:'Rapor avukat onayına sunuldu ve onaylandı.'});U.save();toast('Avukat onayı verildi, rapor danışana iletilebilir');route()},
 avukatBaslat:e=>{const c=cl(e.dataset.v);c.gorevler=[{id:'g1',baslik:'Alacaklı ile ilk müzakere görüşmesi',son:U.NOW+3*U.DAY,atanan:'s2',durum:'acik'}];U.save();route()},
 bsel:e=>{bSel=e.dataset.v;route()},bq:null,
 rgun:e=>{rGun=+e.dataset.v;route()},
 kyeni:()=>{modal('Yeni takip kampanyası',`<label class="f">Kampanya adı</label><input class="in" id="kn" value="Yeni takip kampanyası"><label class="f" style="margin-top:10px">Segment</label><select class="in" id="ks">${[['sg1','Teklif gönderildi, 7 gündür cevap yok'],['sg2','Form yarım kaldı (3+ gün)'],['sg3','Ödeme bekleniyor'],['sg5','30 gündür temas yok']].map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('')}</select><label class="f" style="margin-top:10px">Şablon</label><select class="in" id="kt">${DB().sablonlar.map(s=>`<option value="${s.id}">${s.ad}</option>`).join('')}</select><label class="f" style="margin-top:10px">Zamanlama</label><input class="in" id="kz" value="Her gün 11:00"><label style="display:flex;gap:8px;margin-top:12px;font-size:13px"><input type="checkbox" checked> Yalnızca açık rıza (opt-in) vermiş kişilere gönder</label>`,'<button class="btn" data-a="mclose">Vazgeç</button><button class="btn pri" data-a="ksave">Kampanyayı kaydet</button>')},
 ksave:e=>{DB().kampanyalar.unshift({id:'k'+Date.now(),ad:$('#kn').value,segment:$('#ks').value,kanal:['WhatsApp'],sablon:$('#kt').value,tip:'Periyodik',zaman:$('#kz').value,durum:'Zamanlandı',gonderilen:0,yanit:0,optin:'Açık rıza kayıtlı kişilere'});U.save();e.closest('.modal-bg').remove();toast('Kampanya zamanlandı');route()},
 ktog:e=>{const k=DB().kampanyalar.find(x=>x.id===e.dataset.v);k.durum=k.durum==='Aktif'?'Duraklatıldı':'Aktif';U.save();route()},
 atab:e=>{aTab=e.dataset.v;route()},
 qup:e=>{const i=+e.dataset.v,q=DB().sorular;if(i>0){[q[i-1],q[i]]=[q[i],q[i-1]];U.save();route()}},qdn:e=>{const i=+e.dataset.v,q=DB().sorular;if(i<q.length-1){[q[i+1],q[i]]=[q[i],q[i+1]];U.save();route()}},
 qdel:e=>{DB().sorular.splice(+e.dataset.v,1);U.save();route()},
 qadd:()=>{DB().sorular.push({id:'q'+(Date.now()%100000),stage:2,tip:'metin',soru:'Yeni soru',yardim:'',yer:'Cevabınızı yazın…'});U.save();route()},
 reset:()=>{if(confirm('Demo verisi sıfırlansın mı?'))U.reset()}};
function gonder(txt,serbest){const t=DB().mesajlar.find(x=>x.id===inbSel);t.msgs.push({y:'out',t:serbest?txt:doldur(txt,null,t.ad),ts:U.NOW});U.save();toast('Mesaj gönderildi ('+U.CHANNELS[t.kanal].ad+', demo)');route()}
document.addEventListener('click',ev=>{const e=ev.target.closest('[data-a]');if(!e)return;const f=ACT[e.dataset.a];if(typeof f==='function'&&e.tagName!=='INPUT'&&e.tagName!=='SELECT'&&e.tagName!=='TEXTAREA'){ev.stopPropagation();f(e)}});
document.addEventListener('change',ev=>{const e=ev.target;if(!e.dataset||!e.dataset.a)return;const a=e.dataset.a,v=e.dataset.v;
 if(a==='stageSet'){const c=cl(v);c.stage=e.value;c.stageNo=U.STAGES.findIndex(s=>s.k===e.value);if(c.stageNo>=0&&c.stageNo>c.ulasilan)c.ulasilan=c.stageNo;c.zaman.push({ts:U.NOW,tip:'ilk',metin:'Aşama değiştirildi: '+stg(e.value).ad});U.save();toast('Aşama güncellendi');route()}
 if(a==='qtip'){DB().sorular[+v].tip=e.value;if((e.value==='sec'||e.value==='coklu')&&!DB().sorular[+v].secenekler)DB().sorular[+v].secenekler=['Seçenek 1','Seçenek 2'];U.save();route()}
 if(a==='qtext'){DB().sorular[+v].soru=e.value;U.save()}if(a==='qopt'){DB().sorular[+v].secenekler=e.value.split('|').map(x=>x.trim()).filter(Boolean);U.save()}
 if(a==='fiyat'){DB().fiyat[v]=+e.value;U.save();toast('Fiyat güncellendi')}if(a==='stext'){DB().sablonlar[+v].metin=e.value;U.save()}if(a==='kvkk'){DB().kvkk=e.value;U.save()}
 if(e.id==='bf'&&e.files[0]){const ad=e.files[0].name;const m=modal('Belge analiz ediliyor…','<div class="pb"><i id="pbi" style="width:5%"></i></div><p class="muted sm" id="pbt">Metin okunuyor (OCR)…</p>');let p=5;const iv=setInterval(()=>{p+=19;$('#pbi').style.width=Math.min(p,100)+'%';$('#pbt').textContent=p<45?'Metin okunuyor (OCR)…':p<80?'Maddeler ve tutarlar çıkarılıyor…':'Benzer belgeler aranıyor…';if(p>=100){clearInterval(iv);m.remove();const k=DB().belgeKalem;const src=k[Math.floor(Math.random()*k.length)];const n=JSON.parse(JSON.stringify(src));n.id='d'+Date.now();n.ad=ad;n.tarih=U.NOW;k.unshift(n);bSel=n.id;U.save();toast('Analiz tamamlandı');route()}},450)}});
document.addEventListener('input',ev=>{const e=ev.target;if(e.dataset&&e.dataset.a==='dq'){dQ=e.value;clearTimeout(window._dq);window._dq=setTimeout(()=>{route();const i=document.querySelector('[data-a=dq]');i.focus();i.setSelectionRange(dQ.length,dQ.length)},250)}
 if(e.dataset&&e.dataset.a==='bq'){bQ=e.value;clearTimeout(window._bq);window._bq=setTimeout(()=>{route();const i=document.querySelector('[data-a=bq]');i.focus();i.setSelectionRange(bQ.length,bQ.length)},250)}
 if(e.id==='gs'&&0){}});
document.addEventListener('keydown',ev=>{if(ev.target.id==='gs'&&ev.key==='Enter'){dQ=ev.target.value;location.hash='#/danisanlar';route()}});
shell();window.addEventListener('hashchange',route);route();
window.UZAPP={route,ACT};
})();
