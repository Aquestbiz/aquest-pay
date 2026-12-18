/* AQUEST PAY — Stage 2: Supabase Auth + merchant workspace. */
const CONFIG = window.AQUEST_PAY_CONFIG || {};
const supabaseClient = window.supabase?.createClient && CONFIG.supabaseUrl && CONFIG.supabasePublishableKey
  ? window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    })
  : null;

const appState = {
  route: 'login',
  user: null,
  merchant: null,
  role: null,
  transactions: [],
  authMode: 'login',
  busy: false
};
const money = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n||0));
const pageNames = {dashboard:'Overview',transactions:'Transaksi',customers:'Pelanggan',checkout:'Checkout',integration:'Integrasi API',branding:'White-label',settings:'Pengaturan',login:'Masuk',merchantSetup:'Profil merchant'};
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const slugify = value => String(value||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const el = (tag,attrs={},children='') => `<${tag} ${Object.entries(attrs).map(([k,v])=>`${k}="${esc(v)}"`).join(' ')}>${children}</${tag}>`;
function heading(title,desc,action=''){return `<div class="page-heading"><div><div class="eyebrow">AQUEST PAY / WORKSPACE</div><h1>${title}</h1><p>${desc}</p></div>${action}</div>`}
function stat(label,value,note,icon){return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></article>`}
function statusLabel(status){return ({succeeded:'Berhasil',success:'Berhasil',pending:'Menunggu',processing:'Diproses',failed:'Gagal',expired:'Kedaluwarsa',refunded:'Dikembalikan'})[status]||status||'—'}
function transactionRows(items=appState.transactions){
  if(!items.length) return '<tr><td colspan="6" class="muted" style="text-align:center;padding:28px">Belum ada transaksi pada merchant ini.</td></tr>';
  return items.map(t=>`<tr><td><b>${esc(t.id.slice(0,12))}</b></td><td>${esc(t.description||t.external_reference||'—')}</td><td>${new Date(t.created_at).toLocaleString('id-ID')}</td><td><b>${money(t.amount)}</b></td><td>${esc(t.payment_method||'—')}</td><td><span class="status ${t.status==='succeeded'?'success':t.status==='failed'||t.status==='expired'?'failed':'pending'}">${statusLabel(t.status)}</span></td></tr>`).join('');
}
function transactionsTable(items=appState.transactions){return `<div class="table-scroll"><table><thead><tr><th>ID TRANSAKSI</th><th>REFERENSI / DESKRIPSI</th><th>TANGGAL</th><th>NOMINAL</th><th>METODE</th><th>STATUS</th></tr></thead><tbody>${transactionRows(items)}</tbody></table></div>`}
function dashboard(){
  const successful=appState.transactions.filter(t=>t.status==='succeeded');
  const volume=successful.reduce((sum,t)=>sum+Number(t.amount||0),0);
  const pending=appState.transactions.filter(t=>['pending','processing'].includes(t.status)).length;
  return `${heading('Selamat datang, '+esc(appState.merchant?.name||'Merchant'),'Pantau aktivitas pembayaran merchant Anda.',`<button class="btn btn-dark" data-action="new-invoice">＋ Buat invoice</button>`)}
  <div class="stats-grid">${stat('Total transaksi',String(appState.transactions.length),'Data transaksi dari database','↔')}${stat('Volume berhasil',money(volume),'Akumulasi transaksi berhasil','◈')}${stat('Pembayaran berhasil',String(successful.length),'Status berhasil dari database','✓')}${stat('Menunggu pembayaran',String(pending),'Pending atau sedang diproses','◷')}</div>
  <section class="panel table-panel"><div class="panel-head"><div><h2>Transaksi terbaru</h2><p>Data aktual dari database merchant aktif</p></div><a class="text-link" href="#transactions">Lihat semua →</a></div>${transactionsTable(appState.transactions.slice(0,6))}</section>
  <section class="panel" style="margin-top:16px"><div class="panel-head"><div><h2>Status workspace</h2><p>Lingkungan pengembangan AQUEST PAY</p></div><span class="status success">TERHUBUNG</span></div><div class="settings-row"><div><b>${esc(appState.merchant?.name)}</b><small>Merchant: ${esc(appState.merchant?.slug)} · Peran: ${esc(appState.role)}</small></div><span class="status pending">SANDBOX</span></div><p class="muted" style="font-size:10px;margin:12px 0 0">Belum ada payment provider yang memproses dana. Angka transaksi akan tetap nol sampai data transaksi sandbox dibuat melalui backend yang aman.</p></section>`;
}
function transactionPage(){return `${heading('Transaksi','Data transaksi yang dapat diakses oleh merchant aktif.')}<section class="panel table-panel">${transactionsTable()}</section>`}
function customersPage(){return `${heading('Pelanggan','Data pelanggan akan tersedia setelah modul invoice dan pembayaran dibangun.')}<section class="panel"><div class="empty-state"><div style="font-size:28px;margin-bottom:9px">♙</div><b>Belum ada data pelanggan</b><p>Modul pelanggan belum diaktifkan.</p></div></section>`}
function checkoutPage(){return `${heading('Checkout','Pratinjau alur checkout AQUEST PAY.')}<div class="checkout-shell"><div class="checkout-head"><div class="brand"><span class="brand-mark">A</span><span><strong>AQUEST <em>PAY</em></strong><small>SECURE CHECKOUT</small></span></div></div><div class="checkout-body"><div class="eyebrow">CHECKOUT SANDBOX</div><h2 style="font:700 16px Manrope;margin:8px 0">Checkout belum diaktifkan</h2><div class="muted" style="font-size:10px">Merchant: ${esc(appState.merchant?.name)}</div><div class="notice">Halaman ini hanya pratinjau. AQUEST PAY belum terhubung ke payment service provider. Tidak ada QR pembayaran aktif dan tidak ada dana yang dapat diproses.</div><button class="btn btn-outline" style="width:100%" disabled>Provider belum terhubung</button></div></div>`}
function integrationPage(){return `${heading('Integrasi API','Dokumentasi integrasi merchant akan diaktifkan setelah API backend siap.')}<div class="form-card"><div class="eyebrow">API ENVIRONMENT</div><h2 style="font:700 16px Manrope">Sandbox API</h2><div class="notice">API key belum diterbitkan. Jangan gunakan key contoh atau kredensial yang ditulis di frontend untuk mengakses transaksi.</div><pre class="code-box">POST /v1/invoices\nAuthorization: Bearer YOUR_TEST_SECRET\nIdempotency-Key: unique-order-key\n\n{\n  "external_id": "ORDER-001",\n  "amount": 150000,\n  "currency": "IDR"\n}</pre></div>`}
function brandingPage(){return `${heading('White-label','Pratinjau identitas checkout merchant.')}<div class="form-card"><div class="field"><label>Nama brand</label><input id="brandName" value="${esc(appState.merchant?.name||'')}" /></div><div class="field"><label>Warna utama</label><input id="brandColor" type="color" value="#c8a96b" style="height:40px;padding:4px" /></div><div class="notice">Penyimpanan konfigurasi brand, verifikasi domain, dan sertifikat TLS belum diaktifkan.</div><button class="btn btn-outline" data-action="save-brand">Simpan pratinjau lokal</button></div>`}
function settingsPage(){return `${heading('Pengaturan','Informasi akun dan status koneksi workspace.')}<div class="form-card"><div class="settings-row"><div><b>Akun</b><small>${esc(appState.user?.email)}</small></div><span class="status success">TERAUTENTIKASI</span></div><div class="settings-row"><div><b>Merchant</b><small>${esc(appState.merchant?.name)} (${esc(appState.merchant?.slug)})</small></div><span class="status success">TERHUBUNG</span></div><div class="settings-row"><div><b>Database</b><small>Supabase PostgreSQL · Region Singapore</small></div><span class="status success">TERHUBUNG</span></div><div class="settings-row"><div><b>Payment provider</b><small>Belum ada provider yang dihubungkan</small></div><span class="status pending">BELUM TERHUBUNG</span></div><button class="btn btn-outline" style="margin-top:18px" data-action="signout">Keluar dari akun</button></div>`}
function authPage(){
  const register=appState.authMode==='register';
  return `<div class="login-layout"><div class="login-card"><div class="brand"><span class="brand-mark">A</span><span><strong>AQUEST <em>PAY</em></strong><small>BY AQUEST TECH</small></span></div><div class="eyebrow">MERCHANT PORTAL</div><h1>${register?'Daftar merchant':'Selamat datang'}</h1><p>${register?'Buat akun dan mulai siapkan workspace merchant sandbox.':'Masuk untuk mengelola workspace pembayaran Anda.'}</p>
  ${register?`<form id="registerForm"><div class="field"><label>Nama bisnis / merchant</label><input name="merchantName" placeholder="Contoh: AQUEST TECH" required minlength="2" maxlength="120"></div><div class="field"><label>Slug merchant</label><input name="merchantSlug" id="merchantSlug" placeholder="aquest-tech" required pattern="[a-z0-9][a-z0-9-]{1,58}[a-z0-9]" minlength="3" maxlength="60"><small class="field-hint">URL identitas unik, huruf kecil, angka, dan tanda hubung.</small></div><div class="field"><label>Alamat email</label><input name="email" type="email" placeholder="nama@bisnis.com" required autocomplete="email"></div><div class="field"><label>Password</label><input name="password" type="password" placeholder="Minimal 8 karakter" required minlength="8" autocomplete="new-password"></div><button class="btn btn-dark" style="width:100%" type="submit">Daftar merchant</button></form>`:`<form id="loginForm"><div class="field"><label>Alamat email</label><input name="email" type="email" placeholder="nama@bisnis.com" required autocomplete="email"></div><div class="field"><label>Password</label><input name="password" type="password" placeholder="Password akun" required minlength="8" autocomplete="current-password"></div><button class="btn btn-dark" style="width:100%" type="submit">Masuk ke dashboard</button></form>`}
  <button class="btn btn-outline auth-switch" style="width:100%;margin-top:10px" data-action="switch-auth">${register?'Sudah punya akun? Masuk':'Belum punya akun? Daftar merchant'}</button><div class="notice">Mode sandbox. Pendaftaran membuat akun autentikasi dan workspace merchant. Belum ada pembayaran atau pemindahan dana nyata.</div></div></div>`;
}
function merchantSetupPage(){return `${heading('Lengkapi merchant','Akun Anda sudah aktif. Buat workspace merchant untuk mulai menggunakan AQUEST PAY.')}<div class="form-card"><form id="merchantForm"><div class="field"><label>Nama bisnis / merchant</label><input name="merchantName" required minlength="2" maxlength="120" placeholder="Nama bisnis Anda"></div><div class="field"><label>Slug merchant</label><input name="merchantSlug" id="setupSlug" required pattern="[a-z0-9][a-z0-9-]{1,58}[a-z0-9]" minlength="3" maxlength="60" placeholder="nama-bisnis"><small class="field-hint">Slug harus unik dan menggunakan huruf kecil, angka, atau tanda hubung.</small></div><button class="btn btn-dark" type="submit">Buat workspace merchant</button></form></div>`}
const views={dashboard,transactions:transactionPage,customers:customersPage,checkout:checkoutPage,integration:integrationPage,branding:brandingPage,settings:settingsPage};
function toast(message){const t=document.getElementById('toast');t.textContent=message;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),3200)}
function setBusy(value){appState.busy=value;document.querySelectorAll('form button[type="submit"]').forEach(b=>{if(!b.dataset.original)b.dataset.original=b.textContent;b.disabled=value;b.textContent=value?'Memproses…':b.dataset.original})}
function render(){
  const page=document.getElementById('pageContent');
  if(!supabaseClient){page.innerHTML='<div class="notice">Konfigurasi Supabase belum tersedia. Periksa assets/js/config.js.</div>';return;}
  if(!appState.user){appState.route='login';document.getElementById('app').classList.add('auth-mode');page.innerHTML=authPage();document.getElementById('pageCrumb').textContent='Masuk';document.querySelectorAll('.nav-link[data-route]').forEach(a=>a.classList.remove('active'));document.getElementById('sidebar').style.display='none';document.getElementById('profileButton').style.display='none';document.getElementById('menuButton').style.display='none';return;}
  document.getElementById('app').classList.remove('auth-mode');document.getElementById('sidebar').style.display='flex';document.getElementById('profileButton').style.display='flex';document.getElementById('menuButton').style.display='';
  if(!appState.merchant){appState.route='merchantSetup';page.innerHTML=merchantSetupPage();document.getElementById('pageCrumb').textContent='Profil merchant';document.querySelectorAll('.nav-link[data-route]').forEach(a=>a.classList.remove('active'));return;}
  const route=views[appState.route]?appState.route:'dashboard';appState.route=route;page.innerHTML=views[route]();document.getElementById('pageCrumb').textContent=pageNames[route]||'Overview';document.querySelectorAll('.nav-link[data-route]').forEach(a=>a.classList.toggle('active',a.dataset.route===route));document.title=`${pageNames[route]||'Overview'} — AQUEST PAY`;document.getElementById('sidebar').classList.remove('open');
  const profile=document.querySelector('#profileButton b');if(profile)profile.textContent=(appState.merchant.name||'MERCHANT').toUpperCase();
  const sub=document.querySelector('#profileButton small');if(sub)sub.textContent=appState.user.email||'Merchant';
}
async function loadWorkspace(user){
  appState.user=user;
  const {data,error}=await supabaseClient.from('merchant_memberships').select('merchant_id,role,merchants(id,name,slug,status,plan)').eq('user_id',user.id);
  if(error){console.error(error);toast('Gagal memuat workspace: '+error.message);appState.merchant=null;render();return;}
  const membership=(data||[]).find(x=>x.merchants);
  if(!membership){appState.merchant=null;appState.transactions=[];appState.route='merchantSetup';render();return;}
  appState.merchant=membership.merchants;appState.role=membership.role;
  const tx=await supabaseClient.from('payment_transactions').select('id,external_reference,amount,currency,status,payment_method,description,created_at').eq('merchant_id',appState.merchant.id).order('created_at',{ascending:false}).limit(50);
  if(tx.error){console.error(tx.error);appState.transactions=[];toast('Workspace aktif, tetapi transaksi belum dapat dimuat.');}
  else appState.transactions=tx.data||[];
  appState.route='dashboard';render();
}
async function createMerchant(name,slug){
  const {data,error}=await supabaseClient.rpc('create_merchant',{p_name:name.trim(),p_slug:slug.trim()});
  if(error)throw error;
  return data;
}
async function handleLogin(form){
  const fd=new FormData(form);setBusy(true);
  try{
    const {data,error}=await supabaseClient.auth.signInWithPassword({email:fd.get('email'),password:fd.get('password')});
    if(error)throw error;
    await loadWorkspace(data.user);
    toast('Berhasil masuk.');
  }catch(error){toast(error.message||'Login gagal.');}
  finally{setBusy(false);}
}
async function handleRegister(form){
  const fd=new FormData(form);setBusy(true);
  try{
    const {data,error}=await supabaseClient.auth.signUp({
      email:fd.get('email'),password:fd.get('password'),
      options:{data:{display_name:String(fd.get('merchantName')).trim()},emailRedirectTo:CONFIG.siteUrl || new URL('./', window.location.href).href}
    });
    if(error)throw error;
    if(data.session&&data.user){
      try{await createMerchant(fd.get('merchantName'),fd.get('merchantSlug'));await loadWorkspace(data.user);toast('Akun dan workspace merchant berhasil dibuat.');}
      catch(err){toast('Akun dibuat, tetapi workspace belum selesai: '+err.message);appState.user=data.user;appState.merchant=null;render();}
    }else{
      toast('Pendaftaran diterima. Periksa email untuk konfirmasi, lalu masuk untuk menyelesaikan workspace merchant.');
      appState.authMode='login';render();
    }
  }catch(error){toast(error.message||'Pendaftaran gagal.');}
  finally{setBusy(false);}
}
async function handleMerchantSetup(form){
  const fd=new FormData(form);setBusy(true);
  try{await createMerchant(fd.get('merchantName'),fd.get('merchantSlug'));await loadWorkspace(appState.user);toast('Workspace merchant berhasil dibuat.');}
  catch(error){toast(error.message||'Gagal membuat workspace.');}
  finally{setBusy(false);}
}
async function signOut(){
  const {error}=await supabaseClient.auth.signOut();
  if(error){toast(error.message);return;}
  appState.user=null;appState.merchant=null;appState.transactions=[];appState.route='login';appState.authMode='login';render();toast('Anda telah keluar.');
}
function navigate(route){
  if(!appState.user){appState.route='login';render();return;}
  if(!appState.merchant){appState.route='merchantSetup';render();return;}
  location.hash=route;appState.route=route;render();
}
window.addEventListener('hashchange',()=>{if(appState.user&&appState.merchant){appState.route=location.hash.slice(1)||'dashboard';render();}});
document.addEventListener('click',e=>{
  const route=e.target.closest('[data-route]');if(route){e.preventDefault();navigate(route.dataset.route);return;}
  const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
  switch(action){
    case'switch-auth':appState.authMode=appState.authMode==='login'?'register':'login';render();break;
    case'new-invoice':navigate('checkout');break;
    case'save-brand':toast('Pratinjau saja. Penyimpanan permanen belum diaktifkan.');break;
    case'signout':signOut();break;
  }
});
document.getElementById('menuButton').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
document.getElementById('profileButton').addEventListener('click',()=>navigate('settings'));
document.addEventListener('submit',e=>{
  if(e.target.id==='loginForm'){e.preventDefault();handleLogin(e.target);}
  if(e.target.id==='registerForm'){e.preventDefault();handleRegister(e.target);}
  if(e.target.id==='merchantForm'){e.preventDefault();handleMerchantSetup(e.target);}
});
document.addEventListener('input',e=>{
  if(e.target.name==='merchantName'&&e.target.form?.elements.merchantSlug&&e.target.form.elements.merchantSlug.dataset.touched!=='true')e.target.form.elements.merchantSlug.value=slugify(e.target.value);
  if(e.target.id==='merchantSlug')e.target.dataset.touched='true';
  if(e.target.id==='setupSlug')e.target.value=slugify(e.target.value);
});
async function initialize(){
  if(!supabaseClient){render();return;}
  render();
  const {data,error}=await supabaseClient.auth.getSession();
  if(error){toast('Gagal memeriksa sesi: '+error.message);return;}
  if(data.session?.user)await loadWorkspace(data.session.user);
  else render();
  supabaseClient.auth.onAuthStateChange((event,session)=>{
    if(event==='SIGNED_OUT'){appState.user=null;appState.merchant=null;appState.transactions=[];appState.route='login';render();}
  });
}
initialize();
