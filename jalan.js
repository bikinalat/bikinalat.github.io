{
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const badan=document.body, peta=$('.peta'), kampung=$('#kampung'), menu=$('.menu'), burger=$('.burger');
const halus=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const lihatan=['kampung',...$$('section[id^="v-"]').map(s=>s.id.slice(2))];
let kini='kampung', cerita='';

// gambar adegan baru diambil waktu dibutuhkan
const muat=bagian=>$$('img[data-src]',bagian).forEach(g=>{g.src=g.dataset.src;g.removeAttribute('data-src')});
const pasang=(bagian,ya)=>{ if(!$('.dua',bagian))return;
  bagian.classList.toggle('beres',ya); $('.satu',bagian).inert=ya; $('.dua',bagian).inert=true;
  if(ya) setTimeout(()=>{$('.dua',bagian).inert=!bagian.classList.contains('beres')},450); };   // jeda: klik dobel jangan langsung kena tombol berikutnya

function buka(nama,awal){
  if(!lihatan.includes(nama)) nama='kampung';
  const dari=kini, bagian=$('#v-'+nama); kini=nama;
  menu.classList.remove('buka'); burger.setAttribute('aria-expanded',false);
  // kamera mendekat ke bangunan yang dipencet
  const t=$(`.peta [data-ke="${nama==='cerita'?'cara-pesan':nama}"]`)||$(`.peta [data-ke="${dari}"]`);
  if(t&&t.offsetParent) peta.style.transformOrigin=`${t.offsetLeft+t.offsetWidth/2}px ${t.offsetTop+t.offsetHeight/2}px`;
  badan.dataset.lihat=nama;
  kampung.inert=nama!=='kampung';
  $$('section[id^="v-"]').forEach(s=>{const ya=s===bagian; s.classList.toggle('tampil',ya); s.inert=!ya});
  if(bagian){ muat(bagian); bagian.scrollTop=0; if(dari!==nama) pasang(bagian,false);
    if(!awal) setTimeout(()=>$('h2',bagian).focus({preventScroll:true}),halus?350:0); }
  if(nama==='cerita'&&cerita){ kotak.value=cerita; cerita=''; simpan(); }
}
const arah=awal=>buka(decodeURIComponent(location.hash.slice(1))||'kampung',awal===true);
addEventListener('hashchange',arah);
addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('#putar').open&&kini!=='kampung') location.hash='kampung' });
burger.addEventListener('click',()=>burger.setAttribute('aria-expanded',menu.classList.toggle('buka')));

$$('.pasang').forEach(b=>b.addEventListener('click',()=>{const s=b.closest('section'); pasang(s,true); setTimeout(()=>$('.dua h2',s).focus({preventScroll:true}),470)}));
$$('.copot').forEach(b=>b.addEventListener('click',()=>{const s=b.closest('section'); pasang(s,false); $('.satu h2',s).focus({preventScroll:true})}));
$$('[data-cerita]').forEach(a=>a.addEventListener('click',()=>{cerita=a.dataset.cerita}));

// form cerita: tulisannya disimpan di browser sendiri, lalu disalin waktu dikirim
const kotak=$('#teks'), kabar=$('.kabar');
const simpan=()=>{try{localStorage.setItem('cerita',kotak.value)}catch{}};
try{kotak.value=localStorage.getItem('cerita')||''}catch{}
kotak.addEventListener('input',simpan);
$('.kirim').addEventListener('click',()=>{
  const isi=kotak.value.trim(); if(!isi) return;
  const gagal=()=>{kotak.select(); kabar.textContent='Tulisannya belum kesalin otomatis. Salin dulu teks di atas, terus tempel di chat.'};
  try{navigator.clipboard.writeText(isi).then(()=>{kabar.textContent='Udah kesalin. Tinggal tempel di chat Instagram.'},gagal)}catch{gagal()}
});

