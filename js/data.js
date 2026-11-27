/* Örnek demo verisi — tamamı kurgudur. Tarayıcıda (localStorage) saklanır. */
(function(){
const DAY=864e5,HOUR=36e5,MIN=6e4;const NOW=Date.now();
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(20261127);const rnd=(a,b)=>a+Math.floor(R()*(b-a+1));const pick=a=>a[Math.floor(R()*a.length)];
function wpick(items){const t=items.reduce((s,x)=>s+x[1],0);let r=R()*t;for(const x of items){r-=x[1];if(r<=0)return x[0]}return items[0][0]}

const STAGES=[
 {k:'yeni',ad:'Yeni başvuru',renk:'b'},{k:'form',ad:'Form tamamlandı',renk:'b'},{k:'teklif',ad:'Teklif gönderildi',renk:'y'},
 {k:'odeme_bekliyor',ad:'Ödeme bekleniyor',renk:'a'},{k:'odendi',ad:'Ödendi',renk:'g'},{k:'rapor',ad:'Rapor hazırlanıyor',renk:'g'},
 {k:'avukat',ad:'Avukat takibi',renk:'n'},{k:'sonuc',ad:'Sonuçlandı',renk:'g'},{k:'kayip',ad:'Vazgeçti / ilgisiz',renk:'r'}];
const CHANNELS={wa:{ad:'WhatsApp',ic:'message-circle'},tel:{ad:'Telefon',ic:'phone'},ig:{ad:'Instagram',ic:'instagram'},fb:{ad:'Facebook',ic:'facebook'},yt:{ad:'YouTube',ic:'youtube'},web:{ad:'Web formu',ic:'globe'}};
const SERVICES={rapor:{ad:'Mevcut Durum Raporu',kisa:'Durum raporu'},rapor_belge:{ad:'Rapor + Belge Analizi',kisa:'Rapor + belge'},avukat:{ad:'Avukat ile Fiziki Takip',kisa:'Avukat takibi'}};

const QUESTIONS=[
 {id:'q1',stage:1,tip:'coklu',soru:'Borcunuz hangi türde? (birden fazla seçebilirsiniz)',yardim:'Kredi kartı, ihtiyaç kredisi gibi kalemleri işaretleyin.',secenekler:['Kredi kartı','İhtiyaç kredisi','Kredili mevduat hesabı (KMH)','Taşıt kredisi','Konut kredisi','Diğer']},
 {id:'q2',stage:1,tip:'sec',soru:'Borcunuzu şu an kim takip ediyor?',yardim:'Elinizdeki yazıdan ya da aramalardan anlayabilirsiniz.',secenekler:['Varlık yönetim şirketi','Banka','Avukatlık bürosu / icra dairesi','Bilmiyorum']},
 {id:'q3',stage:1,tip:'kaydirici',soru:'Yaklaşık toplam borç tutarınız ne kadar?',yardim:'Kesin rakam gerekmez; kaydırarak tahmini belirtin.',min:10000,max:2000000,adim:5000,birim:'TL',varsayilan:150000},
 {id:'q4',stage:1,tip:'yil',soru:'Borç ilk hangi yıl doğdu?',yardim:'Kartı ilk kullandığınız ya da krediyi çektiğiniz yıl.',min:2008,max:2025,varsayilan:2018},
 {id:'q5',stage:1,tip:'tarih',soru:'Borcun varlık yönetim şirketine devredildiğini ne zaman öğrendiniz?',yardim:'Tam hatırlamıyorsanız yaklaşık bir ay seçin.',alt:'Hatırlamıyorum'},
 {id:'q6',stage:1,tip:'sec',soru:'Hakkınızda icra takibi var mı?',yardim:'En yakın durumu seçin.',secenekler:['Yok, sadece arama/mesaj var','İhtarname / ödeme emri geldi','İcra dosyası açıldı','Maaşıma veya malıma haciz geldi']},
 {id:'q7',stage:1,tip:'kaydirici',soru:'Kaç ayrı alacaklı veya dosya ile muhatabınız?',yardim:'Her kurum ayrı sayılır.',min:1,max:12,adim:1,birim:'dosya',varsayilan:2},
 {id:'q8',stage:1,tip:'sec',soru:'Aylık net gelir aralığınız?',yardim:'Hane değil, sizin gelirinizi işaretleyin.',secenekler:['Geliri yok / düzensiz','17.000 TL altı','17.000 – 30.000 TL','30.000 – 50.000 TL','50.000 TL üzeri']},
 {id:'q9',stage:1,tip:'metin',soru:'Durumunuzu kısaca anlatır mısınız?',yardim:'Örn. işten çıkarıldım, borç büyüdü, aramalar başladı…',yer:'Yazarak anlatabilirsiniz…'},
 {id:'q10',stage:2,tip:'kaydirici',soru:'Her ay en fazla ne kadar ödeyebilirsiniz?',yardim:'Zorlanmadan karşılayabileceğiniz tutar.',min:500,max:60000,adim:500,birim:'TL / ay',varsayilan:8000},
 {id:'q11',stage:2,tip:'sec',soru:'Peşin ödeme için bir kaynağınız var mı?',yardim:'İndirimli kapama için kaynak önemlidir.',secenekler:['Yok','Aile / yakın desteği','Birikim','Varlık satışı yapabilirim']},
 {id:'q12',stage:2,tip:'sec',soru:'Daha önce yapılandırma veya protokol yaptınız mı?',yardim:'Tamamlanmayan protokoller de önemlidir.',secenekler:['Hayır, hiç yapmadım','Yaptım, tamamladım','Yaptım ama ödeyemedim','Görüşme sürüyor']},
 {id:'q13',stage:2,tip:'coklu',soru:'Elinizde hangi belgeler var?',yardim:'Sonra yükleyebilirsiniz; şimdilik sadece işaretleyin.',secenekler:['İhtarname / tebligat','Ödeme emri','Protokol / yapılandırma','İbraname','Borç dökümü','Makbuz / dekont','Hiçbiri']},
 {id:'q14',stage:2,tip:'kaydirici',soru:'Bakmakla yükümlü olduğunuz kişi sayısı?',yardim:'Çocuk, eş, ebeveyn.',min:0,max:8,adim:1,birim:'kişi',varsayilan:2},
 {id:'q15',stage:2,tip:'coklu',soru:'Adınıza kayıtlı mal varlığı var mı?',yardim:'Müzakere gücünü ve riski etkiler.',secenekler:['Konut','Araç','Arsa / arazi','Maaş haczi var','Hiçbiri']},
 {id:'q16',stage:2,tip:'sec',soru:'Asıl hedefiniz nedir?',yardim:'Size uygun senaryoyu bu belirler.',secenekler:['İndirimli peşin kapama','Uzun vadeli taksitlendirme','Haczin kaldırılması','Zamanaşımı / dosya değerlendirmesi']},
 {id:'q17',stage:2,tip:'coklu',soru:'Size hangi kanaldan ve ne zaman ulaşalım?',yardim:'Tercih ettiğiniz kanal ve saat dilimi.',secenekler:['WhatsApp','Telefon','Hafta içi sabah','Hafta içi akşam','Hafta sonu']},
 {id:'q18',stage:2,tip:'metin',soru:'Eklemek istediğiniz başka bir şey var mı?',yardim:'İsteğe bağlı.',yer:'Varsa eklemek istediğiniz not…',opsiyonel:true}];

const STAFF=[
 {id:'s1',ad:'Av. Selin Aksoy',rol:'Yönetici avukat',yetki:['tum']},{id:'s2',ad:'Av. Kerem Dağ',rol:'Takip avukatı',yetki:['danisan','rapor','belge']},
 {id:'s3',ad:'Burcu Yıldız',rol:'Danışma sorumlusu',yetki:['gelen','danisan','kampanya']},{id:'s4',ad:'Emre Tan',rol:'Operasyon / tahsilat',yetki:['danisan','odeme']},
 {id:'bot',ad:'YZ Asistan',rol:'Otomatik yanıt',yetki:['gelen']}];

const FIRST=['Hakan','Ayşe','Mehmet','Zeynep','Mustafa','Elif','Ahmet','Fatma','Burak','Derya','Serkan','Gül','Murat','Esra','Volkan','Seda','İbrahim','Hülya','Onur','Pınar','Kadir','Nur','Cem','Ebru','Tolga','Sevgi','Yasin','Aslı','Barış','Melek'];
const SUR=['A','B','C','Ç','D','E','G','H','K','M','O','S','T','Y','Z'];
const CITY=['İstanbul','Ankara','İzmir','Bursa','Antalya','Konya','Adana','Gaziantep','Kayseri','Mersin','Samsun','Eskişehir'];
const COMP=['ABC Varlık Yönetim A.Ş.','Delta Varlık Yönetim A.Ş.','Kuzey Varlık Yönetimi A.Ş.','Mavi Anka Varlık Yönetim','Orion Alacak Yönetim A.Ş.','Zeytin Varlık Yönetim A.Ş.'];
const STORY=['İşten çıkarıldım, kartlar birikti. Aramalar günde üç kez geliyor, ne yapacağımı bilmiyorum.','Eşimin tedavisi için kredi çekmiştim, ödeyemez hale geldim. Dosya varlık şirketine devredilmiş.','Dükkânım kapandı, ihtiyaç kredisi ve iki kart borcum kaldı. Haciz yazısı geldi.','Borcun gerçekten bu kadar olup olmadığını anlamak istiyorum, faiz çok şişmiş görünüyor.','Daha önce protokol yaptım ama iki taksiti aksattım, şimdi yeniden yapılandırmak istiyorum.','Maaşıma haciz konuldu, geçinmekte zorlanıyorum. İndirimli kapama mümkün mü?','Yıllar önce kullandığım kartın borcu şimdi başka bir şirketten soruluyor.'];

const DOCS=['İhtarname / tebligat','Ödeme emri','Protokol / yapılandırma','İbraname','Borç dökümü','Makbuz / dekont'];
function cevapUret(c){
 const tur=c.borcTur;const tutar=c.borcTutar;
 const hedef=wpick([['İndirimli peşin kapama',4],['Uzun vadeli taksitlendirme',5],['Haczin kaldırılması',3],['Zamanaşımı / dosya değerlendirmesi',1]]);
 const gelirI=wpick([[0,1],[1,3],[2,4],[3,3],[4,1]]);const gelirler=QUESTIONS[7].secenekler;
 const tak=Math.max(1000,Math.round(([1500,6000,11000,17000,30000][gelirI]*(.25+R()*.3))/500)*500);
 const belge=[];DOCS.forEach(d=>{if(R()<.45)belge.push(d)});if(!belge.length)belge.push('Hiçbiri');
 const mal=[];['Konut','Araç','Arsa / arazi','Maaş haczi var'].forEach(d=>{if(R()<.22)mal.push(d)});if(!mal.length)mal.push('Hiçbiri');
 const icra=c.stageNo>=0?wpick([[0,3],[1,3],[2,4],[3,2]]):1;
 const yil=Math.min(2025,Math.max(2008,2026-rnd(1,11)));
 const dev=new Date(NOW-rnd(2,48)*30*DAY);
 return {q1:[tur].concat(R()<.35?[pick(['Kredi kartı','İhtiyaç kredisi'])].filter(x=>x!==tur):[]),q2:wpick([['Varlık yönetim şirketi',6],['Banka',2],['Avukatlık bürosu / icra dairesi',2],['Bilmiyorum',1]]),q3:tutar,q4:yil,q5:dev.getFullYear()+'-'+String(dev.getMonth()+1).padStart(2,'0'),q6:QUESTIONS[5].secenekler[icra],q7:rnd(1,5),q8:gelirler[gelirI],q9:pick(STORY),
  q10:tak,q11:wpick([['Yok',5],['Aile / yakın desteği',3],['Birikim',2],['Varlık satışı yapabilirim',1]]),q12:pick(QUESTIONS[11].secenekler),q13:belge,q14:rnd(0,4),q15:mal,q16:hedef,q17:[pick(['WhatsApp','Telefon']),pick(['Hafta içi sabah','Hafta içi akşam','Hafta sonu'])],q18:R()<.5?pick(['Mümkünse akşam saatlerinde ulaşın.','Eşim de görüşmeye katılacak.','Belgeleri toparlıyorum.']):''};
}

function dagit(){
 const dist=[['yeni',8],['form',7],['teklif',11],['odeme_bekliyor',6],['odendi',6],['rapor',8],['avukat',14],['sonuc',14],['kayip',26]];
 const aralik={yeni:[0,5],form:[1,8],teklif:[3,14],odeme_bekliyor:[5,16],odendi:[4,40],rapor:[8,70],avukat:[20,150],sonuc:[45,176],kayip:[4,120]};
 const list=[];let n=0;
 dist.forEach(([st,adet])=>{for(let i=0;i<adet;i++)list.push(st)});
 // ilk üç kayıt demo için sabit
 const fixed=['rapor','avukat','teklif'];
 const out=[];
 list.sort(()=>R()-.5);
 fixed.forEach(f=>{const i=list.indexOf(f);if(i>-1)list.splice(i,1)});
 const sirali=fixed.concat(list);
 sirali.forEach((st,i)=>{
  const [a,b]=aralik[st];
  const gun=i<3?[6,38,5][i]:rnd(a,b);
  const stageNo=STAGES.findIndex(s=>s.k===st);
  const ulas=st==='kayip'?rnd(0,2):stageNo;
  const ad=i===0?'Hakan Y.':i===1?'Ayşe D.':i===2?'Mehmet K.':pick(FIRST)+' '+pick(SUR)+'.';
  const kanal=(i===0||i===2)?'wa':wpick([['wa',34],['tel',18],['ig',16],['fb',10],['yt',8],['web',14]]);
  const borcTur=i===0?'Kredi kartı':i===1?'İhtiyaç kredisi':wpick([['Kredi kartı',50],['İhtiyaç kredisi',28],['Kredili mevduat hesabı (KMH)',9],['Taşıt kredisi',8],['Konut kredisi',5]]);
  const borcTutar=i===0?184500:i===1?240000:i===2?96500:Math.round(rnd(24,520)*1000/500)*500;
  const c={id:'c'+(i+1),ad,sehir:i===0?'İstanbul':i===1?'Ankara':pick(CITY),kanal,createdAt:NOW-gun*DAY-rnd(0,10)*HOUR,stage:st,stageNo,ulasilan:ulas,borcTur,borcTutar,
   alacakli:pick(COMP),tc:'•••••••'+String(rnd(10,99))+'•',atanan:wpick([['s3',40],['s2',25],['s1',20],['s4',15]]),hizmet:null,odemeler:[],belgeler:[],gorevler:[],zaman:[],notlar:[],pasifSebep:null};
  c.cevap=ulas>=1||st==='kayip'&&ulas>=1?cevapUret(c):(st==='yeni'?{}:cevapUret(c));
  if(c.stage==='form'||ulas>=1){c.cevap=cevapUret(c)}
  if(i===0){Object.assign(c.cevap,{q3:184500,q4:2019,q10:9000,q16:'Uzun vadeli taksitlendirme',q6:'İcra dosyası açıldı',q8:'17.000 – 30.000 TL',q9:STORY[1],q1:['Kredi kartı','İhtiyaç kredisi'],q2:'Varlık yönetim şirketi',q7:3,q14:2,q11:'Aile / yakın desteği',q12:'Yaptım ama ödeyemedim',q13:['Ödeme emri','Protokol / yapılandırma','Borç dökümü'],q15:['Araç'],q17:['WhatsApp','Hafta içi akşam']});c.alacakli=COMP[0]}
  if(i===1){Object.assign(c.cevap,{q3:240000,q4:2017,q10:12000,q16:'Haczin kaldırılması',q6:'Maaşıma veya malıma haciz geldi',q8:'30.000 – 50.000 TL',q9:STORY[5],q1:['İhtiyaç kredisi'],q15:['Maaş haczi var','Araç'],q13:['Ödeme emri','Borç dökümü','İbraname']});c.alacakli=COMP[1]}
  if(i===2){Object.assign(c.cevap,{q3:96500,q4:2020,q10:6000,q16:'İndirimli peşin kapama',q6:'İhtarname / ödeme emri geldi',q8:'17.000 – 30.000 TL',q1:['Kredi kartı'],q11:'Birikim'});c.alacakli=COMP[2]}
  if(stageNo>=2||(st==='kayip'&&ulas>=2)){c.hizmet=st==='avukat'?'avukat':st==='rapor'?pick(['rapor','rapor_belge']):wpick([['rapor',45],['rapor_belge',30],['avukat',25]]);if(i===0)c.hizmet='rapor_belge';if(i===1)c.hizmet='avukat'; if(i===2)c.hizmet='rapor_belge'}
  const fiyat={rapor:1490,rapor_belge:3490,avukat:7500};
  const t0=c.createdAt;
  if(stageNo>=3&&c.hizmet){
   const tutar=fiyat[c.hizmet];
   if(stageNo>=4){
    const pt=Math.min(NOW-3*HOUR,t0+rnd(2,6)*DAY);
    if(c.hizmet==='avukat'&&R()<.45&&stageNo<7){const yarim=Math.round(tutar/2);c.odemeler.push({id:'p'+i+'a',tarih:pt,tutar:yarim,yontem:'Havale / EFT',durum:'alindi',makbuz:'MK-'+(2400+i)+'-1'});c.odemeler.push({id:'p'+i+'b',tarih:Math.min(NOW+4*DAY,pt+25*DAY),tutar:tutar-yarim,yontem:'Kredi kartı',durum:pt+25*DAY>NOW?'bekliyor':'alindi',makbuz:'MK-'+(2400+i)+'-2'})}
    else c.odemeler.push({id:'p'+i,tarih:pt,tutar,yontem:pick(['Havale / EFT','Kredi kartı','Kredi kartı']),durum:'alindi',makbuz:'MK-'+(2400+i)})
   }else c.odemeler.push({id:'p'+i,tarih:null,tutar,yontem:'—',durum:'bekliyor',makbuz:null,vade:NOW+rnd(1,4)*DAY});
  }
  if(c.hizmet==='rapor_belge'&&stageNo>=4){c.belgeler=[{ad:'Ödeme emri.pdf',tur:'Ödeme emri',boyut:'412 KB',ts:t0+4*DAY},{ad:'Önceki protokol.pdf',tur:'Protokol',boyut:'1,1 MB',ts:t0+4*DAY}]}
  if(c.hizmet==='avukat'&&stageNo>=6){c.gorevler=[{id:'g1',baslik:'Alacaklı ile ilk müzakere görüşmesi',son:NOW+2*DAY,atanan:'s2',durum:'acik'},{id:'g2',baslik:'Dosya incelemesi için icra dairesine ziyaret',son:NOW+6*DAY,atanan:'s2',durum:'acik'},{id:'g3',baslik:'Teklif edilecek indirim oranı için avukat toplantısı',son:NOW-1*DAY,atanan:'s1',durum:'bitti'}]}
  // zaman çizelgesi
  const z=c.zaman;const ch=CHANNELS[kanal].ad;
  z.push({ts:t0,tip:'ilk',metin:ch+' üzerinden ilk mesaj geldi. YZ asistan karşılama mesajını gönderdi.'});
  if(ulas>=1){z.push({ts:t0+2*HOUR,tip:'form',metin:'Aşama 1 formu (9 soru) tamamlandı.'});z.push({ts:t0+6*HOUR,tip:'form',metin:'Aşama 2 formu (9 soru) tamamlandı. Bilgilendirme tamam.'})}
  if(ulas>=2&&c.hizmet){z.push({ts:t0+1*DAY,tip:'teklif',metin:'Üç hizmet seçeneği sunuldu; danışan "'+SERVICES[c.hizmet].ad+'" seçeneğine yöneldi.'})}
  if(stageNo>=3&&c.hizmet)z.push({ts:t0+1*DAY+2*HOUR,tip:'odeme',metin:'Ödeme bağlantısı gönderildi ('+fiyat[c.hizmet].toLocaleString('tr-TR')+' TL).'});
  c.odemeler.filter(p=>p.durum==='alindi').forEach(p=>z.push({ts:p.tarih,tip:'odeme',metin:'Ödeme alındı: '+p.tutar.toLocaleString('tr-TR')+' TL ('+p.yontem+'). Makbuz '+p.makbuz+'.'}));
  if(stageNo>=5)z.push({ts:t0+7*DAY,tip:'rapor',metin:'Mevcut Durum Raporu taslağı otomatik oluşturuldu.'});
  if(stageNo>=5)z.push({ts:t0+8*DAY,tip:'rapor',metin:'Rapor avukat tarafından onaylandı ve danışana iletildi.'});
  if(stageNo>=6)z.push({ts:t0+11*DAY,tip:'avukat',metin:'Fiziki avukat takibi başlatıldı; görevler oluşturuldu.'});
  if(stageNo===7)z.push({ts:t0+Math.min(gun-1,60)*DAY,tip:'sonuc',metin:'Müzakere tamamlandı: protokol imzalandı.'});
  if(st==='kayip')z.push({ts:Math.min(NOW-1*DAY,t0+rnd(4,18)*DAY),tip:'kayip',metin:'Danışan yanıt vermedi / vazgeçti olarak işaretlendi.'});
  z.sort((a,b)=>a.ts-b.ts);
  const son=z[z.length-1].ts;
  c.sonTemas=st==='yeni'?t0+rnd(0,3)*HOUR:Math.min(NOW-HOUR,son+(st==='teklif'||st==='odeme_bekliyor'?rnd(0,6)*DAY:0));
  if(st==='teklif'&&i>2&&R()<.6)c.sonTemas=NOW-rnd(8,16)*DAY;
  if(st==='form'&&R()<.5)c.sonTemas=NOW-rnd(5,9)*DAY;
  if(st==='teklif'&&i===2)c.sonTemas=NOW-9*DAY;
  if(c.sonTemas<t0)c.sonTemas=t0;
  if(st==='yeni'){c.sonTemas=Math.max(t0,Math.min(NOW-2*HOUR,t0))}
  c.notlar=[];
  if(i===0)c.notlar=[{ts:NOW-3*DAY,yazan:'s2',metin:'Danışanın eşi tedavi sürecinde; ödeme planı en fazla 9.000 TL/ay olmalı. Alacaklı ABC ile ilk görüşme için dosya özeti hazırlandı.'},{ts:NOW-1*DAY,yazan:'s1',metin:'Önceki protokol 2023-04 tarihli; iki taksit aksamış. Temerrüt maddesi uygulanmış mı kontrol edilecek.'}];
  c.hatirlatici=null;
  if(st==='teklif'||st==='odeme_bekliyor'||st==='form')c.hatirlatici={ts:NOW+rnd(0,2)*DAY+rnd(1,5)*HOUR,metin:'Danışanı ara / WhatsApp ile takip et'};
  if(i===0)c.hatirlatici={ts:NOW+1*DAY,metin:'Alacaklı görüşmesi öncesi danışanla bütçe teyidi'};
  out.push(c);
 });
 return out;
}

/* Gelen kutusu */
function mesajlar(clients){
 const bul=n=>clients.find(c=>c.ad===n)||null;
 const m=(y,t,dk)=>({y,t,ts:NOW-dk*MIN});
 return [
 {id:'t1',kanal:'wa',ad:'Burak S.',clientId:null,okunmadi:true,etiket:'Yeni',atanan:'bot',msgs:[m('in','Merhaba, kredi kartı borcum varlık şirketine devredilmiş. İndirimli kapatma mümkün mü?',9),m('bot','Merhaba, hoş geldiniz. Size yardımcı olmak için kısa bir bilgi formu hazırladık; yaklaşık 4 dakika sürüyor. Başlamak ister misiniz?',9),m('in','Evet isterim',6)]},
 {id:'t2',kanal:'ig',ad:'derya.k (Instagram)',clientId:null,okunmadi:true,etiket:'Fiyat sorusu',atanan:'s3',msgs:[m('in','Rapor ücretli mi? Ne kadar?',34),m('bot','Merhaba! Mevcut durum raporu için üç seçenek sunuyoruz. Formu doldurduktan sonra size özel teklifi iletiyoruz.',33)]},
 {id:'t3',kanal:'tel',ad:'Serkan A.',clientId:null,okunmadi:true,etiket:'Çağrı notu',atanan:'s3',msgs:[{y:'call',t:'Gelen çağrı · 6 dk 12 sn\nNot (Burcu Y.): İhtiyaç kredisi 118.000 TL, haciz yok. Formu WhatsApp ile istiyor.',ts:NOW-55*MIN}]},
 {id:'t4',kanal:'fb',ad:'Esra T. (Facebook)',clientId:null,okunmadi:false,etiket:'Form bekleniyor',atanan:'bot',msgs:[m('in','Videonuzu izledim, benim durumumda zamanaşımı olur mu?',180),m('bot','Merhaba, zamanaşımı değerlendirmesi dosyanın belgelerine bağlı. Formu doldurursanız avukatlarımız ön değerlendirme yapar.',179),m('out','Form bağlantısını gönderiyorum. [form bağlantısı]',150)]},
 {id:'t5',kanal:'yt',ad:'YouTube yorumu — Cem B.',clientId:null,okunmadi:true,etiket:'Yeni',atanan:'s3',msgs:[m('in','"Haciz konulmuş maaşa itiraz edilebilir mi?" diye sormuştum, cevap verir misiniz?',240)]},
 {id:'t6',kanal:'web',ad:'Melek O. (web formu)',clientId:null,okunmadi:false,etiket:'Form tamam',atanan:'s3',msgs:[{y:'in',t:'Web formu gönderildi: 2. aşama tamamlandı. Tahmini borç 312.000 TL.',ts:NOW-300*MIN},m('bot','Teşekkürler! Bilgileriniz alındı. Size seçenekleri iletiyoruz.',299)]},
 {id:'t7',kanal:'wa',ad:'Hakan Y.',clientId:'c1',okunmadi:true,etiket:'Müşteri',atanan:'s2',msgs:[m('out','Hakan Bey, durum raporunuz hazır; avukat onayından sonra iletiyoruz.',2900),m('in','Teşekkürler. Alacaklı yeniden aradı, ne yapmalıyım?',45),m('in','Konuşmadım, size yönlendirdim.',44)]},
 {id:'t8',kanal:'wa',ad:'Mehmet K.',clientId:'c3',okunmadi:false,etiket:'Teklif gönderildi',atanan:'s3',msgs:[m('out','Mehmet Bey, size özel teklif seçeneklerini ilettik. Dilerseniz sorularınızı yanıtlayalım.',13000),m('in','Fiyatı biraz düşünüyorum, akşam dönerim.',12950)]},
 {id:'t9',kanal:'ig',ad:'seda_m (Instagram)',clientId:null,okunmadi:false,etiket:'Belge sorusu',atanan:'bot',msgs:[m('in','İbraname elimde var ama protokolü bulamıyorum, ne yapayım?',1500),m('bot','İbraname çok değerli bir belgedir. Mümkünse fotoğrafını form üzerinden yükleyin; belge analizi hizmetimiz eksikleri tespit eder.',1499)]},
 {id:'t10',kanal:'wa',ad:'Gül E.',clientId:null,okunmadi:false,etiket:'Soğuyor',atanan:'s3',msgs:[m('out','Gül Hanım, formunuzu tamamladığınız için teşekkürler. Teklifimizi iletelim mi?',14500),m('in','Evet iletin lütfen',14400),m('out','Üç seçeneği yazıyorum… [teklif metni]',14300)]},
 {id:'t11',kanal:'tel',ad:'Kadir Ç.',clientId:null,okunmadi:false,etiket:'Çağrı notu',atanan:'s2',msgs:[{y:'call',t:'Cevapsız çağrı · geri arama planlandı\nNot (Emre T.): Konut kredisi; avukat ile görüşme istiyor.',ts:NOW-2200*MIN}]},
 {id:'t12',kanal:'fb',ad:'Pınar V. (Messenger)',clientId:null,okunmadi:true,etiket:'Yeni',atanan:'bot',msgs:[m('in','Selam, borcumun faizini hesaplayabiliyor musunuz?',70)]},
 {id:'t13',kanal:'web',ad:'Onur H. (web formu)',clientId:null,okunmadi:false,etiket:'Yeni',atanan:'bot',msgs:[{y:'in',t:'Web formu: 1. aşama tamamlandı. 2. aşama bekleniyor.',ts:NOW-400*MIN},m('bot','2. aşama için bağlantı gönderildi.',399)]}
 ];
}
const ABLONLAR=0;
const SABLONLAR=[
 {id:'m1',ad:'Karşılama',kat:'Karşılama',metin:'Merhaba {ad}, hoş geldiniz. Borç müzakeresi konusunda size yardımcı olmak için kısa bir bilgi formu hazırladık. Yaklaşık 4 dakikada dolduruyorsunuz; yazarak ya da kaydırarak cevaplayabilirsiniz. Bilgileriniz gizli tutulur.'},
 {id:'m2',ad:'Form bağlantısı',kat:'Form',metin:'{ad} Bey/Hanım, başvuru formunuza buradan ulaşabilirsiniz: {form_baglantisi}. İki aşamadan oluşuyor; takıldığınız yerde bize yazabilirsiniz.'},
 {id:'m3',ad:'Ücret teklifi (3 seçenek)',kat:'Teklif',metin:'{ad} Bey/Hanım, bilgileriniz için teşekkürler. Size üç seçenek sunuyoruz:\n1) Mevcut durum raporu: {fiyat_rapor} TL\n2) Rapor + belge analizi: {fiyat_belge} TL\n3) Avukat ile fiziki takip: {fiyat_avukat} TL\nSeçiminizi yazmanız yeterli; ödeme bağlantısını hemen iletiriz.'},
 {id:'m4',ad:'Belge listesi talebi',kat:'Belge',metin:'Raporun doğru hazırlanması için şu belgeleri yükleyebilirsiniz: ödeme emri, varsa protokol/ibraname, borç dökümü ve dekontlar. Fotoğraf yeterlidir.'},
 {id:'m5',ad:'Takip — 3 gün',kat:'Takip',metin:'{ad} Bey/Hanım, formunuzu yarım bıraktığınızı fark ettik. Kaldığınız yerden devam etmek ister misiniz? {form_baglantisi}'},
 {id:'m6',ad:'Takip — 7 gün (teklif)',kat:'Takip',metin:'{ad} Bey/Hanım, size ilettiğimiz teklif hakkında aklınıza takılan bir şey var mı? Alacaklı tarafla süreci erken başlatmak müzakere gücünüzü artırır.'},
 {id:'m7',ad:'Ödeme hatırlatma',kat:'Ödeme',metin:'{ad} Bey/Hanım, seçtiğiniz hizmetin ödeme bağlantısı hâlâ geçerli. Ödemeniz ulaştığında raporunuzu hazırlamaya başlıyoruz.'},
 {id:'m8',ad:'Rapor hazır',kat:'Rapor',metin:'{ad} Bey/Hanım, mevcut durum raporunuz avukat onayından geçti ve dosyanıza eklendi. Birlikte inceleyelim mi?'},
 {id:'m9',ad:'Randevu önerisi',kat:'Görüşme',metin:'Avukatımızla kısa bir görüşme ayarlayabiliriz. Size uygun gün ve saat aralığını yazar mısınız?'},
 {id:'m10',ad:'KVKK bilgilendirme',kat:'Hukuki',metin:'Kişisel verileriniz yalnızca borç müzakere sürecinin yürütülmesi amacıyla işlenir. Aydınlatma metnine formun sonunda ulaşabilirsiniz; dilediğiniz zaman onayınızı geri çekebilirsiniz.'}];

const OTO=[
 {id:'o1',ad:'İlk mesaja karşılama',kosul:'Yeni kişi, mesai içi veya dışı',aksiyon:'Karşılama şablonu + form bağlantısı gönder',aktif:true,kanal:'Tüm kanallar'},
 {id:'o2',ad:'Fiyat sorusu',kosul:'Mesajda "ücret / fiyat / kaç para" geçiyor',aksiyon:'Formu doldurunca teklif iletileceğini söyle',aktif:true,kanal:'Tüm kanallar'},
 {id:'o3',ad:'Mesai dışı yanıt',kosul:'18:00 – 09:00 ve hafta sonu',aksiyon:'"Yarın ilk iş dönüş yapılır" + form bağlantısı',aktif:true,kanal:'WhatsApp, Instagram, Facebook'},
 {id:'o4',ad:'Form yarım kaldı',kosul:'Form 3 gün içinde tamamlanmadı',aksiyon:'Takip 3 gün şablonu',aktif:true,kanal:'Kayıtlı danışanlar'},
 {id:'o5',ad:'Belge sorusu',kosul:'Mesajda "ibraname / protokol / belge" geçiyor',aksiyon:'Belge listesi şablonu gönder',aktif:false,kanal:'Tüm kanallar'}];

/* Belge arşivi (akıllı öğrenme için geçmiş belgeler) */
function arsivUret(){
 const turler=['Protokol','İbraname','Ödeme planı','Yapılandırma protokolü'];
 const bt=[['Kredi kartı',52,10],['İhtiyaç kredisi',44,9],['Kredili mevduat hesabı (KMH)',55,9],['Taşıt kredisi',27,8],['Konut kredisi',16,6]];
 const arr=[];
 for(let i=0;i<412;i++){
  const b=wpick([[bt[0],50],[bt[1],28],[bt[2],9],[bt[3],8],[bt[4],5]]);
  const tutar=Math.round(rnd(18,640)*1000/500)*500;
  const indirim=Math.max(5,Math.min(78,Math.round(b[1]+(R()-.5)*2*b[2]*1.6+(tutar>300000?-4:3))));
  const vade=wpick([[1,30],[6,12],[12,18],[18,10],[24,16],[36,10],[48,4]]);
  arr.push({id:'A-'+String(i+1).padStart(4,'0'),tur:pick(turler),sirket:pick(COMP),borcTur:b[0],tutar,indirim,vade,tarih:NOW-rnd(10,1100)*DAY,
   not:vade===1?'Peşin kapama':vade+' ay taksit'});
 }
 return arr;
}

const BELGE_ORNEK=[
 {id:'d1',ad:'Taksitlendirme Protokolü — ABC Varlık Yönetim',tur:'Protokol',sayfa:4,boyut:'1,2 MB',tarih:NOW-12*DAY,
  par:[
  {m:'TARAFLAR: ABC Varlık Yönetim A.Ş. (Alacaklı) ile Hakan Y. (Borçlu) arasında işbu protokol düzenlenmiştir.',r:null},
  {m:'MADDE 1 — Borç: Borçlunun kredi kartı ve ihtiyaç kredisinden devralınan toplam alacak 184.500,00 TL olup, taraflar 24 ay vadeli yapılandırmada %48 indirim uygulanarak 95.940,00 TL üzerinden anlaşmıştır.',r:'ok',b:'Borç ve indirim net yazılmış',n:'Toplam borç, indirim oranı ve ödenecek tutar açıkça belirtilmiş.'},
  {m:'MADDE 2 — Ödeme: Ödeme, her ayın 5\'inde 3.997,50 TL tutarındaki 24 eşit taksitle yapılır. Faiz işletilmez.',r:'ok',b:'Faizsiz 24 taksit',n:'Taksit tutarı x 24 = ödenecek tutarla uyumlu.'},
  {m:'MADDE 3 — Temerrüt: Borçlunun iki taksiti zamanında ödememesi halinde indirim hükümsüz kalır, kalan borç tamamen muaccel olur ve ilk günden itibaren faiz işletilir.',r:'hi',b:'Ağır temerrüt hükmü',n:'İki taksit gecikmesinde indirimin tamamen kalkması orantısız. Tolerans süresi ve ihtar şartı eklenmesi önerilir.'},
  {m:'MADDE 4 — Masraflar: Takip masrafları, vekalet ücreti ve harçlar borçlu tarafından ayrıca ödenir.',r:'mid',b:'Masraf kalemleri açık değil',n:'Masraf tutarı belirtilmemiş; toplam ödenecek tutara dahil edilmesi pazarlık konusu yapılabilir.'},
  {m:'MADDE 5 — Haciz ve ibra: Son taksitin ödenmesinden itibaren 30 gün içinde haciz şerhleri kaldırılır ve ibraname verilir.',r:'mid',b:'Haciz kaldırma 30 gün sonra',n:'Son taksitten sonra 30 günlük bekleme süresi uzun; 7-10 gün hedeflenebilir. İbraname örneği protokole eklenmeli.'},
  {m:'MADDE 6 — Yetki: İhtilaflarda borçlunun yerleşim yeri mahkemeleri ve icra daireleri yetkilidir.',r:'ok',b:'Yetki borçlu lehine',n:'Standart ve borçlu lehine yetki maddesi.'}],
  cik:{taraflar:'ABC Varlık Yönetim A.Ş. / Hakan Y.',tutar:184500,indirim:48,odenecek:95940,vade:24,taksit:3997.5,faiz:'Yok',imza:'Her iki taraf imzalı',tarih:'12 gün önce'},
  benzer:[['A-0123',91],['A-0045',86],['A-0277',82],['A-0310',78]]},
 {id:'d2',ad:'İbraname — Delta Varlık Yönetim',tur:'İbraname',sayfa:1,boyut:'310 KB',tarih:NOW-40*DAY,
  par:[
  {m:'Delta Varlık Yönetim A.Ş., Ayşe D. adına kayıtlı ihtiyaç kredisi alacağının 62.000,00 TL\'lik kısmının peşin 31.000,00 TL ödeme ile tamamen tasfiye edildiğini beyan eder.',r:'ok',b:'Peşin kapama %50',n:'Tutarlar tutarlı; tasfiye açık.'},
  {m:'Alacaklı, işbu ödemeden sonra borçludan hiçbir adla alacak talebinde bulunmayacağını, icra dosyasındaki haciz şerhlerinin 7 gün içinde kaldırılacağını kabul ve taahhüt eder.',r:'ok',b:'Haciz fekki 7 gün',n:'Kısa ve borçlu lehine süre.'},
  {m:'Bu ibraname, ödemenin banka kayıtlarında görülmesi halinde geçerlilik kazanır.',r:'mid',b:'Geçerlilik koşulu',n:'Dekont tarihi ve ibraname tarihi birlikte saklanmalı.'}],
  cik:{taraflar:'Delta Varlık Yönetim A.Ş. / Ayşe D.',tutar:62000,indirim:50,odenecek:31000,vade:1,taksit:31000,faiz:'Yok',imza:'Alacaklı imzalı',tarih:'40 gün önce'},benzer:[['A-0201',88],['A-0098',80],['A-0332',74]]},
 {id:'d3',ad:'Yapılandırma Protokolü — Kuzey Varlık',tur:'Protokol',sayfa:5,boyut:'1,6 MB',tarih:NOW-70*DAY,
  par:[
  {m:'Kuzey Varlık Yönetimi A.Ş. ile borçlu arasında 240.000,00 TL tutarındaki ihtiyaç kredisi alacağı için %35 indirimli 156.000,00 TL üzerinden 36 ay vadeli ödeme planı yapılmıştır.',r:'ok',b:'%35 indirim, 36 ay',n:'Piyasa ortalamasının biraz altında indirim; pazarlık payı olabilir.'},
  {m:'Kalan borca yıllık %18 oranında vade farkı uygulanır.',r:'hi',b:'Vade farkı',n:'Yapılandırmalarda faiz genellikle sıfırdır. %18 vade farkı toplam yükü yaklaşık 40.000 TL artırır.'},
  {m:'Alacaklı dilediği zaman protokolü tek taraflı feshetme hakkını saklı tutar.',r:'hi',b:'Tek taraflı fesih',n:'Borçlu için güvence yok. Fesih için haklı sebep ve süre şartı eklenmeli.'},
  {m:'Ödemeler alacaklının belirleyeceği banka hesabına yapılır, dekont aranmaz.',r:'mid',b:'Dekont güvencesi yok',n:'Her ödemenin yazılı teyidi talep edilmeli.'}],
  cik:{taraflar:'Kuzey Varlık Yönetimi A.Ş. / Borçlu',tutar:240000,indirim:35,odenecek:156000,vade:36,taksit:4333,faiz:'%18 yıllık vade farkı',imza:'Borçlu imzalı, alacaklı imzası eksik',tarih:'70 gün önce'},benzer:[['A-0377',84],['A-0150',79],['A-0021',72]]},
 {id:'d4',ad:'Ödeme Planı Mutabakatı — Mavi Anka',tur:'Ödeme planı',sayfa:2,boyut:'640 KB',tarih:NOW-22*DAY,
  par:[
  {m:'KMH hesabından devralınan 48.200,00 TL borç için 12 ay vadeli, %55 indirimli ödeme planı: toplam 21.690,00 TL.',r:'ok',b:'%55 indirim',n:'Piyasa ortalamasının üzerinde, güçlü bir sonuç.'},
  {m:'Her taksit gecikmesinde aylık %3 gecikme faizi uygulanır.',r:'mid',b:'Gecikme faizi',n:'Aylık %3 yüksek; yasal sınırlarla karşılaştırılmalı.'},
  {m:'Ödemenin tamamlanması halinde alacaklı borçluyu ibra eder.',r:'ok',b:'İbra hükmü',n:'Net ibra maddesi mevcut.'}],
  cik:{taraflar:'Mavi Anka Varlık Yönetim / Borçlu',tutar:48200,indirim:55,odenecek:21690,vade:12,taksit:1807.5,faiz:'Gecikmede aylık %3',imza:'Her iki taraf imzalı',tarih:'22 gün önce'},benzer:[['A-0189',90],['A-0402',81]]},
 {id:'d5',ad:'Borç Devir (Temlik) Bildirimi — Orion Alacak',tur:'Temlik ihbarı',sayfa:1,boyut:'220 KB',tarih:NOW-5*DAY,
  par:[
  {m:'Banka tarafından devredilen alacağın Orion Alacak Yönetim A.Ş.\'ye temlik edildiği, ödemelerin bundan sonra yeni alacaklıya yapılacağı bildirilir.',r:'mid',b:'Temlik tarihi belirsiz',n:'Devir tarihi yazılmamış; zamanaşımı hesabı için temlik tarihi ve asıl alacak dökümü talep edilmeli.'},
  {m:'Güncel borç bakiyesi 133.870,00 TL\'dir.',r:'hi',b:'Döküm yok',n:'Anapara, faiz ve masraf ayrımı yok. Borç dökümü istenmeden herhangi bir ödeme yapılmamalı.'}],
  cik:{taraflar:'Orion Alacak Yönetim A.Ş. / Borçlu',tutar:133870,indirim:0,odenecek:133870,vade:0,taksit:0,faiz:'Belirtilmemiş',imza:'Bildirim, imza yok',tarih:'5 gün önce'},benzer:[['A-0266',77],['A-0014',70]]},
 {id:'d6',ad:'Sulh ve Haciz Fekki Taahhüdü — Zeytin Varlık',tur:'Taahhüt',sayfa:2,boyut:'530 KB',tarih:NOW-31*DAY,
  par:[
  {m:'Borçlu 75.000,00 TL tutarındaki alacağı 18 ayda ödemeyi, alacaklı ise ilk üç taksitten sonra maaş haczini kaldırmayı kabul eder.',r:'ok',b:'Erken haciz kaldırma',n:'Üç taksitten sonra haczin kalkması borçlu lehine güçlü bir şart.'},
  {m:'Taksitlerin aksaması halinde haciz yeniden uygulanır; alacaklıya uyarı ve 10 günlük süre verilir.',r:'ok',b:'Uyarı ve süre',n:'Dengeli temerrüt hükmü.'},
  {m:'Protokol bedeli, takip masraflarını ve vekalet ücretini kapsar.',r:'ok',b:'Masraflar dahil',n:'Ek ödeme çıkmayacak.'}],
  cik:{taraflar:'Zeytin Varlık Yönetim A.Ş. / Borçlu',tutar:75000,indirim:40,odenecek:45000,vade:18,taksit:2500,faiz:'Yok',imza:'Her iki taraf imzalı',tarih:'31 gün önce'},benzer:[['A-0156',83],['A-0300',76]]}];

const SEGMENTLER=[
 {id:'sg1',ad:'Teklif gönderildi, 7 gündür cevap yok'},{id:'sg2',ad:'Form yarım kaldı (3+ gün)'},{id:'sg3',ad:'Ödeme bekleniyor'},
 {id:'sg4',ad:'Rapor teslim edildi, 14+ gün'},{id:'sg5',ad:'30 gündür temas yok (tümü)'}];
const KAMPANYALAR=[
 {id:'k1',ad:'Teklif sonrası 7 gün takibi',segment:'sg1',kanal:['WhatsApp'],sablon:'m6',tip:'Periyodik',zaman:'Her gün 11:00',durum:'Aktif',gonderilen:148,yanit:41,optin:'Açık rıza kayıtlı kişilere'},
 {id:'k2',ad:'Yarım kalan form hatırlatması',segment:'sg2',kanal:['WhatsApp','Instagram'],sablon:'m5',tip:'Periyodik',zaman:'3. gün, 10:30',durum:'Aktif',gonderilen:212,yanit:96,optin:'Açık rıza kayıtlı kişilere'},
 {id:'k3',ad:'Ödeme bağlantısı hatırlatma',segment:'sg3',kanal:['WhatsApp'],sablon:'m7',tip:'Tek seferlik',zaman:'Pazartesi 10:00',durum:'Zamanlandı',gonderilen:0,yanit:0,optin:'Açık rıza kayıtlı kişilere'},
 {id:'k4',ad:'Eski adaylara bilgilendirme',segment:'sg5',kanal:['WhatsApp'],sablon:'m10',tip:'Aylık',zaman:'Ayın 1\'i, 14:00',durum:'Duraklatıldı',gonderilen:312,yanit:27,optin:'Yalnızca "bilgi almak istiyorum" diyenlere'}];

const DEFAULT={v:1,clients:dagit(),sablonlar:SABLONLAR,oto:OTO,staff:STAFF,sorular:QUESTIONS,
 fiyat:{rapor:1490,rapor_belge:3490,avukat:7500},kampanyalar:KAMPANYALAR,belgeKalem:BELGE_ORNEK,
 kvkk:'Kişisel verileriniz; borç müzakere sürecinin yürütülmesi, tarafınıza teklif sunulması ve hizmetin ifası amacıyla, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında işlenir. Verileriniz yetkisiz kişilerle paylaşılmaz; dilediğiniz zaman silinmesini veya onayı geri çekmeyi talep edebilirsiniz. (Örnek metin; kendi aydınlatma metniniz ile değiştirilir.)',
 firma:'Örnek Hukuk Bürosu'};
DEFAULT.mesajlar=mesajlar(DEFAULT.clients);

const KEY='uzlasi_demo_v1';
let DB;
try{DB=JSON.parse(localStorage.getItem(KEY));}catch(e){DB=null}
if(!DB||DB.v!==1)DB=DEFAULT;
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function reset(){try{localStorage.removeItem(KEY)}catch(e){};location.reload()}
window.UZ={DB:()=>DB,save,reset,DAY,HOUR,MIN,NOW,STAGES,CHANNELS,SERVICES,COMP,arsiv:arsivUret(),R,rnd,pick,
 setDB:d=>{DB=d;save()}};
})();
