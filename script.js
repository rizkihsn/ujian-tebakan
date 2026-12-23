const $=id=>document.getElementById(id);
function pmf(n,p,k){let l=0;for(let i=1;i<=k;i++)l+=Math.log((n-k+i)/i);return Math.exp(l+k*Math.log(p)+(n-k)*Math.log1p(-p))}
const jumlah=(n,p,a,b)=>{let s=0;for(let i=a;i<=b;i++)s+=pmf(n,p,i);return s};
const f=x=>x.toFixed(4).replace('.',',');
const num=x=>String(+x.toFixed(4)).replace('.',',');
let hasilSimTerakhir=null;
function buat(){
 const n=+$('n').value,k=+$('k').value,p=prob();
 $('pesan').textContent='';
 if(!Number.isInteger(n)||!Number.isInteger(k)||n<1||n>1000||k<0||k>n||!(p>0&&p<1)){
  $('pesan').textContent='Periksa angka: n 1–1000, k 0 sampai n, p di antara 0 dan 1.';$('hasil').hidden=$('kasus').hidden=true;return}
 $('cerita').textContent=CFG.cerita(n,p,k);
 $('kasus').hidden=false;gambar(Math.min(n,100));hasilSimTerakhir=null;$('hasilSim').textContent='';$('hasilAI').textContent='';$('hasil').hidden=false;tampil(n,p,k);
}
function gambar(n){$('papan').innerHTML=Array.from({length:n},(_,i)=>`<span>${i+1}</span>`).join('')}
function simulasi(){
 const p=prob();let x=0;const el=[...$('papan').children];
 el.forEach((e,i)=>{const kena=Math.random()<p;x+=kena;e.className='';void e.offsetWidth;e.style.animationDelay=i*.05+'s';e.className=kena?'kena':'lolos'});
 hasilSimTerakhir={benar:x,total:el.length};
 $('hasilSim').textContent=CFG.hasil(x,el.length);
}
let data,mode='pmf';
const kartu=(j,v)=>`<div><small>${j}</small><b>${v}</b></div>`;
function tampil(n,p,k){
 let c=0;data=Array.from({length:n+1},(_,i)=>{const x=pmf(n,p,i),sebelum=c;c+=x;return{x,c:Math.min(c,1),g:Math.max(0,1-sebelum)}});
 const d=data[k],v=n*p*(1-p),modus=Math.min(n,Math.floor((n+1)*p));
 $('kartu').innerHTML=kartu(`Eksak P(X = ${k})`,d.x.toFixed(6))+kartu(`Paling banyak P(X ≤ ${k})`,d.c.toFixed(6))+kartu(`Setidaknya P(X ≥ ${k})`,d.g.toFixed(6))+kartu('Mean',num(n*p))+kartu('Varians',num(v))+kartu('Standar deviasi',num(Math.sqrt(v)))+kartu('Modus',modus)+kartu('Kemiringan',num((1-2*p)/Math.sqrt(v)));
 const langkah=[`Parameter: n = ${n}, p = ${num(p)}, k = ${k}, q = 1 − p = ${num(1-p)}.`,`Rumus: ${rumus(n,p,k)}`,`P(X = ${k}) = ${d.x.toFixed(6)}.`,`P(X ≤ ${k}) = jumlah P(X = 0) sampai P(X = ${k}) = ${d.c.toFixed(6)}.`,`P(X ≥ ${k}) = 1 − P(X ≤ ${k-1}) = ${d.g.toFixed(6)}.`];
 $('langkah').innerHTML=langkah.map((t,i)=>`<li style="animation-delay:${i*.25}s">${t}</li>`).join('');
 $('tabel').innerHTML='<tr><th>k</th><th>P(X = k)</th><th>P(X ≤ k)</th><th>P(X ≥ k)</th></tr>'+data.map((r,i)=>`<tr class="${i===k?'pilih':''}"><td>${i}</td><td>${r.x.toFixed(6)}</td><td>${r.c.toFixed(6)}</td><td>${r.g.toFixed(6)}</td></tr>`).join('');
 grafik(mode);animasi();
}
let timer;
function animasi(){
 clearInterval(timer);
 const n=+$('n').value,k=+$('k').value,p=prob(),x=data[k].x;
 let C=1;for(let i=1;i<=k;i++)C=C*(n-k+i)/i;C=Math.round(C);
 $('rumusAnim').innerHTML=`P(X = ${k}) = C(${n},${k}) <em>${num(p)}<sup>${k}</sup></em> <u>${num(1-p)}<sup>${n-k}</sup></u> = <b>${f(x)}</b>`;
 const awal=Math.max(0,Math.min(k-3,n-6)),lihat=data.slice(awal,awal+7),maks=Math.max(...lihat.map(r=>r.x));
 const bagi=Math.min(C,12);
 $('batang').innerHTML=lihat.map((r,j)=>{const i=awal+j;return `<div class="kolom"><span>${f(r.x)}</span><i class="${i===k?'pilih':''}" style="height:${r.x/maks*180}px;animation-delay:${j*.15}s">${i===k?'<s></s>'.repeat(bagi):''}</i><small>${i}</small></div>`}).join('');
 // susunan: posisi mana saja yang berhasil
 const semua=[];(function cari(mulai,pilih){if(semua.length>=bagi||n>12)return;if(pilih.length===k){semua.push(pilih);return}for(let i=mulai;i<n;i++)cari(i+1,[...pilih,i])})(0,[]);
 $('titik').innerHTML=semua.map(a=>`<div>${Array.from({length:n},(_,i)=>`<span class="${a.includes(i)?'ya':''}"></span>`).join('')}</div>`).join('')+(n>12?'<p>Titik ditampilkan untuk n ≤ 12.</p>':C>12?`<p>12 dari ${C} susunan</p>`:'');
 const baris=[...$('titik').querySelectorAll('div')],isi=[...$('batang').querySelectorAll('s')];
 let t=0;timer=setInterval(()=>{baris[t]?.classList.add('tampil');isi[t]?.classList.add('tampil');if(++t>=bagi)clearInterval(timer)},450);
}
function grafik(m){
 mode=m;const k=+$('k').value,maks=m==='pmf'?Math.max(...data.map(r=>r.x)):1;
 $('grafik').innerHTML=data.map((r,i)=>{const y=m==='pmf'?r.x:r.c;return `<i class="${i===k?'pilih':''}" title="k=${i}: ${y.toFixed(6)}" style="height:${y/maks*100}%;animation-delay:${Math.min(i*.04,1.5)}s"></i>`}).join('');
}
function contoh(n,p,k){$('n').value=n;$('p').value=p;$('k').value=k;buat()}
const rumus=(n,p,k)=>`P(X=${k}) = C(${n},${k}) × ${num(p)}^${k} × ${num(1-p)}^${n-k}.`;
async function tanyaAI(){
 const n=+$('n').value,k=+$('k').value,p=prob();
 if(!data||!data[k])return;
 const d=data[k],el=$('hasilAI');
 el.textContent='Sedang membuat rangkuman, studi kasus, dan pertanyaan...';
 try{
  const res=await fetch('/api/ai',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({n,p,k,tepatK:d.x,minimalK:d.g,sim:hasilSimTerakhir})
  });
  const json=await res.json();
  const teks=json.jawaban||json.error||'Gagal memuat jawaban.';
  el.innerHTML=teks
   .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
   .replace(/^---$/gm,'<hr>')
   .replace(/^### (.*)$/gm,'<h3>$1</h3>')
   .replace(/\*\*(.*?)\*\*/g,'<b>$1</b>')
   .replace(/\*(.*?)\*/g,'<i>$1</i>')
   .replace(/\n/g,'<br>');
 }catch(err){
  el.textContent='Gagal terhubung ke server API (/api/ai).';
 }
}
buat();