// konten dari Instagram: konten.json berisi jadwal, yang tampil cuma yang jamnya sudah lewat
let konten=[], tampak='', saring='', batas=12;
const layar=$('#putar'), media=$('.media',layar), deret=$('.deret');
const tayang=()=>konten.filter(k=>Date.parse(k.waktu)<=Date.now());
const el=(nama,isi={})=>Object.assign(document.createElement(nama),isi);
function putar(k){
  media.replaceChildren(k.video?el('video',{src:k.video,poster:k.sampul,controls:true,playsInline:true}):el('img',{src:k.sampul,alt:k.judul}));
  layar.classList.toggle('gambarnya',!k.video);
  $('h3',layar).textContent=k.seri||k.judul; $('p',layar).textContent=k.teks||'';
  const seri=k.seri?tayang().filter(x=>x.seri===k.seri).sort((a,b)=>a.part-b.part):[];
  $('.bagian',layar).replaceChildren(...(seri.length>1?seri:[]).map(x=>{const t=el('button',{type:'button',textContent:'Part '+x.part}); t.setAttribute('aria-pressed',x===k); t.addEventListener('click',()=>putar(x)); return t}));
  if(!layar.open) layar.showModal();
  $('video',media)?.play().catch(()=>{});
}
function gambarKonten(){
  const ada=tayang(), kunci=ada.map(k=>k.no)+saring+batas; if(kunci===tampak) return; tampak=kunci;
  const pilih=ada.filter(k=>!saring||k.jenis===saring);
  deret.replaceChildren(...pilih.slice(0,batas).map(k=>{const t=el('button',{type:'button'}); t.setAttribute('aria-label',(k.video?'Putar ':'Buka ')+k.judul); if(k.video) t.className='film';
    t.append(el('img',{src:k.sampul,alt:'',loading:'lazy',width:810,height:1080})); t.addEventListener('click',()=>putar(k)); return t}));
  $('.lagi').hidden=pilih.length<=batas;
  const b=ada[0]; $$('.baru').forEach(t=>{t.hidden=!b; if(b){$('img',t).src=b.sampul; $('b',t).textContent=b.judul}});
  $$('.cerita-video').forEach(t=>t.hidden=!ada.some(k=>k.bangunan===t.dataset.bangunan));
}
async function ambilKonten(){try{const r=await fetch('konten.json',{cache:'no-cache'}); if(r.ok){konten=(await r.json()).sort((a,b)=>Date.parse(b.waktu)-Date.parse(a.waktu)||b.no-a.no); gambarKonten()}}catch{}}
$$('.baru').forEach(t=>t.addEventListener('click',()=>putar(tayang()[0])));
$$('.cerita-video').forEach(t=>t.addEventListener('click',()=>putar(tayang().filter(k=>k.bangunan===t.dataset.bangunan).sort((a,b)=>(a.part||0)-(b.part||0))[0])));
$$('[data-saring]').forEach(t=>t.addEventListener('click',()=>{saring=t.dataset.saring; batas=12; $$('[data-saring]').forEach(x=>x.setAttribute('aria-pressed',x===t)); gambarKonten()}));
$('.lagi').addEventListener('click',()=>{batas+=12; gambarKonten()});
$('.tutup').addEventListener('click',()=>layar.close());
layar.addEventListener('close',()=>media.replaceChildren());
layar.addEventListener('click',e=>{if(e.target===layar) layar.close()});
ambilKonten(); setInterval(gambarKonten,20e3); setInterval(()=>document.hidden||ambilKonten(),10*60e3);

// kampung ikut gerak sedikit waktu mouse digeser
if(halus&&matchMedia('(hover:hover)').matches) addEventListener('pointermove',e=>{
  peta.style.setProperty('--gx',(-(e.clientX/innerWidth-.5)*14).toFixed(1)+'px'); peta.style.setProperty('--gy',(-(e.clientY/innerHeight-.5)*9).toFixed(1)+'px');
});
$$('[data-ke]').forEach(a=>a.addEventListener('pointerenter',()=>muat($('#v-'+a.dataset.ke)),{once:true}));
arah(true);
addEventListener('load',()=>setTimeout(()=>$$('.adegan').forEach(muat),1500));
}
