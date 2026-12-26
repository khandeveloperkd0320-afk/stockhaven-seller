// ---- Loader: a spinner on the button being pressed, while the app works ----
// The button keeps its width and height. The spinner stays until every server request has finished,
// and shows for at least a moment, so a quick tap is still visible.
const BUSY_MIN_MS=400;
// Places where a button is navigation, search or a list row: no loader there
const NO_BUSY='#drawer,#dock,#bellBtn,.switch,.seg,.search,#storeGrid,#dealGrid,#catBrowse,.nc,.ndots,.nmenu,.subchip,.chip';
function busyAllowed(b){return !!b&&!!b.classList&&b.classList.contains('btn')&&!(b.closest&&b.closest(NO_BUSY))}
let pendingReq=0, busyBtn=null, busyAt=0;
function setBusy(b){
  if(!b||b.disabled||b.classList.contains('is-busy'))return;
  if(!String(b.textContent||'').trim())return;   // icon-only buttons (menu, close) keep their own look
  b._nxHTML=b.innerHTML; b._nxStyle=b.getAttribute('style')||'';
  const r=b.getBoundingClientRect?b.getBoundingClientRect():{width:0,height:0};
  b.style.minWidth=r.width+'px'; b.style.minHeight=r.height+'px';
  b.classList.add('is-busy'); b.innerHTML='<span class="nx-spin"></span>';
  busyBtn=b; busyAt=Date.now();
}
function clearBusy(){
  const b=busyBtn; busyBtn=null;
  if(!b||!b.classList||!b.classList.contains('is-busy'))return;
  b.classList.remove('is-busy');
  b.innerHTML=b._nxHTML||''; b.setAttribute('style',b._nxStyle||'');
}
function finishBusy(){
  if(!busyBtn||pendingReq>0)return;
  const wait=Math.max(0,BUSY_MIN_MS-(Date.now()-busyAt));
  setTimeout(()=>{if(pendingReq===0)clearBusy()},wait);
}
// Every server request counts as work in progress
if(typeof NexoraAPI!=='undefined'){
  Object.keys(NexoraAPI).forEach(k=>{
    const f=NexoraAPI[k];if(typeof f!=='function')return;
    NexoraAPI[k]=(...a)=>{
      pendingReq++;
      let r;
      try{r=f(...a)}catch(e){pendingReq--;finishBusy();throw e}
      return Promise.resolve(r).finally(()=>{pendingReq--;finishBusy()});
    };
  });
}
// A press on any text button shows the loader on that button
if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',e=>{
    const b=e.target&&e.target.closest?e.target.closest('button'):null;
    if(!busyAllowed(b))return;
    clearBusy();setBusy(b);setTimeout(finishBusy,0);
  },true);
}

const CATS=['Salon and barber','Beauty parlour','Spa and massage','Nail studio','Makeup artist','Bridal makeup','Tailoring','Fashion boutique','Men clothing','Women clothing','Kids clothing','Unstitched fabric','Shoes','Bags and wallets','Jewelry','Watches','Eyewear','Electronics','Mobile phones','Mobile accessories','Computer and laptops','Gaming','Home appliances','Furniture','Home decor','Kitchen and utensils','Bakery','Cafe','Restaurant','Fast food','Catering','Cloud kitchen','Sweets and mithai','Grocery','Fresh produce','Meat and seafood','Dairy','Organic food','Pharmacy','Dispensary','Herbal and ayurvedic','Supplements','Fitness and gym','Yoga studio','Sports equipment','Books and stationery','Printing','Graphic design','Web development','Software services','Digital marketing','Photography','Videography','Event planning','Wedding planning','Decoration','Florist','Gift shop','Toys','Baby products','Pet shop','Pet care','Veterinary','Car accessories','Car services','Auto parts','Bike and motorcycle','Car rental','Travel agency','Hotel and guest house','Tour operator','Tuition and academy','Online courses','Language classes','Music lessons','Art and crafts','Handicrafts','Handloom','Carpentry','Plumbing','Electrician','Painting','Cleaning services','Laundry','Interior design','Architecture','Legal services','Accounting','Consulting','Freelance writing','Translation','Tutoring','Real estate','Construction materials','Hardware','Paint and tiles','Solar and energy','Tyres','Agriculture','Dairy farm','Poultry','Honey','Dry fruits','Tea and coffee','Spices','Cosmetics','Skincare','Perfume and attar','Hair products','Health and wellness','Clinic','Dental','Optical','Medical supplies','Printing and packaging','Plastic and packaging','Event rental','Photo studio','Other','Car wash','Auto repair','Tyre shop','Bike repair','Driving school','Cake shop','Home tutor','Coaching centre','Dance classes','Gym and fitness','Physiotherapy','Dental clinic','Optician','Pet grooming','Laundry and dry cleaning','Home cleaning','Plumber','Carpenter','Painter','Architect','Video editing','Software development','IT support','Mobile repair','Computer repair','Stationery','Book shop','Toy shop','Vegetables and fruits','Meat shop','Hardware store','Kitchen appliances','Solar installation','Tiles and flooring','Glass work','Welding','Party supplies','Hotel booking','Tax consultant','Shoe repair','Watch repair','Jewellery repair','Embroidery','Calligraphy','Art classes','Crafts','Handmade gifts','Juice bar','Ice cream','Pizza','Biryani house','Bakery supplies','Spice shop','Cosmetics shop','Hair extensions','Henna artist','Eyebrow threading','Waxing studio','Massage therapy','Physio at home','Nursing care','Baby care','Childcare','Elderly care','Tuition centre','Data entry','Virtual assistant','App development','Website design','SEO services','Social media management','Content writing','Copywriting','Ghost writing','Resume writing','Business setup','Courier service','Delivery service','Moving and packers','Ride service','Rent a car','Bicycle rental','Boat rental','Camping gear','Sports goods','Fitness equipment','Bicycle shop','Car detailing','Battery shop','AC repair','Refrigerator repair','Washing machine repair','TV repair','Generator service','Pest control','Water tank cleaning','Interior painting','Carpet cleaning','Curtains and blinds','Upholstery','Laptop shop','Gaming cafe','Printing and flex','Signboards','Advertising','Event lighting','Sound system rental','DJ services','Wedding decor','Bridal dresses','Men shoes','Lingerie','Sportswear','Uniforms','School uniform','Abaya and modest wear','Kurta and tailoring','Embroidered suits','Leather goods','Handbags','Sunglasses','Hair accessories','Perfumes','Herbal products','Lab tests','Home nursing','Ambulance service'];
const DEFAULT_COLOR='#5B3DF5';
const SWATCH=['#5B3DF5','#FF7A59','#0EA5E9','#16A34A','#F59E0B','#111827','#DB2777','#0F766E'];
const PLANS={monthly:[{n:'Starter',p:'1,500',f:['Up to 50 products','Basic store page','Email support','Up to 1 category']},{n:'Gold',p:'3,500',f:['Up to 200 products','Discounts and deals','Priority support','Up to 3 categories']},{n:'Pro',p:'6,000',f:['Unlimited products','Featured in Deals','AI agent support','Up to 5 categories']}],yearly:[{n:'Starter',p:'15,000',f:['Up to 50 products','Basic store page','Email support','Up to 1 category']},{n:'Gold',p:'35,000',f:['Up to 200 products','Discounts and deals','Priority support','Up to 3 categories']},{n:'Pro',p:'60,000',f:['Unlimited products','Featured in Deals','AI agent support','Up to 5 categories']}]};

let dirty=false,pendingRender=false,lastSig='';
var storeUnpushed=false,pushChain=Promise.resolve();
let users=[],stores={},prods={},view='home',mode='shopper',me=null,authMode='login',catPicks=[],queue=[],imgs=[],planType='sub',period='monthly';
let draft=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',2200)}
// Marks form fields red and clears the red as soon as the person edits them
function markBad(ids){
  ids.filter(Boolean).forEach(id=>{
    const el=$(id);if(!el)return;
    el.classList.add('bad');
    el.addEventListener('input',()=>el.classList.remove('bad'),{once:true});
    el.addEventListener('change',()=>el.classList.remove('bad'),{once:true});
  });
  const first=ids.map(i=>$(i)).find(Boolean);if(first)first.scrollIntoView({behavior:'smooth',block:'center'});
}
// ---- Layout and prices: set from the side panel ----
// oneRow: false = two per row, true = one per row. It applies to every list (stores, services, products, deals).
let oneRow=false;
// currency: 'PKR' (default) or 'USDT'. Prices are always saved in PKR; USDT is only how they are shown.
let currency='PKR';
// Placeholder rate: how many PKR make 1 USDT. Change this to the current rate.
const PKR_PER_USDT=280;
const OWN_MSG="You can't place an order for your own services.";
const CART_ICO_W='<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/></svg>';
const VIEW_ICO_GRID='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="5" height="5" rx="1"/><rect x="9.5" y="4" width="5" height="5" rx="1"/><rect x="16" y="4" width="5" height="5" rx="1"/><rect x="3" y="12" width="5" height="5" rx="1"/><rect x="9.5" y="12" width="5" height="5" rx="1"/><rect x="16" y="12" width="5" height="5" rx="1"/></svg>';
const VIEW_ICO_ONE='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/></svg>';
function applyLayout(){document.querySelectorAll('.grid').forEach(g=>g.classList.toggle('one',oneRow));renderDrawerView()}
function toggleLayout(){oneRow=!oneRow;applyLayout()}
// Dark mode: remembered on this phone. The button sits at the bottom of the menu, styled apart from the links.
function applyTheme(){
  let on=false;try{on=localStorage.getItem('nexora_theme')==='dark'}catch(e){}
  document.body.classList.toggle('dark',on);
  const b=$('dDark');if(b)b.textContent=on?'Dark mode: On':'Dark mode: Off';
}
function toggleDark(){
  const on=!document.body.classList.contains('dark');
  try{localStorage.setItem('nexora_theme',on?'dark':'light')}catch(e){}
  applyTheme();
}
function toggleCurrency(){currency=currency==='PKR'?'USDT':'PKR';render();renderDrawerView()}
// Shows an amount (always stored in PKR) in the chosen currency
// Short name shown to customers: $ for USDT, PKR for rupees
function curLabel(c){return c==='USDT'?'$':'PKR'}
function money(n){const v=Number(n)||0;return currency==='USDT'?'$'+(v/PKR_PER_USDT).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'PKR '+Math.round(v).toLocaleString('en-US')}
// Reads a price written as text, such as "1,500"
function pkr(s){return Number(String(s).replace(/,/g,''))||0}
function renderDrawerView(){
  const l=$('dLayout'),c=$('dCur');
  if(l)l.innerHTML=`<span class="vico">${oneRow?VIEW_ICO_ONE:VIEW_ICO_GRID}</span><span><b>${oneRow?'One per row':'Two per row'}</b><small>Tap to change all lists</small></span>`;
  if(c)c.innerHTML=`<span class="vico cur">${curLabel(currency)}</span><span><b>Prices: ${curLabel(currency)}</b><small>Tap to show in ${curLabel(currency==='PKR'?'USDT':'PKR')}</small></span>`;
}

function fileUrl(f){return new Promise(r=>{if(!f)return r('');const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)})}

// ---- Adjustable store pictures: the person moves and zooms the picture, then taps OK ----
// The background is cropped to a wide banner and the logo to a square, before they are saved.
const PIC={
  bg:{label:'Background',aspect:16/7,out:[1200,525],type:'image/jpeg'},
  logo:{label:'Logo',aspect:1,out:[512,512],type:'image/png'}
};
let createPics={bg:'',logo:''};
// Reads the chosen file, then opens the adjust screen. Nothing is saved until OK.
// iPhone photos are often HEIC. Browsers other than Safari cannot show them, so they are converted to JPEG first.
function isHeic(f){return /\.(heic|heif)$/i.test(f.name||'')||/heic|heif/i.test(f.type||'')}
var heicReady=null;
function heicToJpeg(f){
  return new Promise((resolve,reject)=>{
    const convert=()=>{
      if(!window.heic2any){reject(new Error('the HEIC converter did not load'));return}
      window.heic2any({blob:f,toType:'image/jpeg',quality:0.9})
        .then(r=>resolve(Array.isArray(r)?r[0]:r))
        .catch(()=>reject(new Error('this HEIC photo could not be converted. Try a JPEG photo.')));
    };
    if(window.heic2any)return convert();
    if(!heicReady){
      heicReady=new Promise((ok,fail)=>{
        const s=document.createElement('script');
        s.src='https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
        s.onload=ok;s.onerror=()=>fail(new Error('the HEIC converter needs an internet connection'));
        document.head.appendChild(s);
      });
    }
    heicReady.then(convert).catch(reject);
  });
}
function pickPicture(e,kind,onDone){
  const f=e.target.files&&e.target.files[0];
  e.target.value='';
  if(!f)return;
  const ready=isHeic(f)?heicToJpeg(f).then(b=>fileUrl(b)):fileUrl(f);
  ready.then(src=>{
    const img=new Image();
    img.onload=()=>openCropper(img,kind,onDone);
    img.onerror=()=>toast('That picture could not be opened. Try another file.');
    img.src=src;
  }).catch(err=>toast(err.message||'That picture could not be opened.'));
}
function openCropper(img,kind,onDone){
  const P=PIC[kind];
  const W=Math.max(200,Math.min(340,window.innerWidth-70));
  const H=Math.round(W/P.aspect);
  const nw=img.naturalWidth,nh=img.naturalHeight;
  const base=Math.max(W/nw,H/nh);          // scale at which the picture fills the frame
  const st={z:1,x:0,y:0};                   // zoom, and picture offset inside the frame
  const size=()=>({dw:nw*base*st.z,dh:nh*base*st.z});
  const clamp=()=>{const {dw,dh}=size();st.x=Math.min(0,Math.max(W-dw,st.x));st.y=Math.min(0,Math.max(H-dh,st.y))};
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Adjust '+P.label.toLowerCase(),'Drag to move, use the slider to zoom, then tap OK')+
    `<div class="crop-frame" id="cropFrame" style="width:${W}px;height:${H}px"><img id="cropImg" alt="" draggable="false"></div>`+
    `<label style="margin-top:14px">Zoom</label><input type="range" id="cropZoom" min="1" max="3" step="0.01" value="1">`+
    `<div style="display:flex;gap:8px;margin-top:14px"><button class="btn g nb" onclick="closeProd()">Cancel</button><button class="btn p" style="flex:1" id="cropOk">OK</button></div>`;
  $('modal').classList.remove('hidden');
  const frame=$('cropFrame'),el=$('cropImg');
  el.src=img.src;
  const d0=size();st.x=(W-d0.dw)/2;st.y=(H-d0.dh)/2;   // start centred
  const render=()=>{clamp();const {dw,dh}=size();el.style.width=dw+'px';el.style.height=dh+'px';el.style.left=st.x+'px';el.style.top=st.y+'px'};
  render();
  // Zoom keeps the middle of the frame in the same place
  $('cropZoom').oninput=e=>{
    const old=size(),cx=(W/2-st.x)/old.dw,cy=(H/2-st.y)/old.dh;
    st.z=Number(e.target.value);
    const nu=size();st.x=W/2-cx*nu.dw;st.y=H/2-cy*nu.dh;render();
  };
  // Drag to move
  let drag=null;
  frame.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,sx:st.x,sy:st.y};frame.setPointerCapture(e.pointerId)};
  frame.onpointermove=e=>{if(!drag)return;st.x=drag.sx+e.clientX-drag.x;st.y=drag.sy+e.clientY-drag.y;render()};
  const stop=()=>{drag=null};
  frame.onpointerup=stop;frame.onpointercancel=stop;
  // OK: draw exactly what is inside the frame
  $('cropOk').onclick=()=>{
    const {dw,dh}=size();
    const c=document.createElement('canvas');c.width=P.out[0];c.height=P.out[1];
    const ctx=c.getContext('2d');
    if(P.type==='image/jpeg'){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height)}
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,-st.x/dw*nw,-st.y/dh*nh,W/dw*nw,H/dh*nh,0,0,c.width,c.height);
    // The cropped picture is uploaded as a file, and the store keeps only its link
    c.toBlob(async blob=>{
      closeProd();
      if(!blob){toast('The picture could not be prepared. Try another file.');return}
      toast('Saving picture…');
      try{
        const res=await NexoraAPI.uploadStoreImage(blob,P.type);
        onDone(res.url);
      }catch(e){toast('The picture could not be saved: '+(e.message||'try again'))}
    },P.type,P.type==='image/jpeg'?0.9:undefined);
  };
}
// Shows the picture chosen for store creation, or that none is chosen (optional)
function setPicState(kind){
  const id=kind==='bg'?'cBg':'cLogo';
  const input=$(id);if(!input)return;
  let box=$(id+'State');
  if(!box){box=document.createElement('div');box.id=id+'State';box.className='pic-state';input.insertAdjacentElement('afterend',box)}
  const url=createPics[kind],label=PIC[kind].label;
  box.innerHTML=url?`<img src="${url}" alt=""><span>${label} ready</span><button type="button" class="btn g sm" onclick="clearPic('${kind}')">Remove</button>`:`<span class="muted">No ${label.toLowerCase()} chosen. This is optional.</span>`;
}
function clearPic(kind){createPics[kind]='';const input=$(kind==='bg'?'cBg':'cLogo');if(input)input.value='';setPicState(kind)}
const EYE=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYEOFF=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.1-5.9M9.9 4.2A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a19.8 19.8 0 0 1-3.2 4.2M1 1l22 22"/></svg>`;
function eye(id,btn){const i=$(id);i.type=i.type==='password'?'text':'password';btn.innerHTML=i.type==='password'?EYE:EYEOFF}

// ---- Navigation ----
function show(v){ if(v==='auth'){authMode='login';renderAuth()} view=v; render(); window.scrollTo(0,0) }
function nav(v){ if(v==='checkout'||v==='pay'){openCart();return} if(v==='live'&&me&&mode!=='merchant'){showSwitchPrompt();return} if(v==='account'&&!me){show('auth');return} if(v==='live'&&me&&stores[me.email]&&stores[me.email].live)v='profile'; if(v==='profile'&&!me){show('auth');return} if((v==='addProduct')&&!me){show('auth');return}
  if(v==='addProduct'){view='add';render();return}
  if(v==='live'){if(!me){show('auth');return} if(!stores[me.email]){toast('Create your store first');return}}
  view=v;render();window.scrollTo(0,0) }
function nav2(){}
function plusTap(){ if(!me){show('auth');return} nav(stores[me.email]?'add':'create') }
function setMode(m){mode=m;view=m==='merchant'?(stores[me.email]?'profile':'dash'):'home';render()}
function logout(){NexoraAPI.logout().then(()=>{me=null;mode='shopper';toast('Logged out');view='home';render()}).catch(()=>{toast('Could not log out. Check your connection and try again.')})}

function render(){
  dirty=false;
  persist();
  const logged=!!me;
  $('modeSeg').classList.toggle('hidden',!logged);
  $('loginTop').classList.toggle('hidden',logged);
  $('logoutBtn').classList.toggle('hidden',!logged);
  $('dNotifs').classList.toggle('hidden',!logged);
  const sellerNav=logged&&mode==='merchant';
  $('nProf').classList.remove('ghost');
  $('profIco').innerHTML=sellerNav?STORE_ICO:TRACK_ICO;
  $('profLbl').textContent=sellerNav?'Live store':'Track';
  $('prodTop').classList.toggle('hidden',!(logged&&mode==='merchant'&&!!stores[me.email]));
  $('navOrders').classList.toggle('hidden',!(logged&&mode==='merchant'));
  $('navPay').classList.toggle('hidden',!(logged&&mode==='merchant'));
  $('dMy').classList.toggle('hidden',!(logged&&mode!=='merchant'));
  {const nd=logged?orders.filter(o=>o.storeKey===me.email&&isDue(o)).length:0;$('navOrders').textContent='Orders'+(nd?' · '+nd+' to deliver':'')}
  $('dAdd').classList.toggle('hidden',!(logged&&mode==='merchant'));
  $('dEdit').classList.toggle('hidden',!(logged&&mode==='merchant'));
  $('dDash').classList.toggle('hidden',!(logged&&mode==='merchant'));
  $('dStore').textContent=(logged&&stores[me.email])?'Edit store':'My store';
  const paid=!!(me&&stores[me.email]&&stores[me.email].live);

  $('mSwitch').classList.toggle('on',mode==='merchant');$('bellDot').textContent=unreadCount()||'';$('bellDot').classList.toggle('hidden',!unreadCount());
  ['home','deals','auth','dash','create','preview','golive','account','store','checkout','pay','profile','add','live','products','orders','orderDetail','myorders','track','dashboard','legal'].forEach(s=>{const el=$('v-'+s);if(el)el.classList.toggle('hidden',view!==s)});
  ['nHome','nDeals','nLive','nProf'].forEach(b=>$(b).classList.remove('on'));
  const map={home:'nHome',deals:'nDeals',live:'nLive',profile:'nProf',account:'nProf'};
  if(map[view])$(map[view]).classList.add('on');
  if(view==='home')renderStores();
  if(view==='deals')renderDeals();
  if(view==='profile')renderProfile();
  if(view==='add'){$('addBack').classList.toggle('hidden',backTo!=='products');renderQueue();renderSubs();renderAddMode();hydrateOnce('add',restoreProductDraft);$('saveOneBtn').textContent=editIdx!==null?'Update product':'Save product';$('confirmBtn').textContent=draft?'Confirm and create store':'Confirm list';}
  if(view==='live')renderLive();
  if(view==='dash')renderDash();
  if(view==='create'){renderCats();buildCSw();renderSocialEditor('c');hydrateOnce('create',restoreCreateDraft);}
  if(view==='preview')renderPreview();
  if(view==='golive')renderGoLive();
  if(view==='account')renderAccount();
  if(view==='store')renderStorePage();
  if(view==='products')renderProducts();
  if(view==='myorders')renderMyOrders();
  if(view==='orders')renderOrdersPage();
  if(view==='orderDetail')renderOrderDetail();
  if(view==='dashboard')renderDashboard();
  if(view==='legal')renderLegal();
  markDrawer();
  renderCartBar();
}

// ---- Stores & deals ----
function storeBox(id){const s=stores[id];const bg=s.bg?`background-image:url('${s.bg}')`:`background:linear-gradient(135deg,${s.color},${s.color}bb)`;const lg=s.logo?`background-image:url('${s.logo}')`:'';return {s,bg,lg}}
let browseCat='';
function renderCatBrowse(){
  const live=Object.keys(stores).filter(id=>stores[id].live);
  const count={};
  live.forEach(id=>storeCats(stores[id]).forEach(c=>{count[c]=(count[c]||0)+1}));
  const chip=(label,n,val)=>`<button type="button" class="catchip ${val===browseCat?'on':''}" data-c="${esc(val)}">${esc(label)}<small>${n}</small></button>`;
  $('catBrowse').innerHTML=`<div class="catrow">${chip('All',live.length,'')}${Object.keys(count).sort().map(c=>chip(c,count[c],c)).join('')}</div>`;
}
// Open for customers: live, not suspended, subscription not ended, and a way to get paid
function storeOpenNow(s){
  if(!s||!s.live||s.suspended)return false;
  if(s.plan&&String(s.plan).startsWith('sub')&&s.subExpiresAt!==undefined&&(!s.subExpiresAt||new Date(s.subExpiresAt)<new Date()))return false;
  return !!(s.pays&&s.pays.length)||String(s.plan||'').startsWith('comm-B');
}
function renderStores(){
  if(!publicLoaded||loadFailed){$('catBrowse').innerHTML='';$('storeGrid').innerHTML=listState('');return}
  if(searchMode==='services'){$('catBrowse').innerHTML='';renderServiceResults();return}
  renderCatBrowse();
  const q=($('q').value||'').toLowerCase();
  const ids=Object.keys(stores).filter(id=>(stores[id].name.toLowerCase().includes(q)||storeCats(stores[id]).some(c=>c.toLowerCase().includes(q)))&&(stores[id].live||(me&&id===me.email))&&(!browseCat||storeCats(stores[id]).includes(browseCat)));
  $('storeGrid').innerHTML=ids.length?ids.map(id=>{const {s,bg,lg}=storeBox(id);return `<div class="store" style="cursor:pointer;position:relative" onclick="openStorePage('${id}')"><div class="bgimg" style="${bg}"></div>${me&&id===me.email&&!storeOpenNow(s)?'<span class="offTag">Offline · not live yet</span>':''}<div class="lg" style="${lg}">${lg?'':esc(s.name[0])}</div><div class="bd"><b>${esc(s.name)}</b><br><span class="tag">${esc(s.category)}</span><span class="tag">${esc(storeLoc(s))}</span></div></div>`}).join(''):'<p class="muted" style="grid-column:1/-1">No live stores yet. Be the first to go live.</p>';
}
let dealPct=0;
function renderDeals(){
  if(!publicLoaded||loadFailed){$('dealGrid').innerHTML=listState('');$('discRow').innerHTML='';return}
  const today=new Date().toISOString().slice(0,10);
  const all=[];
  Object.keys(prods).forEach(id=>{
    const s=stores[id];if(!s||!s.live)return;
    (prods[id]||[]).forEach(p=>{if(p.pct&&(p.exp==='No expiry'||p.exp>=today))all.push({p,s})});
  });
  // Discount chips: only the discounts that exist right now, with how many deals have each one
  const count={};
  all.forEach(({p})=>{count[Number(p.pct)]=(count[Number(p.pct)]||0)+1});
  const pcts=Object.keys(count).map(Number).sort((x,y)=>y-x);
  if(dealPct&&!count[dealPct])dealPct=0;
  const chip=(label,n,val)=>`<button type="button" class="catchip ${val===dealPct?'on':''}" data-d="${val}">${label}<small>${n}</small></button>`;
  $('discRow').innerHTML=pcts.length?chip('All deals',all.length,0)+pcts.map(pc=>chip(pc+'% off',count[pc],pc)).join(''):'';
  const q=(($('dq')&&$('dq').value)||'').trim().toLowerCase();
  const items=all.filter(({p,s})=>(!dealPct||Number(p.pct)===dealPct)&&(!q||(p.name+' '+(p.sub||'')+' '+s.name).toLowerCase().includes(q)));
  pagedGrid('dealGrid',items,({p,s})=>pcard(p,s,Math.round(p.price*(1-p.pct/100))),'<p class="muted" style="grid-column:1/-1">'+(q||dealPct?'No deals match your search or discount.':'No deals right now.')+'</p>');
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('#discRow [data-d]');
  if(!b)return;
  dealPct=Number(b.dataset.d);renderDeals();
});
// ---- Paging and lazy photos: a long list shows 24 products, then "Show more" ----
var PAGE_SIZE=24;
var pagers={};
// Only about WINDOW_SIZE cards are kept in the page at a time. Cards far above or below the
// screen are replaced by empty space of the same height, so the scrollbar stays the same.
var WINDOW_SIZE=60;
function pagedGrid(id,items,card,emptyHtml){
  pagers[id]={items,card,emptyHtml,shown:Math.min(PAGE_SIZE,items.length),from:0,to:0,cols:2,rowH:260};
  pagers[id].to=Math.min(pagers[id].shown,WINDOW_SIZE);
  drawPaged(id);
}
function gridShape(el){
  const cs=getComputedStyle(el);
  const cols=Math.max(1,cs.gridTemplateColumns.split(' ').filter(Boolean).length);
  const card=el.querySelector('.pcard');
  const gap=parseFloat(cs.rowGap)||0;
  return {cols,rowH:card?card.offsetHeight+gap:null};
}
function spacerHtml(px){return `<div style="grid-column:1/-1;height:${Math.max(0,Math.round(px))}px" aria-hidden="true"></div>`}
function drawPaged(id){
  const pg=pagers[id],el=$(id);
  if(!pg||!el)return;
  if(!pg.items.length){el.innerHTML=pg?pg.emptyHtml:'';return}
  const shape=gridShape(el);
  if(shape.rowH){pg.rowH=shape.rowH;pg.cols=shape.cols}
  const rowRatio=pg.rowH/pg.cols;
  let html='';
  if(pg.from>0)html+=spacerHtml(pg.from*rowRatio);
  html+=pg.items.slice(pg.from,pg.to).map(pg.card).join('');
  if(pg.to<pg.shown)html+=spacerHtml((pg.shown-pg.to)*rowRatio);
  const left=pg.items.length-pg.shown;
  if(left>0)html+=`<button class="btn g" type="button" style="grid-column:1/-1" onclick="showMore('${id}')">Show more (${left} more)</button>`;
  el.innerHTML=html;
  lazyPhotos(el);
}
// Works out which cards are near the screen and redraws the grid only when that window changes
function updateWindows(){
  Object.keys(pagers).forEach(id=>{
    const pg=pagers[id],el=document.getElementById(id);
    if(!pg||!el||!pg.items.length||!el.querySelector('.pcard'))return;
    const shape=gridShape(el);
    if(!shape.rowH)return;
    pg.rowH=shape.rowH;pg.cols=shape.cols;
    const cols=pg.cols;
    const scrolled=Math.max(0,-el.getBoundingClientRect().top);
    const firstIdx=Math.floor(scrolled/pg.rowH)*cols;
    const visibleEnd=firstIdx+cols*(Math.ceil(window.innerHeight/pg.rowH)+4);
    let from=Math.max(0,firstIdx-cols*8);
    from=Math.min(from,Math.max(0,pg.shown-WINDOW_SIZE));
    from-=from%cols;
    let to=Math.min(pg.shown,Math.max(from+WINDOW_SIZE,Math.min(pg.shown,visibleEnd)));
    if(from===pg.from&&to===pg.to)return;
    pg.from=from;pg.to=to;
    drawPaged(id);
  });
}
var scrollPending=false;
function queueWindowUpdate(){
  if(scrollPending)return;
  scrollPending=true;
  requestAnimationFrame(()=>{scrollPending=false;updateWindows()});
}
window.addEventListener('scroll',queueWindowUpdate,{passive:true});
window.addEventListener('resize',queueWindowUpdate);
function showMore(id){const pg=pagers[id];if(!pg)return;pg.shown+=PAGE_SIZE;drawPaged(id);queueWindowUpdate()}
// Photos are fetched only when their card scrolls near the screen
function lazyPhotos(root){
  const els=root.querySelectorAll('[data-bg]');
  // Loads a photo in the background; if the download fails (slow network, cleared cache), it retries up to 3 times
  // If the small thumbnail still fails after 3 tries, the full-size photo is tried once; if that also fails, the product's first letter is shown
  const loadPhoto=(el,base,tries)=>{
    const url=tries>1?base+(base.includes('?')?'&':'?')+'r='+Date.now():base;
    const img=new Image();
    img.onload=()=>{el.style.backgroundImage="url('"+url+"')"};
    img.onerror=()=>{
      if(tries<3){setTimeout(()=>loadPhoto(el,base,tries+1),1200*tries);return}
      const full=base.replace(/_t\.jpg(?=$|\?)/,'.jpg');
      if(full!==base){loadPhoto(el,full,1);return}
      if(el.dataset.letter&&!el.textContent)el.textContent=el.dataset.letter;
    };
    img.src=url;
  };
  const show=el=>loadPhoto(el,el.dataset.bg,1);
  if(!('IntersectionObserver' in window)){els.forEach(show);return}
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{if(en.isIntersecting){show(en.target);io.unobserve(en.target)}});
  },{rootMargin:'300px'});
  els.forEach(el=>io.observe(el));
}
// Small 240px thumbnail for lists; older inline photos are used as they are
function thumbOf(u){return /^uploads\/[a-f0-9]{16}\/[a-f0-9]{24}\.jpg$/.test(u)?u.replace(/\.jpg$/,'_t.jpg'):u}
function pcard(p,s,sale){
  const cover=p.imgs&&p.imgs[0]?thumbOf(p.imgs[0]):'';
  return `<div class="pcard" style="cursor:pointer" onclick="openProd(${reg(p,s)})"><div class="img"${cover?` data-bg="${esc(cover)}" data-letter="${esc((p.name||'?')[0])}"`:''}>${cover?'':esc((p.name||'?')[0])}</div>${p.pct?`<span class="off">-${p.pct}%</span>`:''}<b>${esc(p.name)}</b><small>${esc(s.name)}${p.sub?' · '+esc(p.sub):''}</small>${NexoraReviews.badge(storeKeyOf(s),p)}<div class="price">${p.variants&&p.variants.length?'from '+money(Math.min(...p.variants.map(v=>Number(v.price)))):money(sale??p.price)}${p.pct?`<s>${money(p.price)}</s>`:''}</div>${p.pct?`<div class="exp">${p.exp==='No expiry'?'No expiry':'Ends '+esc(p.exp)}</div>`:''}</div>`;
}

// ---- Auth ----
function renderAuth(){
  const su=authMode==='signup';
  $('aLogin').classList.toggle('on',!su);$('aSign').classList.toggle('on',su);
  $('signFields').classList.toggle('hidden',!su);$('signExtra').classList.toggle('hidden',!su);
  $('confWrap').classList.toggle('hidden',!su);$('loginFields').classList.toggle('hidden',su);
  $('authBtn').textContent=su?'Create account':'Log in';
  ['signFields','signExtra','confWrap','loginFields'].forEach(id=>{const el=$(id);el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap')});

}
function renderCats(){
  const q=($('catSearch').value||'').toLowerCase();
  const list=CATS.filter(c=>c.toLowerCase().includes(q));
  $('catList').innerHTML=list.map(c=>`<button type="button" class="cat ${catPicks.includes(c)?'on':''}" onclick="pickCat('${esc(c)}')">${esc(c)}</button>`).join('')+`<button type="button" class="cat ${catPicks.includes('Other')?'on':''}" onclick="pickCat('Other')">Other</button>`;
  $('catPicked').innerHTML=catPicks.length?`<div class="muted" style="margin-top:8px;font-size:13px">${catPicks.length} of ${CAT_MAX} selected</div>`+catPicks.map(c=>`<span class="picked" style="cursor:pointer" onclick="pickCat('${esc(c)}')">${esc(c)} ✕</span>`).join(' '):'';
  $('otherBox').classList.toggle('hidden',!catPicks.includes('Other'));
}
const CAT_MAX=5;
function pickCat(c){
  if(catPicks.includes(c)){catPicks=catPicks.filter(x=>x!==c)}
  else if(catPicks.length>=CAT_MAX){toast('You can choose up to '+CAT_MAX+' categories');return}
  else catPicks.push(c);
  renderCats();
}
async function authSubmit(){
  if($('q'))$('q').value='';
  const pass=$('fPass').value;
  if(authMode==='login'){
    const who=$('lUser').value.trim();
    if(!who||!pass){toast('Enter your email or mobile and password');return}
    let user;
    try{user=await NexoraAPI.login(who,pass)}catch(e){toast(e.message);return}
    me=user;if(!users.some(x=>x.email===me.email))users.push(me);
    // Load this seller's store from the server first, so the right screen is chosen (not 'Create your store')
    await loadCatalogue();
    if(stores[me.email]){mode='merchant';view='profile'}else{mode='shopper';view='home'}
    persist();toast('Welcome back');render();return;
  }
  const f={name:$('fName').value.trim(),mobile:$('fMobile').value.trim(),email:$('fEmail').value.trim().toLowerCase()};
  if(!f.name||!f.mobile||!f.email){toast('Fill name, mobile and email');return}
  if(pass.length<6){toast('Password needs at least 6 characters');return}
  if($('fPass2').value!==pass){toast('Passwords do not match');return}
  if(!$('fAgree').checked){toast('Please accept the agreement');return}
  let user;
  try{user=await NexoraAPI.register({name:f.name,mobile:f.mobile,email:f.email,password:pass})}catch(e){toast(e.message);return}
  me=user;if(!users.some(x=>x.email===me.email))users.push(me);
  prods[me.email]=[];
  persist();
  mode='merchant';toast('Account created');view='dash';render();
}
// Restores the logged-in account from the server session
async function checkSession(){
  try{
    const u=await NexoraAPI.me();
    me=u?u:null;
    if(u&&!users.some(x=>x.email===u.email))users.push(u);
    persist();render();
  }catch(e){}
  await loadCatalogue();
  syncServer();
}

// ---- Stores and products: saved in the database ----
let catalogueLoaded=false, catalogueTimer=null;
// Until the public list has arrived, lists show a loader instead of "no matches"
var publicLoaded=false, loadFailed=false;
function loadingHtml(){return '<div class="grid-loader" style="grid-column:1/-1" role="status"><span class="spin"></span>Loading stores and services…</div>'}
function listState(emptyHtml){
  if(loadFailed)return '<p class="muted" style="grid-column:1/-1">Could not load right now. Check your connection and refresh the page.</p>';
  if(!publicLoaded)return loadingHtml();
  return emptyHtml;
}
function scheduleCatalogueSync(){
  storeUnpushed=true;
  clearTimeout(catalogueTimer);
  catalogueTimer=setTimeout(pushEverything,700);
}
function pushCatalogue(){
  pushChain=pushChain.then(doPushCatalogue,doPushCatalogue);
  return pushChain;
}
async function doPushCatalogue(){
  if(!catalogueLoaded||!me||!stores[me.email])return;
  storeUnpushed=false;
  const store=Object.assign({},stores[me.email]);
  delete store.subPay;
  try{
    const res=await NexoraAPI.saveCatalogue(store,prods[me.email]||[],stores[me.email]._rev||0);
    if(res&&res.rev!=null)stores[me.email]._rev=res.rev;
    // Our copy is the saved one now, so an older server copy must not replace it
    pendingCat=null;lastCatSig='';
  }catch(e){
    if(/changed by someone else/i.test(e.message||'')){
      // Keep the local edits on screen; the seller reviews and re-applies them after a refresh
      liveBanner('This store was changed by someone else. Your edits were not saved. Refresh to see the latest, then re-apply your changes.');
    }else{
      console.warn('Store not saved yet:',e.message);
      toast('Not saved: '+(e.message||'check your connection')+'. Your changes are still on this screen; try again.');
    }
  }
}
async function pushEverything(){
  await pushCatalogue();
  await pushUserData();
}
// Saves cart, contact details, orders and notifications for this account
async function pushUserData(){
  if(!catalogueLoaded||!me)return;
  notifs.forEach(n=>{if(!n.id)n.id='L'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)});
  try{
    await NexoraAPI.saveUserState(accountStatePayload());
    orders.forEach(o=>{if(!o.buyerEmail&&o.storeKey!==me.email)o.buyerEmail=me.email});
    await NexoraAPI.saveOrders(orders);
    await NexoraAPI.saveAlerts(notifs.map(n=>Object.assign({},n,{to:n.to||me.email})));
  }catch(e){console.warn('Account data not saved yet:',e.message)}
}
// Loads cart, orders and notifications for this account from the database
async function loadUserData(){
  if(!me)return;
  try{
    const st=await NexoraAPI.myUserState();
    if(st){cart=st.cart||[];ci=st.ci||ci;paidStores=st.paidStores||{};fc=st.fc||{};
      }
    orders=await NexoraAPI.myOrders();
    const alerts=await NexoraAPI.myAlerts();
    const readIds=new Set(notifs.filter(n=>n.read).map(n=>n.id));
    notifs=alerts.filter(n=>!n.to||n.to===me.email).map(n=>readIds.has(n.id)?Object.assign({},n,{read:true}):n);
    persist();render();
  }catch(e){console.warn('Could not load account data:',e.message)}
}
// Loads my store from the database, and every live store from other sellers
async function loadCatalogue(){
  try{
    const mine=await NexoraAPI.myCatalogue();
    if(me&&mine.store){
      const local=stores[me.email]||{};
      stores[me.email]=Object.assign({},mine.store,{subPay:local.subPay});
      prods[me.email]=mine.products||[];
    }
    catalogueLoaded=true;
    const all=await NexoraAPI.publicCatalogue();
    all.forEach(item=>{
      if(me&&item.email===me.email)return;
      stores[item.email]=item.store;
      prods[item.email]=item.products||[];
    });
    publicLoaded=true;loadFailed=false;
    Object.values(stores).forEach(syncCats);
    await loadUserData();
    persist();render();
    if(window.nxAppReady)window.nxAppReady();
    setTimeout(checkLiveChoice,300);
  }catch(e){
    catalogueLoaded=true;
    loadFailed=!publicLoaded;
    publicLoaded=true;
    console.warn('Could not load stores:',e.message);
    toast('Could not load the stores: '+e.message);
    render();
    if(window.nxAppReady)window.nxAppReady();
  }
}

// ---- Profile / store editing ----
const REVIEW_MSG='Your details are under review. Please wait up to 1 hour until we review them.';
// True while a subscription payment is waiting for approval. Store details are locked then.
function storeUnderReview(s){return !!(s&&s.subPay&&s.subPay.status==='pending')}
function renderProfile(){
  if(!me){view='auth';render();return}
  if(!stores[me.email]){view='dash';render();return}
  const s=stores[me.email];
  const review=storeUnderReview(s);
  $('cardDetails').classList.toggle('hidden',review);
  $('cardLook').classList.toggle('hidden',review);
  $('cardDelivery').classList.toggle('hidden',review);
  $('rvCard').classList.toggle('hidden',!review);
  if(review)$('rvRef').textContent='Reference: '+(s.subPay.code||'-');
  $('pName').textContent=s.name;
  $('liveBar').className='livebar '+(s.live?'on':'off');
  $('liveBar').innerHTML=liveBarHtml(s);
  if(s.plan&&s.plan.startsWith('sub')&&s.subExpiresAt!==undefined&&!s.suspended){
    const ms=s.subExpiresAt?new Date(s.subExpiresAt)-Date.now():-1;
    const renew='<button class="btn sm" style="margin-left:auto" onclick="chooseSub(\''+s.plan+'\')">Renew</button>';
    if(ms<0){$('liveBar').className='livebar off';$('liveBar').innerHTML='<span>●</span> Your subscription has ended. Your store and services are hidden from customers. Nothing is deleted. '+renew}
    else if(ms<=5*86400000){$('liveBar').className='livebar on';$('liveBar').innerHTML='<span>●</span> Your subscription ends in '+Math.max(1,Math.ceil(ms/86400000))+' day(s). '+renew}
  }
  $('goLiveBtn').classList.toggle('hidden',!!s.live||!!s.suspended);
  if(s.suspended){$('liveBar').className='livebar off';$('liveBar').innerHTML='<span>●</span> Your store is suspended by Stockhaven. Reason: '+esc(s.suspendReason||'-')+'. Contact Thoughtflare12@gmail.com.'}
  $('shareBtn').classList.toggle('hidden',!s.live);
  renderFulfil();renderStoreForm();renderPlanCard();renderProducts();$('pMeta').textContent=s.category+' · '+storeLoc(s)+(s.live?' · Live':' · Not live yet');
  $('pBanner').style.backgroundImage=s.bg?`url('${s.bg}')`:'';
  $('pBanner').style.background=s.bg?`url('${s.bg}') center/cover no-repeat`:`linear-gradient(135deg,${s.color},${s.color}bb)`;
  $('pBanner').style.backgroundSize='cover';$('pBanner').style.backgroundPosition='center';
  $('pBanner').style.position='relative';
  $('pBanner').querySelectorAll('.offTag').forEach(e=>e.remove());
  if(!storeOpenNow(s))$('pBanner').insertAdjacentHTML('beforeend','<span class="offTag">Offline · not live yet</span>');
  $('pLogo').style.backgroundImage=s.logo?`url('${s.logo}')`:'';$('pLogo').textContent=s.logo?'':s.name[0];
  $('swatches').innerHTML=SWATCH.map(c=>`<div class="sw ${s.color===c?'sel':''}" style="background:${c}" onclick="setColor('${c}')"></div>`).join('')+`<button class="btn g sm" onclick="setColor('${DEFAULT_COLOR}')">Default</button>`;
}
function setColor(c){if(storeUnderReview(stores[me.email])){toast(REVIEW_MSG);return}stores[me.email].color=c;renderProfile()}
$('eBg').onchange=e=>{if(storeUnderReview(stores[me.email])){toast(REVIEW_MSG);e.target.value='';return}pickPicture(e,'bg',u=>{stores[me.email].bg=u;persist();renderProfile()})};
$('eLogo').onchange=e=>{if(storeUnderReview(stores[me.email])){toast(REVIEW_MSG);e.target.value='';return}pickPicture(e,'logo',u=>{stores[me.email].logo=u;persist();renderProfile()})};
// Store creation pictures: optional, each adjusted before OK
$('cBg').onchange=e=>pickPicture(e,'bg',u=>{createPics.bg=u;setPicState('bg')});
$('cLogo').onchange=e=>pickPicture(e,'logo',u=>{createPics.logo=u;setPicState('logo')});
setPicState('bg');setPicState('logo');

// ---- Products ----
const MAX_PRODUCT_PHOTOS=4;
// Resizes a photo to at most 1000px and stores it as a light JPEG (white background)
function shrinkPhoto(f){
  return new Promise(resolve=>{
    const fr=new FileReader();
    fr.onerror=()=>resolve('');
    fr.onload=()=>{
      const im=new Image();
      im.onerror=()=>resolve(fr.result);
      im.onload=()=>{
        const k=Math.min(1,800/Math.max(im.width,im.height));
        const c=document.createElement('canvas');
        c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
        const ctx=c.getContext('2d');
        ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
        ctx.drawImage(im,0,0,c.width,c.height);
        resolve(c.toDataURL('image/jpeg',0.75));
      };
      im.src=fr.result;
    };
    fr.readAsDataURL(f);
  });
}
// Resizes a photo to at most maxPx on its longest side and returns it as a JPEG file
function shrinkToBlob(f,maxPx,quality){
  if(isHeic(f))return heicToJpeg(f).then(b=>shrinkToBlob(b,maxPx,quality));
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(f);
    const im=new Image();
    im.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('this file is not a photo the phone can read'))};
    im.onload=()=>{
      URL.revokeObjectURL(url);
      const k=Math.min(1,maxPx/Math.max(im.width,im.height));
      const c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
      const ctx=c.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
      ctx.drawImage(im,0,0,c.width,c.height);
      c.toBlob(b=>b?resolve(b):reject(new Error('the photo could not be prepared')),'image/jpeg',quality);
    };
    im.src=url;
  });
}
function showImgProgress(done,total,text){
  const box=$('imgProgress');if(!box)return;
  box.classList.remove('hidden');
  $('imgProgressTxt').textContent=text;
  $('imgProgressBar').style.width=(total?Math.round(done/total*100):0)+'%';
}
// Each photo is shrunk on the phone, then uploaded one at a time. Photos already added count toward the limit of 4.
async function previewImgs(e){
  const input=e.target;
  const files=Array.from(input.files||[]);
  input.value='';
  if(!files.length)return;
  const room=MAX_PRODUCT_PHOTOS-imgs.length;
  if(room<=0){toast('This product already has 4 photos. Remove one to add more.');return}
  if(files.length>room)toast('Only '+room+' more photo'+(room===1?' fits':'s fit')+' (4 per product). The first '+room+' will be added.');
  const picked=files.slice(0,room);
  const failed=[];
  for(let i=0;i<picked.length;i++){
    showImgProgress(i,picked.length,'Adding photo '+(i+1)+' of '+picked.length+'…');
    try{
      const full=await shrinkToBlob(picked[i],800,0.78);
      const thumb=await shrinkToBlob(picked[i],240,0.8);
      const res=await NexoraAPI.uploadPhoto(full,thumb);
      imgs.push(res.url);renderImgThumbs();
    }catch(err){
      failed.push((i+1)+' ('+(err.message||'try again')+')');
    }
  }
  const added=picked.length-failed.length;
  showImgProgress(picked.length,picked.length,failed.length
    ?'Added '+added+' of '+picked.length+'. Not added: photo '+failed.join(', photo ')
    :'All '+picked.length+' photos added');
  if(failed.length)toast('Some photos were not added. See the note above the photos.');
  else setTimeout(()=>{const b=$('imgProgress');if(b)b.classList.add('hidden')},2500);
}
function queueProduct(){
  const name=$('aName').value.trim(),price=Number($('aPrice').value);
  if(!name||(!price&&!variants.length)){markBad([!name?'aName':'aPrice']);toast(!name?'Enter the product name':'Enter a price or add variants');return}
  if($('aDisc').checked&&(!Number($('aPct').value)||(!$('aNoExp').checked&&!$('aExp').value))){markBad([!Number($('aPct').value)?'aPct':'aExp']);toast('Add discount % and expiry date, or choose no expiry');return}
  const pct=$('aDisc').checked?Number($('aPct').value):0, exp=$('aNoExp').checked?'No expiry':$('aExp').value;
  if($('aDisc').checked&&(!pct||!exp)){toast('Add discount % and expiry date');return}
  queue.push({name,price,code:$('aCode').value.trim(),sub:$('aSub').value.trim(),desc:$('aDesc').value.trim(),imgs:imgs.slice(0,MAX_PRODUCT_PHOTOS),pct,exp,variants:variants.slice()});
  ['aName','aPrice','aCode','aSub','aPct','aExp'].forEach(i=>$(i).value='');$('aImgs').value='';imgs=[];variants=[];$('aThumbs').innerHTML='';renderVariants();$('aDisc').checked=false;$('aNoExp').checked=false;$('discBox').classList.add('hidden');
  renderQueue();renderSubs();toast('Added to list');
}
function renderQueue(){
  $('qList').innerHTML=queue.length?queue.map((p,i)=>`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span><b>${esc(p.name)}</b><br><small class="muted">PKR ${p.price}${p.pct?' · -'+p.pct+'%':''}</small></span><a href="#" onclick="queue.splice(${i},1);renderQueue();return false" style="color:#c00;font-size:13px">Remove</a></div>`).join(''):'Nothing queued yet.';
}
function saveQueue(){
  if(!queue.length){toast('Add at least one product');return}
  if(overLimit(queue.length)){toast('Your plan allows '+planLimit()+' products. Upgrade to add more.');return}
  prods[me.email]=(prods[me.email]||[]).concat(queue);queue=[];
  toast('Products saved');nav('profile');
}
function csvSplit(line){const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q}else if(ch===','&&!q){out.push(cur);cur=''}else cur+=ch}out.push(cur);return out}
let csvStage=null;
// "Basic:15000|Standard:25000" becomes [{name:'Basic',price:15000},{name:'Standard',price:25000}]
function variantsOf(text){
  return String(text||'').split('|').map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.lastIndexOf(':');const name=(i>0?x.slice(0,i):x).trim();const price=Number(i>0?x.slice(i+1).replace(/,/g,''):0);return {name,price}}).filter(v=>v.name&&v.price>0);
}
// Turns the CSV text and the chosen photos into the rows to review
function csvBuild(text,pics,fileName){
  const lines=text.trim().split(/\r?\n/);
  const head=csvSplit(lines.shift()||'').map(x=>x.trim().toLowerCase());
  if(!['name','price'].every(n=>head.includes(n))){toast('CSV needs name and price columns');return null}
  const all=lines.filter(Boolean).map(l=>{const c=csvSplit(l),o={};head.forEach((k,i)=>o[k]=(c[i]||'').trim());return o});
  const missing=[];
  const pictureFor=names=>{
    const out=[];
    names.split(';').map(x=>x.trim()).filter(Boolean).forEach(n=>{
      const k=n.toLowerCase(),d=pics[k]||pics[k.replace(/\.[^.]+$/,'')];
      if(d)out.push(d);else missing.push(n);
    });
    return out;
  };
  const rows=all.filter(x=>x.name&&x.price).map(o=>{
    const pct=Number(o.discount_pct)||0;
    return {name:o.name,price:Number(o.price),code:o.code||'',sub:o.subcategory||'',desc:o.description||'',imgs:pictureFor(o.image||''),variants:variantsOf(o.variants),pct,exp:pct?((o.discount_expiry||'').trim()||'No expiry'):''};
  });
  return {fileName,text,pics,rows,skipped:all.length-rows.length,missing:[...new Set(missing)]};
}
// The photos are kept as files until Save. Each one is then shrunk and uploaded, not stored at full size.
function readPhotos(files){
  return Promise.resolve(files.map(x=>({name:x.name,data:x})));
}
function indexPhotos(list,pics){
  list.filter(Boolean).forEach(i=>{const full=i.name.toLowerCase(),base=full.replace(/\.[^.]+$/,'');pics[full]=pics[full]||i.data;pics[base]=pics[base]||i.data});
  return pics;
}
// Step 1: the CSV (and any photos picked at the same time)
function csvUpload(e){
  const picked=[...(e.target.files||[])];e.target.value='';
  const f=picked.find(x=>/\.csv$/i.test(x.name));
  if(!f){toast('Choose a .csv file');return}
  const photos=picked.filter(x=>x!==f&&(/^image\//.test(x.type)||/\.(png|jpe?g|webp|gif)$/i.test(x.name)));
  const readText=new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result||'');r.onerror=()=>res('');r.readAsText(f)});
  Promise.all([readText,readPhotos(photos)]).then(([text,imgs])=>{
    const staged=csvBuild(text,indexPhotos(imgs,{}),f.name);
    if(!staged)return;
    csvStage=staged;
    openCsvReview();
  });
}
// Step 2: photos chosen after the CSV. The names are matched again and the review refreshes.
function csvPickPhotos(){
  if(!csvStage)return;
  const i=document.createElement('input');
  i.type='file';i.accept='image/*';i.multiple=true;
  i.onchange=async ev=>{
    const files=[...(ev.target.files||[])];
    if(!files.length||!csvStage)return;
    indexPhotos(await readPhotos(files),csvStage.pics);
    const next=csvBuild(csvStage.text,csvStage.pics,csvStage.fileName);
    if(next){csvStage=next;openCsvReview()}
  };
  i.click();
}
function openCsvReview(){
  const c=csvStage;
  const miss=(c.missing&&c.missing.length)?`<p class="muted" style="font-size:13px;color:#9a4a00">These photos are not chosen yet: ${esc(c.missing.join(', '))}.</p><button class="btn g w" style="margin-top:8px" onclick="csvPickPhotos()">Choose the missing photos</button>`:'';
  const list=c.rows.slice(0,40).map(x=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px"><span style="min-width:0"><b>${esc(x.name)}</b><br><span class="muted" style="font-size:12px">${esc(x.sub||'-')} · Code ${esc(x.code||'-')}${x.pct?' · '+x.pct+'% off':''}</span></span><b style="white-space:nowrap">PKR ${esc(String(x.price))}</b></div>`).join('');
  const more=c.rows.length>40?`<p class="muted" style="font-size:13px">…and ${c.rows.length-40} more</p>`:'';
  const skipped=c.skipped?`<p class="muted" style="font-size:13px;color:#9a4a00">${c.skipped} row${c.skipped===1?'':'s'} skipped because name or price is missing.</p>`:'';
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Review your CSV',esc(c.fileName))+`<p class="muted" style="margin-top:12px">Check these services. Nothing is saved until you press Save.</p>${skipped}${miss}<div style="margin-top:6px">${list||'<p class="muted">No valid services found in this file.</p>'}${more}</div><div style="display:flex;gap:8px;margin-top:16px"><button class="btn g nb" onclick="csvCancel()">Cancel</button><button class="btn p" style="flex:1" ${c.rows.length?'':'disabled'} onclick="csvSave()">Save all ${c.rows.length} service${c.rows.length===1?'':'s'}</button></div>`;
  $('modal').classList.remove('hidden');
}
function csvCancel(){csvStage=null;closeProd()}
var csvSaving=false;
async function csvSave(){
  if(csvSaving)return;
  if(!csvStage||!csvStage.rows.length){toast('Nothing to save');return}
  const rows=csvStage.rows;
  if(overLimit(rows.length)){toast('Your plan allows '+planLimit()+' products');return}
  csvSaving=true;
  // Each chosen photo is shrunk on the phone and uploaded alone. A photo that fails is left out,
  // and the product is still saved with its other photos.
  const total=rows.reduce((n,r)=>n+r.imgs.filter(x=>typeof x!=='string').length,0);
  let done=0,failed=0;
  for(const r of rows){
    const urls=[];
    for(const item of r.imgs){
      if(typeof item==='string'){urls.push(item);continue}
      done++;
      toast('Uploading photo '+done+' of '+total+'…');
      try{
        const full=await shrinkToBlob(item,800,0.78);
        const thumb=await shrinkToBlob(item,240,0.8);
        urls.push((await NexoraAPI.uploadPhoto(full,thumb)).url);
      }catch(e){failed++;console.warn('Photo not uploaded:',r.name,item.name,e.message)}
    }
    r.imgs=urls.slice(0,MAX_PRODUCT_PHOTOS);
  }
  csvSaving=false;
  const note=failed?' ('+failed+' photo'+(failed===1?'':'s')+' could not be uploaded and were left out)':'';
  if(view==='add'){ensureStore();prods[me.email]=(prods[me.email]||[]).concat(rows);csvStage=null;closeProd();persist();if(stores[me.email]&&!stores[me.email].live&&backTo!=='products'){showProductsAdded();return}toast(rows.length+' products added'+note);nav('profile')}
  else{prods[me.email]=(prods[me.email]||[]).concat(rows);csvStage=null;closeProd();toast(rows.length+' services saved'+note);renderProfile()}
}

// ---- Orders, payment details, full notifications ----
var ordersView=false;
var pdAdding=false;
const ORDER_STEPS=['Placed','Payment','Paid'];
function sendGuestOrder(o){NexoraAPI.guestOrder(o).catch(e=>console.warn('Guest order not saved yet:',e.message))}
function notifyOrder(o){
  if(!me)sendGuestOrder(o);  // Stockhaven-collects stores: the seller hears nothing until Stockhaven marks the payment verified (the server sends that)
  const viaNexora=o.paidTo==='nexora'||String((stores[o.storeKey]||{}).plan||'').startsWith('comm-B');
  if(!viaNexora&&me)addNotif('New order '+o.code+' from '+(o.buyerName||'a customer')+' for PKR '+o.total+'. Tap to view the order.','order',o.code,o.storeKey,{kind:'order',title:'New order received'});
  if(o.buyerEmail){
    const text=viaNexora
      ?'Your order '+o.code+' from '+(o.storeName||'the store')+' for PKR '+o.total+' is placed. We are waiting for Stockhaven to verify your payment.'
      :(isCodOrder(o)?'Your order '+o.code+' from '+(o.storeName||'the store')+' for PKR '+o.total+' is placed. Pay the seller in cash '+cashWhen(o.buyerMode)+'.':'Your order '+o.code+' from '+(o.storeName||'the store')+' for PKR '+o.total+' is placed. The seller will confirm your payment soon.');
    addNotif(text,'myorder',o.code,o.buyerEmail,{kind:'pay',title:'Order placed',items:['Order code '+o.code,'Total PKR '+o.total,'Track it any time from My orders']});
  }
}
// The button under a notification. Renewal notices get Renew, payment notices get none.
// ---- Notification list: three dots (Copy, Delete), and Clear all with a confirmation ----
let notifMenuIdx=null;
const IC_COPY='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
const IC_DEL='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/></svg>';
const NDOT_COLORS=['#5b3df5','#e8504a','#0ea5e9','#16a34a','#f59e0b','#db2777'];
function nMenu(i){return `<div class="nmenu"><button type="button" onclick="notifCopy(${i})">${IC_COPY}<span>Copy</span></button><button type="button" class="ndel" onclick="notifDelete(${i})">${IC_DEL}<span>Delete</span></button></div>`}
function nRow(n,i){
  return `<div class="nrow${notifMenuIdx===i?' menu-open':''}" data-ni="${i}">${nCard(n,i)}<button type="button" class="ndots" style="color:${NDOT_COLORS[i%NDOT_COLORS.length]}" aria-label="More options" onclick="notifToggle(${i})">⋮</button>${notifMenuIdx===i?nMenu(i):''}</div>`;
}
// Opening and closing the menu changes only that row. The list is not redrawn.
function notifToggle(i){
  const sheet=$('sheet');
  sheet.querySelectorAll('.nmenu').forEach(m=>m.remove());
  sheet.querySelectorAll('.nrow.menu-open').forEach(r=>r.classList.remove('menu-open'));
  if(notifMenuIdx===i){notifMenuIdx=null;return}
  notifMenuIdx=i;
  const row=sheet.querySelector('.nrow[data-ni="'+i+'"]');
  if(row){row.classList.add('menu-open');row.insertAdjacentHTML('beforeend',nMenu(i));}
}
function closeNotifMenu(){
  notifMenuIdx=null;
  $('sheet').querySelectorAll('.nmenu').forEach(m=>m.remove());
}
function notifCopy(i){
  const n=notifs[i];if(!n)return;
  copyText(encodeURIComponent(notifTitle(n)+'\n'+(n.text||'')),'Copied');
  closeNotifMenu();
}
// Delete redraws the list once, because the numbers of the rows below change.
function notifDelete(i){
  const n=notifs[i];if(!n)return;
  notifs=notifs.filter(x=>x!==n);notifMenuIdx=null;
  if(n.id)NexoraAPI.deleteAlert(n.id).catch(()=>{});
  persist();openNotifs();toast('Notification deleted');
}
function clearAllAsk(){
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Clear all notifications?','This cannot be undone')+`<p class="muted" style="margin:12px 0 0;line-height:1.6">All notifications will be removed from your list. Your orders, store and plan are not changed.</p><div style="display:flex;gap:8px;margin-top:16px"><button class="btn g nb" onclick="openNotifs()">Cancel</button><button class="btn p" style="flex:1;background:#d64545" onclick="clearAllNow()">Clear all</button></div>`;
  $('modal').classList.remove('hidden');
}
async function clearAllNow(){
  const mineSet=new Set(myNotifs());
  notifs=notifs.filter(n=>!mineSet.has(n));notifMenuIdx=null;
  try{await NexoraAPI.clearAlerts()}catch(e){toast(e.message)}
  persist();render();openNotifs();toast('Notifications cleared');
}
async function requestReview(btn){
  if(!btn||btn.disabled)return;
  btn.disabled=true;
  try{await NexoraAPI.requestReview();btn.textContent='Review requested';toast('Review requested. Stockhaven will check your store.')}
  catch(e){btn.disabled=false;toast(e.message)}
}
function notifAction(n){
  const txt=((n.title||'')+' '+(n.text||'')).toLowerCase();
  const go="closeProd();mode='merchant';nav('live')";
  if(n.act==='order'||/new order/.test(txt))return `<button class="btn p w" onclick="closeProd();openOrdersPage()">Track order</button>`;
  if(/request a review/.test(txt))return `<button class="btn p w" onclick="requestReview(this)">Request review</button>`;
  if(/renewed successfully|plan is active/.test(txt)||n.kind==='approved')return `<button class="btn p w" onclick="${go}">View my store</button>`;
  if(n.kind==='subscription'||/subscription|store is hidden|renew/.test(txt))return `<button class="btn p w" onclick="${go}">Renew</button>`;
  if(n.act==='payout'||/payout/.test(txt))return `<button class="btn p w" onclick="closeProd();openAddPay()">Add account</button>`;
  if(n.act==='addPay')return `<button class="btn p w" onclick="openAddPay()">Add payment method</button>`;
  if(n.act==='live')return `<button class="btn p w" onclick="goLiveScreen()">${esc(n.cta||'Go live')}</button>`;
  if(n.act==='order'&&n.code)return `<button class="btn p w" onclick="openOrders('${n.code}')">View order</button>`;
  if(n.act==='myorder'&&n.code&&n.kind==='ship')return `<a class="btn p w" style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:0;padding:15px 18px;border-radius:18px;background:linear-gradient(135deg,#6d4cff 0%,#b44cff 55%,#ff6fb5 100%);box-shadow:0 14px 28px -10px rgba(109,76,255,.65),inset 0 1px 0 rgba(255,255,255,.25);font-size:16px;font-weight:800;letter-spacing:.2px;text-decoration:none" href="reviews.html?rate=${encodeURIComponent(n.code)}"><span style="font-size:18px;line-height:1">★</span>Rate this product</a><button class="btn g w" style="margin-top:8px" onclick="closeProd();trackMine('${n.code}')">Track order</button>`;
  if(n.act==='myorder'&&n.code)return `<button class="btn p w" onclick="closeProd();trackMine('${n.code}')">Track order</button>`;
  return `<button class="btn p w" onclick="closeProd()">Got it</button>`;
}
function openNotif(i){
  const n=notifs[i];if(!n)return;
  n.read=true;persist();render();
  const kind=(n.kind==='nudge'?'store':n.kind)||(n.act==='order'?'order':n.act==='addPay'?'pay':'info');
  const action=notifAction(n);
  const items=(n.items||[]).length?`<div class="nben">${n.items.map(x=>`<div><i>✓</i><span>${esc(x)}</span></div>`).join('')}</div>`:'';
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Notification',new Date(n.at).toLocaleString())+`<div class="nhero" style="background:${(NK[kind]||NK.info)[0]}">${nIcon(kind,26).replace('class="nic"','class="nic" data-x="1"').replace('box-shadow','box-shadow:none;background:rgba(255,255,255,.22)!important;box-shadow')}<h3>${esc(notifTitle(n))}</h3><p>${esc(n.text)}</p></div>${items}<div style="margin-top:16px">${action}</div><button class="btn g w nb" onclick="openNotifs()">Back to notifications</button>`;
  $('modal').classList.remove('hidden');
}
function renderOrdersSheet(focus){
  const mine=orders.filter(o=>o.storeKey===me.email).slice().reverse();
  const body=mine.length?mine.map(o=>orderPretty(o)).join(''):`<div style="text-align:center;padding:30px 10px"><div style="width:70px;height:70px;border-radius:22px;margin:0 auto;background:linear-gradient(135deg,var(--c),#8a6dff);opacity:.9"></div><h2 style="margin:16px 0 6px">No orders yet</h2><p class="muted">Orders appear here when customers check out.</p></div>`;
  $('sheet').innerHTML=sheetHead('Orders',mine.length+' order'+(mine.length===1?'':'s'))+`<div style="margin-top:6px">${body}</div>`;
  if(focus){const el=document.getElementById('ord-'+focus);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.style.boxShadow='0 0 0 3px var(--c)'}}
}
function orderPretty(o){
  const step=o.status==='Paid'?2:1;
  const paid=step===2;
  const track=ORDER_STEPS.map((lab,i)=>{
    const done=i<=step;
    const line=i>0?`<div style="flex:1;height:3px;border-radius:3px;margin-top:11px;background:${i<=step?'linear-gradient(90deg,var(--c),#8a6dff)':'var(--line)'}"></div>`:'';
    return line+`<div style="text-align:center;flex:0 0 auto;min-width:58px"><div style="width:24px;height:24px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;${done?'background:linear-gradient(135deg,var(--c),#8a6dff);color:#fff':'background:var(--line);color:var(--mute)'}">${done?'✓':i+1}</div><div style="font-size:11px;font-weight:700;margin-top:5px;color:${done?'var(--ink)':'var(--mute)'}">${lab}</div></div>`;
  }).join('');
  const pill=paid?'background:#e8fff3;color:#0b7a4b':'background:#fff4e0;color:#9a4a00';
  return `<div id="ord-${o.code}" style="border:1px solid var(--line);border-radius:22px;padding:16px;margin-top:14px;background:#fff;box-shadow:0 10px 24px rgba(18,16,31,.06)">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><div style="font-weight:800;font-size:16px">${esc(o.productName)}</div><div class="muted" style="font-size:12px;margin-top:2px">Order ${esc(o.code)} · ${new Date(o.createdAt).toLocaleString()}</div></div><span style="${pill};font-size:12px;font-weight:700;border-radius:99px;padding:5px 10px;white-space:nowrap">${paid?'Paid':'Payment submitted'}</span></div>
    <div style="display:flex;align-items:flex-start;margin:18px 0 10px">${track}</div>
    <div style="background:#faf9ff;border-radius:16px;padding:12px;font-size:14px;line-height:1.6"><div><span class="muted">Customer:</span> ${esc(o.buyerName)}</div><div><span class="muted">Phone:</span> ${esc(o.buyerPhone)}</div><div><span class="muted">Qty:</span> ${o.qty} · <b>${money(o.total)}</b></div>${o.buyerMode?`<div><span class="muted">Option:</span> ${esc(o.buyerMode)}</div>`:''}</div>
    <div style="display:flex;gap:8px;margin-top:12px">${paid||isCodOrder(o)?'':`<button class="btn g sm" onclick="markPaid('${o.code}')">Mark paid</button>`}<button class="btn p sm" onclick="shareOrder('${o.code}')">Share order</button></div>
  </div>`;
}
function openPayDetails(){
  if(!me||!stores[me.email]){toast('Create your store first');nav('create');return}
  pdAdding=false;
  $('sheet').classList.add('tall');
  renderPayDetails();
  $('modal').classList.remove('hidden');
}
function renderPayDetails(){
  const s=stores[me.email];
  if(s.plan&&s.plan.startsWith('comm-B')){
    const p=s.payout,has=!!(p&&p.number);
    $('sheet').innerHTML=sheetHead('Payout account','Stockhaven pays you here')+`<div style="background:#faf9ff;border-radius:18px;padding:16px;margin-top:12px">${has?`<b>${esc(p.method)}</b> · ${esc(p.number)}<br><span class="muted">${esc(p.title||'')}${p.bank?' · '+esc(p.bank):''}</span>`:'<b>Not added yet</b><p class="muted" style="margin:6px 0 0">Add the account where you want to be paid.</p>'}</div><p class="muted" style="font-size:13px;margin-top:12px">You can change this account at any time. Future payouts from Stockhaven go to the account saved here.</p><button class="btn p w" style="margin-top:12px" onclick="openAddPay()">${has?'Change payout account':'Add payout account'}</button>`;
    return;
  }
  const list=s.pays||[];
  const rows=list.length?list.map((m,i)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#faf9ff;border-radius:16px;padding:12px;margin-top:10px"><span><b>${esc(m.method)}</b> · ${esc(m.number)}<br><span class="muted">${esc(m.title)}${m.bank?' · '+esc(m.bank):''}</span></span><button class="btn g sm" onclick="removePay(${i})" style="color:#c00">Remove</button></div>`).join(''):`<div style="text-align:center;padding:22px 12px;background:#faf9ff;border-radius:18px;margin-top:10px"><b>Payment method not added yet</b><p class="muted" style="margin:6px 0 0">Add one so customers know where to send money.</p></div>`;
  const form=pdAdding?`<div style="background:#faf9ff;border-radius:20px;padding:16px;margin-top:14px"><label>Method</label><select id="pdMethod" onchange="$('pdBankWrap').classList.toggle('hidden',this.value!=='Bank transfer')">${PAY_METHODS.map(x=>`<option>${x}</option>`).join('')}</select><div id="pdBankWrap" class="hidden"><label>Bank name</label><input id="pdBank" placeholder="e.g. HBL, MCB, Meezan"></div><label>Account number</label><input id="pdNum" placeholder="03XX-XXXXXXX"><label>Account title</label><input id="pdTitle" placeholder="Name on the account"></div><div style="display:flex;gap:8px;margin-top:14px"><button class="btn g nb" onclick="pdAdding=false;renderPayDetails()">Cancel</button><button class="btn p" style="flex:1" onclick="savePayDetail()">Save payment method</button></div>`:`<button class="btn p w" style="margin-top:14px" onclick="pdAdding=true;renderPayDetails()">+ Add payment method</button>`;
  $('sheet').innerHTML=sheetHead('Payment details',list.length+' added')+`<div>${rows}</div>${form}`;
}
// Once a payment method is added, a seller with an active subscription (or commission plan) goes live
function maybeGoLive(){
  const s=me&&stores[me.email];
  if(!s||s.live||!s.plan||!(s.pays||[]).length)return;
  const subActive=/^sub-/.test(s.plan)&&!!s.subExpiresAt&&!subEnded(s);
  const seller=/^comm-A/.test(s.plan);
  if(!subActive&&!seller)return;
  s.live=true;storeLiveNotif(s.plan);persist();toast('Store is live');render();
  setTimeout(checkLiveChoice,300);
}
function savePayDetail(){
  const s=stores[me.email];
  const isBank=$('pdMethod').value==='Bank transfer';
  const m={method:$('pdMethod').value,number:$('pdNum').value.trim(),title:$('pdTitle').value.trim(),bank:isBank?$('pdBank').value.trim():''};
  if(!m.number||!m.title||(isBank&&!m.bank)){toast('Fill the number, account title and, for bank transfer, the bank name');return}
  if(payConflict(m)){toast('This method and number is already added. Use a different number or method.');return}
  s.pays=(s.pays||[]).concat([m]);s.pay=s.pays[0];
  pdAdding=false;persist();toast('Payment method added');maybeGoLive();renderPayDetails();
}

// ---- Store page, products page, orders page ----
var curOrderCode=null;
function payKey(n){return String(n||'').replace(/\D/g,'')}
function payConflict(m){
  const k=payKey(m.number);if(!k)return false;
  const mine=me?me.email:'';
  return Object.entries(stores).some(([e,s])=>[...(s.pays||[]),...(s.payout&&e!==mine?[s.payout]:[])].some(x=>x.method===m.method&&payKey(x.number)===k));
}
function openProducts(){if(!me||!stores[me.email]){nav('create');return}closeProd();backTo='products';view='products';render();window.scrollTo(0,0)}
function openOrdersPage(){if(!me||!stores[me.email]){toast('Create your store first');return}closeProd();view='orders';render();window.scrollTo(0,0)}
function openOrderDetail(code){if(!me||!stores[me.email]){toast('Create your store first');return}curOrderCode=code;orderTab='items';closeProd();view='orderDetail';render();window.scrollTo(0,0)}
function openOrders(code){if(code)return openOrderDetail(code);return openOrdersPage()}
function renderPlanCard(){
  const s=me&&stores[me.email];if(!s||!$('planCard'))return;
  const locked=!!s.plan&&!planResetOpen()&&!subEnded(s);
  const planTxt=!s.plan?'No plan chosen yet':(s.plan.startsWith('sub')?s.plan.split('-')[2]+' · '+s.plan.split('-')[1]+' subscription':(s.plan.startsWith('comm-B')?'Commission: Stockhaven collects':'Commission: you collect'));
  $('planCard').innerHTML=`<p class="muted" style="margin:0 0 12px">${planTxt}${s.plan&&locked?'. Locked until your plan ends on '+planEndTxt(s)+'.':''}${s.plan&&!locked?'. You can reset it now.':''}</p>${s.plan?`<button class="btn ${locked?'g':'p'} w" ${locked?'disabled':''} onclick="resetPlan()">${locked?'Locked until plan ends':'Reset plan'}</button>`:`<button class="btn p w" onclick="nav('live')">Choose a plan</button>`}`;
}
function renderProducts(){
  if(!me||!stores[me.email]||!$('pProducts'))return;
  const s=stores[me.email],all=prods[me.email]||[];
  const q=(($('pSearch')&&$('pSearch').value)||'').trim().toLowerCase();
  const items=all.map((p,i)=>({p,i})).filter(x=>!q||((x.p.name||'')+' '+(x.p.sub||'')+' '+(x.p.code||'')).toLowerCase().includes(q));
  $('prodCount').textContent=all.length+' added';
  $('pProducts').innerHTML=items.length?items.map(x=>ownerCard(x.p,s,x.i)).join(''):`<p class="muted" style="grid-column:1/-1">${all.length?'No product matches that name.':'Nothing added yet. Add one to get started.'}</p>`;
  lazyPhotos($('pProducts'));
  $('tpl').href='data:text/csv;charset=utf-8,'+encodeURIComponent('name,price,code,subcategory,description,image,variants,discount_pct,discount_expiry\nRed Rose Cake,2500,CK-01,Cakes,"Fresh red velvet cake, with rose cream",red-rose.jpg,,20,2026-12-31');
}
function isPaid(o){return o.status==='Paid'}
function isCodOrder(o){return CASH_METHODS.includes(o.paymentMethod)||CASH_METHODS.includes(o.status)}
function isDue(o){return !o.delivered&&(isPaid(o)||isCodOrder(o))}
function ostep(o){return o.delivered?3:(isDue(o)?2:1)}
function olabel(o,buyer){return o.delivered?(isPaid(o)||!isCodOrder(o)?doneLabel(o.buyerMode):'Awaiting cash'):isDue(o)?(buyer?'Preparing':'To deliver'):'Waiting'}
function orderPill(o){return o.delivered?'background:#e6f0ff;color:#1b4fb8':isPaid(o)?'background:#e8fff3;color:#0b7a4b':'background:#fff4e0;color:#9a4a00'}
function orderTrack(step){
  const labs=['Placed','Payment','Paid'];
  return labs.map((lab,i)=>{
    const done=i<=step;
    const line=i>0?`<div style="flex:1;height:3px;border-radius:3px;margin-top:12px;background:${i<=step?'linear-gradient(90deg,var(--c),#8a6dff)':'var(--line)'}"></div>`:'';
    return line+`<div style="text-align:center;flex:0 0 auto;min-width:60px"><div style="width:26px;height:26px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;${done?'background:linear-gradient(135deg,var(--c),#8a6dff);color:#fff':'background:var(--line);color:var(--mute)'}">${done?'✓':i+1}</div><div style="font-size:11px;font-weight:700;margin-top:6px;color:${done?'var(--ink)':'var(--mute)'}">${lab}</div></div>`;
  }).join('');
}
// ---- Compact orders, track, guest prompt, sidebar highlight ----
var orderTab='items',ordFilter='all',drawerLast=null,lastView=null,guestAck=false;
function markDrawer(){
  if(view!==lastView){drawerLast=null;lastView=view}
  const byView={dDash:['dashboard'],dProf:['account'],dStore:['profile'],navOrders:['orders','orderDetail'],dAdd:['add'],dEdit:['products'],dMy:['myorders'],dTrack:['track']};
  Object.keys(byView).forEach(id=>{const el=$(id);if(el)el.classList.toggle('on',byView[id].includes(view)||drawerLast===id)});
  ['dNotifs','dHelp','navPay'].forEach(id=>{const el=$(id);if(el)el.classList.toggle('on',drawerLast===id)});
}
function setOrdFilter(f){ordFilter=f;render()}
function setOrderTab(t){orderTab=t;render()}
function orderRow(o){
  const paid=o.status==='Paid';
  return `<button type="button" onclick="openOrderDetail('${o.code}')" style="display:block;width:100%;text-align:left;border:1px solid var(--line);background:#fff;border-radius:18px;padding:12px 14px;margin-top:8px;cursor:pointer;font:inherit;color:var(--ink);box-shadow:0 6px 16px rgba(18,16,31,.05)"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.productName)}</b><span style="${orderPill(o)};font-size:11px;font-weight:700;border-radius:99px;padding:3px 9px;white-space:nowrap">${olabel(o)}</span></div><div class="muted" style="font-size:12px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.code)} · ${esc(o.buyerName||'-')} · Qty ${o.qty} · ${new Date(o.createdAt).toLocaleDateString()}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><div style="flex:1;height:4px;border-radius:4px;background:var(--line);overflow:hidden;margin-right:12px"><div style="height:100%;width:${paid?100:50}%;background:linear-gradient(90deg,var(--c),#8a6dff)"></div></div><b style="font-size:15px">${money(o.total)}</b></div></button>`;
}
function renderOrdersPage(){
  if(!me||!stores[me.email])return;
  const orderRank=o=>o.delivered?2:(isPaid(o)?1:0);
  const all=orders.filter(o=>o.storeKey===me.email).slice().reverse().sort((a,b)=>orderRank(a)-orderRank(b));
  const paidN=all.filter(isPaid).length,delN=all.filter(o=>isDue(o)).length,doneN=all.filter(o=>o.delivered).length;
  const shown=ordFilter==='deliver'?all.filter(o=>isDue(o)):ordFilter==='done'?all.filter(o=>o.delivered):ordFilter==='waiting'?all.filter(o=>!isPaid(o)):all;
  const chip=(k,t,n)=>`<button type="button" class="subchip" style="${ordFilter===k?'background:var(--c);border-color:var(--c);color:#fff':''}" onclick="setOrdFilter('${k}')">${t} · ${n}</button>`;
  const rows=shown.length?shown.map(orderRow).join(''):`<div class="card" style="margin-top:12px;text-align:center"><b>No orders here</b><p class="muted" style="margin:6px 0 0">${all.length?'Try another filter.':'Orders appear here when customers check out.'}</p></div>`;
  $('ordersPage').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><button class="btn g sm nb" onclick="nav('profile')">← Store</button><span class="status">${all.length} total · ${delN} to deliver</span></div><h2 class="sec" style="margin:12px 0 2px">Orders</h2><div class="subchips" style="margin-top:8px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none">${chip('all','All',all.length)}${chip('waiting','Waiting',all.length-paidN)}${chip('deliver','To deliver',delN)}${chip('done','Delivered',doneN)}</div><div style="margin-top:4px">${rows}</div>`;
}
// Steps for one order. Normal orders: Placed, Payment, Paid, Delivered.
// Cash on delivery: the seller delivers first, then collects cash: Placed, Delivered, Paid.
function trackFor(o){
  if(isCodOrder(o)){
    return {labs:['Placed',doneLabel(o.buyerMode),'Paid'],step:o.delivered?(isPaid(o)?2:1):0};
  }
  return {labs:['Placed','Payment','Paid','Delivered'],step:o.delivered?3:(isPaid(o)?2:1)};
}
// dark: the card is a dark colour, so use white text and dots
function miniTrack(o,dark){
  const {labs,step}=trackFor(o);
  const onDot=dark?'#fff':'var(--c)', offDot=dark?'rgba(255,255,255,.35)':'var(--line)';
  const onTxt=dark?'#fff':'var(--ink)', offTxt=dark?'rgba(255,255,255,.75)':'var(--mute)';
  return labs.map((lab,i)=>{
    const done=i<=step;
    const line=i>0?`<div style="flex:1;height:2px;margin:6px 4px 0;border-radius:2px;background:${i<=step?onDot:offDot}"></div>`:'';
    return line+`<div style="display:flex;flex-direction:column;align-items:center;gap:3px;flex:0 0 auto"><span style="width:14px;height:14px;border-radius:50%;background:${done?onDot:offDot}"></span><span style="font-size:12px;font-weight:700;color:${done?onTxt:offTxt};white-space:nowrap">${lab}</span></div>`;
  }).join('');
}
function kv(l,v,full){return `<div style="background:#faf9ff;border-radius:12px;padding:9px 11px;${full?'grid-column:1/-1':''}"><div class="muted" style="font-size:11px;font-weight:700">${l}</div><div style="font-size:13px;font-weight:700;margin-top:2px;word-break:break-word">${v}</div></div>`}
function renderOrderDetail(){
  const body=$('orderDetailBody');
  const o=orders.find(x=>x.code===curOrderCode&&x.storeKey===me.email);
  const back=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><button class="btn g sm nb" onclick="openOrdersPage()">← Orders</button><span class="status">${o?esc(o.code):''}</span></div>`;
  if(!o){body.innerHTML=back+`<div class="card" style="margin-top:12px"><b>Order not found</b><p class="muted" style="margin:6px 0 0">This order is not in your store.</p></div>`;return}
  const paid=o.status==='Paid';
  const pt=o.paymentTo;
  const payTo=pt&&typeof pt==='object'?[pt.method,pt.number,pt.title,pt.bank].filter(Boolean).map(esc).join(' · '):esc(pt||'-');
  const disc=o.discountPct?esc(o.discountPct+'%')+(o.discountExpiry&&o.discountExpiry!=='No expiry'?' · ends '+esc(o.discountExpiry):''):'None';
  const tabs=[['items','Items'],['customer','Customer'],['payment','Payment'],['info','Info']];
  const tabBar=`<div class="seg" style="display:flex;margin-top:12px">${tabs.map(([k,t])=>`<button type="button" class="${orderTab===k?'on':''}" style="flex:1" onclick="setOrderTab('${k}')">${t}</button>`).join('')}</div>`;
  let content='';
  if(orderTab==='items')content=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${kv('Product',esc(o.productName),true)}${kv('Variant',esc(o.variant||'-'))}${kv('Product code',esc(o.productCode||'-'))}${kv('Quantity',esc(String(o.qty)))}${kv('Unit price',money(o.unitPrice))}${kv('Discount',disc)}${kv('Ordered price','<b>'+money(o.total)+'</b>',true)}</div>`;
  if(orderTab==='customer')content=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${kv('Name',esc(o.buyerName||'-'))}${kv('Phone',esc(o.buyerPhone||'-'))}${kv('Option',esc(o.buyerMode||'-'),true)}${kv('Address',esc(o.buyerAddress||'-'),true)}${kv('Notes',esc(o.notes||'-'),true)}</div>`;
  if(orderTab==='payment'){
    const shot=o.screenshot?`<img src="${o.screenshot}" style="width:100%;border-radius:12px;margin-top:8px;max-height:180px;object-fit:contain;background:#faf9ff">`:'';
    content=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${kv('Method',esc(o.paymentMethod||'-'))}${kv('Transaction ID',esc(o.txnId||'-'))}${kv('Paid to',payTo,true)}${kv('Sent by',esc(o.paymentLabel||'-'),true)}</div>${shot}`;
  }
  if(orderTab==='info')content=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${kv('Order code',esc(o.code))}${kv('Status',o.delivered?'Delivered':paid?'Paid, not delivered yet':'Payment submitted')}${kv('Placed on',esc(new Date(o.createdAt).toLocaleString()),true)}${kv('Store',esc(o.storeName||'-'),true)}</div>`;
  const paidNow=o.status==='Paid';
  const canReject=!o.delivered&&!paidNow&&o.status!=='Rejected'&&!nexoraCollects(o);
  const rejectBtn=canReject?`<button class="btn" style="flex:1;background:#c00;color:#fff" onclick="rejectOrder('${o.code}')">Reject order</button>`:'';
  body.innerHTML=back+`
  <div style="margin-top:12px;border-radius:22px;padding:16px 18px;color:#fff;background:linear-gradient(150deg,#12101f,#3b22c9);box-shadow:0 14px 30px rgba(59,34,201,.3)">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.productName)}</b><span style="${orderPill(o)};font-size:11px;font-weight:700;border-radius:99px;padding:3px 9px;white-space:nowrap">${olabel(o)}</span></div>
    <div style="font-size:26px;font-weight:800;letter-spacing:-.5px;margin:6px 0 10px">${money(o.total)}</div>
    <div style="display:flex;align-items:flex-start">${miniTrack(o,true)}</div>
  </div>
  ${tabBar}
  <div style="margin-top:10px">${content}</div>
  <div style="display:flex;gap:8px;margin-top:12px">${rejectBtn}${primaryBtn(o)}<button class="btn g" style="flex:1" onclick="copyText('${encodeURIComponent(o.code)}','Order code copied')">Copy code</button><button class="btn g" style="flex:1" onclick="shareOrder('${o.code}')">Share</button></div>`;
}
function rejectOrder(code){
  const o=orders.find(x=>x.code===code);if(!o)return;
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Reject order '+code,'Tell the customer why')+`<div style="background:#faf9ff;border-radius:20px;padding:16px;margin-top:14px"><label>Reason *</label><textarea id="rjReason" rows="3" placeholder="e.g. Payment not received, or item out of stock"></textarea><button class="btn w" style="margin-top:12px;background:#c00;color:#fff" onclick="confirmReject('${code}')">Reject order</button></div>`;
  $('modal').classList.remove('hidden');
}
async function confirmReject(code){
  const reason=(($('rjReason')||{}).value||'').trim();
  if(!reason){toast('Write a reason');return}
  const o=orders.find(x=>x.code===code);if(!o)return;
  try{await NexoraAPI.rejectOrder(code,reason)}catch(e){toast(e.message);return}
  o.status='Rejected';o.rejectReason=reason;persist();closeProd();renderOrders();render();toast('Order rejected');
}
function openMyOrders(){if(!me){show('auth');return}closeProd();view='myorders';render();window.scrollTo(0,0)}
function trackMine(code){view='track';render();$('trCode').value=code;trackOrder();window.scrollTo(0,0)}
function rateRowHtml(o){
  if(!o.delivered)return '';
  return `<div class="rv-rate-row" style="margin-top:8px"><a class="rv-btn" style="margin-top:0;padding:8px 14px;font-size:13px" href="reviews.html?rate=${encodeURIComponent(o.code)}">Rate this order</a></div>`;
}
function renderMyOrders(){
  if(!me||!$('myOrdersPage'))return;
  const mine=orders.filter(o=>o.buyerEmail===me.email).slice().reverse();
  const rows=mine.length?mine.map(o=>`<div class="ordrow"><button type="button" onclick="trackMine('${o.code}')" style="display:block;width:100%;text-align:left;border:1px solid var(--line);background:#fff;border-radius:18px;padding:12px 14px;margin-top:8px;cursor:pointer;font:inherit;color:var(--ink);box-shadow:0 6px 16px rgba(18,16,31,.05)"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.productName)}</b><span style="${orderPill(o)};font-size:11px;font-weight:700;border-radius:99px;padding:3px 9px;white-space:nowrap">${olabel(o,true)}</span></div><div class="muted" style="font-size:12px;margin:3px 0 10px">${esc(o.storeName||'Store')} · ${esc(o.code)} · ${money(o.total)} · ${new Date(o.createdAt).toLocaleDateString()}</div><div style="display:flex;align-items:flex-start">${miniTrack(o)}</div></button>${rateRowHtml(o)}</div>`).join(''):`<div class="card" style="margin-top:12px;text-align:center"><b>No orders yet</b><p class="muted" style="margin:6px 0 0">Orders you place while signed in show up here. Placed one before signing in? Use Track my order and save it with its code.</p></div>`;
  $('myOrdersPage').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><button class="btn g sm nb" onclick="nav('home')">← Home</button><span class="status">${mine.length} order${mine.length===1?'':'s'}</span></div><h2 class="sec" style="margin:12px 0 2px">My orders</h2><p class="muted">Tap an order to see full tracking.</p>${rows}<button class="btn g w" style="margin-top:12px" onclick="nav('track')">Track by order code</button>`;
}
function claimOrder(code){
  const o=orders.find(x=>x.code===code);if(!o||!me)return;
  if(o.buyerEmail&&o.buyerEmail!==me.email){toast('This order belongs to another account');return}
  o.buyerEmail=me.email;persist();toast('Saved to My orders');trackOrder();
}
function rateTrackHtml(o){
  if(!o.delivered)return '';
  return `<div class="card" style="margin-top:10px"><b>Completed</b><a class="btn p w" style="margin-top:10px;display:flex;align-items:center;justify-content:center;gap:10px;padding:15px 18px;border-radius:18px;background:linear-gradient(135deg,#6d4cff 0%,#b44cff 55%,#ff6fb5 100%);box-shadow:0 14px 28px -10px rgba(109,76,255,.65),inset 0 1px 0 rgba(255,255,255,.25);font-size:16px;font-weight:800;letter-spacing:.2px;text-decoration:none" href="reviews.html?rate=${encodeURIComponent(o.code)}"><span style="font-size:18px;line-height:1">★</span>Rate this product</a></div>`;
}
function trackOrder(){
  const code=($('trCode').value||'').trim().toUpperCase();
  const o=code?orders.find(x=>x.code===code):null;
  if(!code){$('trackBody').innerHTML='';return}
  if(!o){$('trackBody').innerHTML=`<div class="card" style="margin-top:12px"><b>No order found</b><p class="muted" style="margin:6px 0 0">Check the code and try again. Codes look like NX-AB12.</p></div>`;return}
  const paid=o.status==='Paid';
  $('trackBody').innerHTML=`<div class="card" style="margin-top:12px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:16px">${esc(o.productName)}</b><span style="${orderPill(o)};font-size:11px;font-weight:700;border-radius:99px;padding:3px 9px;white-space:nowrap">${olabel(o,true)}</span></div>
    <div class="muted" style="font-size:13px;margin-top:4px">${esc(o.storeName||'Store')} · Order ${esc(o.code)}</div>
    <div style="display:flex;align-items:flex-start;margin:16px 0 12px">${miniTrack(o)}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${kv('Quantity',esc(String(o.qty)))}${kv('Total',money(o.total))}${kv('Placed on',esc(new Date(o.createdAt).toLocaleString()),true)}</div>
    <p class="muted" style="margin:12px 0 0;font-size:13px">${o.delivered?(paid?doneLabel(o.buyerMode)+'. Enjoy your order!':doneLabel(o.buyerMode)+'. Please pay the seller in cash '+cashWhen(o.buyerMode)+'.'):isCodOrder(o)?'Pay the seller in cash when your order is delivered.':paid?'Payment received. The seller is preparing your order.':'We are waiting for the seller to confirm your payment.'}</p>${me&&!o.buyerEmail?`<button class="btn g w" style="margin-top:10px" onclick="claimOrder('${o.code}')">Save to My orders</button>`:''}</div>`;
  $('trackBody').insertAdjacentHTML('beforeend',rateTrackHtml(o));
}
function markGuestSeen(){try{localStorage.setItem('nexora_guest_seen','1')}catch(e){}}
function showSignupBenefits(){
  $('sheet').classList.add('tall');
  const perks=[
    ['📦','Track your orders','Follow every order with its code. Log in to see all your orders from any phone.'],
    ['🔔','Get notifications','Be told when your payment is confirmed and when your order is delivered.'],
    ['🧾','See order details','Items, totals, payment method and status, all in My orders.'],
    ['⚡','Checkout faster','Your name, mobile and address are saved for next time.']
  ];
  $('sheet').innerHTML=sheetHead('Create your account','Takes one minute. You can still skip this.')+
  `<div style="margin-top:14px;border-radius:24px;padding:18px 20px;background:linear-gradient(150deg,#12101f,#3b22c9);color:#fff;box-shadow:0 16px 30px rgba(59,34,201,.25)"><div style="font-size:13px;opacity:.8">Why create an account?</div><div style="font-size:21px;font-weight:800;letter-spacing:-.3px;margin-top:4px">All your orders, in one place</div></div>`+
  `<div style="display:grid;gap:10px;margin-top:12px">${perks.map(([ic,t,d])=>`<div style="display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-radius:18px;padding:14px;box-shadow:0 6px 16px rgba(18,16,31,.05)"><span style="width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:#f3efff;font-size:19px;flex:0 0 auto">${ic}</span><div style="min-width:0"><b style="font-size:15px">${t}</b><div class="muted" style="font-size:13px;margin-top:3px;line-height:1.45">${d}</div></div></div>`).join('')}</div>`+
  `<p class="muted" style="font-size:12px;margin:12px 2px 0">Without an account you can still place this order and follow it on this phone with your order code.</p>`+
  `<button class="btn p w" style="margin-top:14px" onclick="createAccountFromPrompt()">Create my account first</button>`+
  `<button class="btn g w" style="margin-top:10px" onclick="continueGuest()">Proceed without creating an account</button>`;
  $('modal').classList.remove('hidden');
}
// Proceed in the cart: a guest sees the account benefits every time, and can skip them
function proceedToPay(){
  if(!me){guestAck=false;flow.gi=0;flow.mIdx=0;showSignupBenefits();return}
  startCheckout();
}
function continueGuest(){markGuestSeen();guestAck=true;startCheckout()}
function createAccountFromPrompt(){markGuestSeen();closeProd();show('auth');authMode='signup';renderAuth()}

// ---- Right dock slot: Live store (seller) or Track (customer) ----
const STORE_ICO='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/></svg>';
const TRACK_ICO='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
function profTap(){
  if(!me||mode!=='merchant'){nav('track');return}
  liveStore();
}

// ---- Merchant dashboard ----
function openDashboard(){if(!me||!stores[me.email]){toast('Create your store first');return}closeProd();view='dashboard';render();window.scrollTo(0,0)}
function fmt(n){return money(n)}
function renderDashboard(){
  if(!me||!stores[me.email])return;
  const s=stores[me.email];
  const mine=orders.filter(o=>o.storeKey===me.email);
  const paid=mine.filter(o=>o.status==='Paid');
  const pend=mine.filter(o=>o.status!=='Paid');
  const toDel=mine.filter(o=>isDue(o));
  const sum=a=>a.reduce((t,o)=>t+Number(o.total||0),0);
  const paidAmt=sum(paid), pendAmt=sum(pend);
  const isComm=!!(s.plan&&s.plan.startsWith('comm'));
  const commission=isComm?Math.round(paidAmt*0.05):0;
  const net=paidAmt-commission;
  const commLabel=s.plan&&s.plan.startsWith('comm-B')?'Stockhaven keeps 5%':(isComm?'5% owed to Stockhaven':'No commission (subscription)');
  const days=[];
  for(let i=6;i>=0;i--){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i);days.push(d)}
  const dayTotals=days.map(d=>paid.filter(o=>{const x=new Date(o.createdAt);x.setHours(0,0,0,0);return x.getTime()===d.getTime()}).reduce((t,o)=>t+Number(o.total||0),0));
  const maxDay=Math.max(1,...dayTotals);
  const bars=days.map((d,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:100%;height:90px;display:flex;align-items:flex-end"><div style="width:100%;border-radius:8px 8px 4px 4px;background:${dayTotals[i]?'linear-gradient(180deg,#8a6dff,var(--c))':'var(--line)'};height:${Math.max(4,Math.round(dayTotals[i]/maxDay*90))}px"></div></div><span class="muted" style="font-size:11px;font-weight:700">${d.toLocaleDateString('en-US',{weekday:'short'}).slice(0,2)}</span></div>`).join('');
  const svc={};mine.forEach(o=>{const k=o.productName||'-';svc[k]=svc[k]||{n:0,amt:0};svc[k].n+=Number(o.qty||1);svc[k].amt+=Number(o.total||0)});
  const topSvc=Object.entries(svc).sort((a,b)=>b[1].amt-a[1].amt).slice(0,5);
  const svcRows=topSvc.length?topSvc.map(([k,v])=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(k)}</span><b style="white-space:nowrap">${v.n} sold · ${fmt(v.amt)}</b></div>`).join(''):'<p class="muted" style="margin:0">No sales yet.</p>';
  const pendRows=pend.length?pend.slice().reverse().slice(0,5).map(o=>`<button type="button" onclick="openOrderDetail('${o.code}')" style="display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;text-align:left;border:1px solid var(--line);background:#fff;border-radius:14px;padding:10px 12px;margin-top:8px;cursor:pointer;font:inherit;color:var(--ink)"><span style="min-width:0"><b style="display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.productName)}</b><span class="muted" style="font-size:12px">${esc(o.code)} · ${esc(o.buyerName||'-')}</span></span><b style="white-space:nowrap;color:#9a4a00">${fmt(o.total)}</b></button>`).join(''):'<p class="muted" style="margin:0">No pending orders.</p>';
  const delRows=toDel.length?toDel.slice().reverse().slice(0,8).map(o=>`<button type="button" onclick="openOrderDetail('${o.code}')" style="display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;text-align:left;border:1px solid var(--line);background:#fff;border-radius:14px;padding:10px 12px;margin-top:8px;cursor:pointer;font:inherit;color:var(--ink)"><span style="min-width:0"><b style="display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.productName)}</b><span class="muted" style="font-size:12px">${esc(o.code)} · ${esc(o.buyerName||'-')}</span></span><span style="white-space:nowrap;font-weight:700;color:#0b7a4b;font-size:13px">Deliver</span></button>`).join(''):'<p class="muted" style="margin:0">Nothing waiting for delivery.</p>';
  const tile=(t,v,sub,bg)=>`<div style="flex:1;min-width:0;background:${bg||'#fff'};border:1px solid var(--line);border-radius:18px;padding:14px;box-shadow:0 8px 20px rgba(18,16,31,.05)"><div class="muted" style="font-size:12px;font-weight:700">${t}</div><div style="font-weight:800;font-size:19px;margin-top:4px;letter-spacing:-.3px">${v}</div><div class="muted" style="font-size:12px;margin-top:2px">${sub}</div></div>`;
  $('dashPage').innerHTML=`
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="status">${esc(s.name)}</span><span class="muted" style="font-size:12px">${new Date().toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric'})}</span></div>
  <h2 class="sec" style="margin:12px 0 2px">Dashboard</h2>
  <div style="border-radius:24px;padding:20px;color:#fff;background:linear-gradient(150deg,#12101f,#3b22c9);box-shadow:0 14px 30px rgba(59,34,201,.3);margin-top:10px">
    <div style="font-size:13px;opacity:.8">Money received (marked paid)</div>
    <div style="font-size:32px;font-weight:800;letter-spacing:-1px;margin:6px 0">${fmt(paidAmt)}</div>
    <div style="font-size:13px;opacity:.85">${paid.length} paid order${paid.length===1?'':'s'} · You keep ${fmt(net)} after commission</div>
  </div>
  ${s.plan&&s.plan.startsWith('comm-B')?'<div id="nxLedger" class="card" style="margin-top:12px"><b>Stockhaven payouts</b><p class="muted" style="margin:6px 0 0">Loading your payout record…</p></div>':''}<div style="display:flex;gap:10px;margin-top:12px">${tile('Pending amount',fmt(pendAmt),pend.length+' order'+(pend.length===1?'':'s')+' waiting','#fff8ee')}${tile('Pending orders',String(pend.length),'Waiting for payment check')}</div>
  <div style="display:flex;gap:10px;margin-top:10px">${tile('To deliver',String(toDel.length),'Paid, not delivered','#eefaf3')}${tile('Total orders',String(mine.length),'All time')}</div>
  <div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>Commission</b><span class="muted" style="font-size:13px">${commLabel}</span></div><div style="display:flex;justify-content:space-between;margin-top:10px;font-size:14px"><span class="muted">Commission (5%)</span><b>${fmt(commission)}</b></div><div style="display:flex;justify-content:space-between;margin-top:6px;font-size:14px"><span class="muted">Your net</span><b>${fmt(net)}</b></div></div>
  <div class="card" style="margin-top:12px"><b>Last 7 days (paid)</b><div style="display:flex;gap:8px;align-items:flex-end;margin-top:12px">${bars}</div></div>
  <div class="card" style="margin-top:12px;border-color:#bfe9d2"><div style="display:flex;justify-content:space-between;align-items:center"><b>Paid, to deliver</b><span class="status">${toDel.length}</span></div><p class="muted" style="margin:4px 0 0;font-size:13px">Paid orders you have not delivered yet. Open one and tap Mark delivered when it is done.</p>${delRows}</div>
  <div class="card" style="margin-top:12px"><b>Pending orders</b>${pendRows}</div>
  <div class="card" style="margin-top:12px"><b>Top services</b><div style="margin-top:4px">${svcRows}</div></div>
  <div style="display:flex;gap:8px;margin-top:4px"><button class="btn g" style="flex:1" onclick="openOrdersPage()">All orders</button><button class="btn p" style="flex:1" onclick="openProducts()">Products</button></div>`;
  if(s.plan&&s.plan.startsWith('comm-B'))loadLedger();
}

// Stockhaven-collects store: the server's record of sales, commission, payouts made and the balance still owed
function loadLedger(){
  if(!$('nxLedger'))return;
  NexoraAPI.myPayouts().then(d=>{
    const L=$('nxLedger');if(!L)return;
    const p=d.payout,has=!!(p&&p.number);
    const line=(k,v,st)=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:7px 0;font-size:14px;border-bottom:1px solid var(--line)"><span class="muted">${k}</span><b style="${st||''}">${v}</b></div>`;
    const hist=(d.history||[]).length?d.history.map(h=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);font-size:13px"><span>${esc(new Date(h.paidAt).toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric'}))}${h.note?' · '+esc(h.note):''}</span><b>${fmt(h.amount)}</b></div>`).join(''):'<p class="muted" style="margin:6px 0 0;font-size:13px">No payouts from Stockhaven yet.</p>';
    L.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>Stockhaven payouts</b><span class="muted" style="font-size:12px">After Stockhaven's 5% commission</span></div>
      <div style="margin-top:8px">${line('Sales collected by Stockhaven',fmt(d.gross))}${line('Stockhaven commission (5%)',fmt(d.commission))}${line('Your share',fmt(d.owed))}${line('Already paid to you',fmt(d.paid))}${line('Still to receive',fmt(d.balance),'color:'+(d.balance>0?'#b45309':'#0b7a4b'))}</div>
      <div style="margin-top:12px;background:#faf9ff;border-radius:14px;padding:12px"><div class="muted" style="font-size:12px;font-weight:700">Payout account</div><div style="margin-top:4px;font-size:14px">${has?`<b>${esc(p.method)}</b> · ${esc(p.number)}`:'<b>Not added yet</b>'}</div><button class="btn g w" style="margin-top:10px" onclick="openAddPay()">${has?'Change payout account':'Add payout account'}</button></div>
      <div style="margin-top:12px"><div class="muted" style="font-size:12px;font-weight:700;margin-bottom:4px">Payout history</div>${hist}</div>`;
  }).catch(e=>{const L=$('nxLedger');if(L)L.innerHTML=`<b>Stockhaven payouts</b><p class="muted" style="margin:6px 0 0">${esc(e.message)}</p>`});
}

// ---- Category limits per plan, location, legal pages ----
const PLAN_CAT_LIMIT={Starter:1,Gold:3,Pro:5};
let editPicks=[],legalKind='terms';
function planCatLimit(plan){
  if(!plan)return CAT_MAX;
  if(plan.startsWith('comm'))return 2;
  return PLAN_CAT_LIMIT[plan.split('-')[2]]||CAT_MAX;
}
function storeCats(s){return s.cats&&s.cats.length?s.cats:(s.category?String(s.category).split(', ').filter(Boolean):[])}
function syncCats(s){
  if(!s)return;
  const c=storeCats(s).slice(0,planCatLimit(s.plan));
  s.cats=c;s.category=c.join(', ');
}
function storeLoc(s){return s.location?s.location:'Online services'}
function catLimitCheck(plan,s){
  const lim=planCatLimit(plan),n=storeCats(s).length;
  if(n>lim){toast('This plan allows '+lim+' categor'+(lim===1?'y':'ies')+'. Your store has '+n+'. Remove some in Store details.');return false}
  return true;
}
function renderEditCats(){
  const s=me&&stores[me.email];if(!s||!$('esCatList'))return;
  const lim=planCatLimit(s.plan);
  const q=($('esCatSearch').value||'').toLowerCase();
  const list=CATS.filter(c=>c.toLowerCase().includes(q));
  $('esCatHint').textContent='('+editPicks.length+' of '+lim+(s.plan?' allowed by your plan':' allowed')+')';
  $('esCatList').innerHTML=list.map(c=>`<button type="button" class="cat ${editPicks.includes(c)?'on':''}" onclick="pickEditCat('${esc(c)}')">${esc(c)}</button>`).join('')+`<button type="button" class="cat ${editPicks.includes('Other')?'on':''}" onclick="pickEditCat('Other')">Other</button>`;
  $('esCatPicked').innerHTML=editPicks.map(c=>`<span class="picked" style="cursor:pointer" onclick="pickEditCat('${esc(c)}')">${esc(c)} ✕</span>`).join(' ');
  $('esOtherBox').classList.toggle('hidden',!editPicks.includes('Other'));
}
function pickEditCat(c){
  const s=stores[me.email];const lim=planCatLimit(s.plan);
  if(editPicks.includes(c))editPicks=editPicks.filter(x=>x!==c);
  else if(editPicks.length>=lim){toast('Your plan allows '+lim+' categor'+(lim===1?'y':'ies'));return}
  else editPicks.push(c);
  renderEditCats();
}
// ---- Legal documents (draft text for legal review) ----
const LEGAL={
terms:{title:"Stockhaven Terms of Use",updated:"20 Dec 2026",sections:[
["About Stockhaven","Stockhaven is an online marketplace that connects customers with independent businesses and freelancers, called sellers. Stockhaven provides the platform. Each seller is responsible for the products and services it offers, and each purchase is a contract between the customer and that seller, unless we say otherwise in writing."],
["Who can use Stockhaven","You must be at least 18 years old, or use Stockhaven under the supervision of a parent or guardian. You must give accurate information and be legally able to enter into contracts."],
["Your account","You are responsible for keeping your login details safe and for all activity on your account. Tell us at once if you think someone else has used your account. You must not create accounts for other people without their permission, or create extra accounts to avoid a suspension."],
["Using the platform","Do not use Stockhaven to break the law, post false or misleading information, harass others, send spam, try to access other accounts or data, or interfere with the service."],
["Stores and listings","Sellers must describe products and services accurately, show prices in PKR, and keep listings up to date. Stockhaven may remove any listing or store that breaks these terms or the law, including illegal goods, counterfeit items, weapons, adult content, and misleading claims."],
["Orders and payments","Customers pay the amount shown at checkout, using the payment details the seller or Stockhaven shows. Customers must send accurate payment details and proof of payment. Refunds follow the seller's refund policy and our dispute process. Stockhaven does not guarantee the quality of any product or service sold by a seller."],
["Fees","Sellers pay either a fixed subscription fee for their plan, or a commission of 5% per sale, depending on the plan they choose. The Seller Agreement explains how money flows for each plan. We will give at least 30 days' notice before changing fees."],
["Content and intellectual property","You keep the rights to content you upload, such as photos, logos and descriptions. You give Stockhaven a non-exclusive licence to host, display and share that content on Stockhaven so the service works. The Stockhaven name, logo and software belong to Stockhaven."],
["Suspension and closing your account","We may suspend or close an account if you break these terms, do not pay fees, or if the law requires it. You can close your account at any time by contacting us."],
["Disputes between users","Customers and sellers should first try to settle a dispute directly. Stockhaven may help where it can, but it is not a party to individual sales."],
["Limits of liability","To the extent the law allows, Stockhaven is not liable for indirect or consequential loss, lost profit, or loss caused by a seller's products or services. Nothing in these terms limits any liability that the law does not allow to be limited."],
["Changes to these terms","We may update these terms. We will tell you in the app about material changes before they take effect. Continuing to use Stockhaven after that means you accept the changes."],
["Governing law","These terms are governed by the laws of Pakistan. The courts of Pakistan have jurisdiction, unless the law requires otherwise."],
["Contact","Stockhaven is operated by Amjad Aziz Khan, Narowal, Punjab, Pakistan. Email: Thoughtflare12@gmail.com. WhatsApp: 03134785368"]
]},
seller:{title:"Seller Agreement",updated:"20 Dec 2026",sections:[
["Scope","This agreement is between each seller and Stockhaven, which is operated by Amjad Aziz Khan, a sole proprietor based in Narowal, Punjab, Pakistan. It applies to every seller who creates a store on Stockhaven. It works together with the Stockhaven Terms of Use and the Privacy Policy."],
["Your store","You confirm that you have the right to sell what you list, and that your business or freelance work is lawful. List only the categories that match your work. Your plan sets how many categories your store can use: Starter 1, Gold 3, Pro 5. Commission plans can use up to 2."],
["Plans and fees","You can choose a monthly or yearly subscription, or a commission plan. For a subscription, you pay the fee for your plan and submit proof of payment to activate the store. Under the commission plan where you collect from customers, you collect the full price and pay Stockhaven 5% of each sale on the schedule we give you. Under the commission plan where Stockhaven collects, customers pay Stockhaven in full, Stockhaven keeps 5%, and pays you the rest on the payout schedule shown in your dashboard."],
["Payment details","Payment accounts you add must belong to you or your business. You must not add accounts that belong to someone else. The same payment method and number cannot be added by more than one account."],
["Orders you accept","You must honour the orders you accept, deliver the product or service described, reply to customers in a reasonable time, and keep order status up to date. For services, you must state delivery times and any limits on revisions before the customer pays."],
["Refunds and disputes","You must refund a customer where the product or service was not delivered as described, where the law requires a refund, or where we decide a refund is fair after reviewing a dispute. Your refund policy must be visible on your store."],
["Unpaid fees","If fees are unpaid, we may pause new orders and, after notice, suspend your store until the balance is paid. We may recover amounts owed as the law allows."],
["Taxes","You are responsible for any taxes that apply to your income or sales, including any registration or filing duties in Pakistan. Stockhaven does not give tax advice."],
["Customer information","You may use customer information only to fulfil their orders and for the purpose they gave it. You must keep it safe and must not send unwanted marketing messages."],
["Prohibited conduct","Do not manipulate reviews, create fake orders, ask customers to pay outside the platform when your plan requires payment through Stockhaven, or sell prohibited goods."],
["Suspension and ending your store","We may suspend or end your store if you break this agreement. You can end your store at any time, but fees that are already due remain payable."],
["Responsibility for your work","You are responsible for your products, services and orders. You agree to cover losses Stockhaven suffers from claims that arise from your breach of this agreement or the law."],
["Changes","We will give at least 30 days' notice of material changes to fees or payouts."],
["Governing law","The laws of Pakistan apply. The courts of Pakistan have jurisdiction."]
]},
privacy:{title:"Privacy Policy",updated:"20 Dec 2026",sections:[
["Who we are","Stockhaven is operated by Amjad Aziz Khan, a sole proprietor based in Narowal, Punjab, Pakistan. For privacy questions, contact Thoughtflare12@gmail.com."],
["What we collect","Account details: your name, mobile number, email address, and a password stored only in encrypted form. Store details: store name, categories, location, and any logo or images you upload. Order details: the customer name, mobile number, delivery address or chosen option, products ordered, and notes. Payment details: the payment method, account number and account title you add, the sender mobile number, transaction IDs, and any screenshots you choose to upload. Technical information: device type, app version, and basic usage data needed to keep the service working."],
["How we use it","We use your information to create and run your account and store, show your listings, let customers place orders, send order and payment updates, check payments, prevent fraud, meet legal duties, and improve Stockhaven. We do not sell your personal information."],
["Who we share it with","Sellers receive the order details they need to fulfil an order. Customers see the store and payment instructions they need to pay. We share information with service providers who host the service, send messages or process payments, under contracts that require them to protect it. We may share information when the law requires it, or to protect people's safety and our rights."],
["Payment screenshots and transaction IDs","These are used only to confirm payments. We keep them only as long as needed to confirm a payment and resolve any dispute, and then delete them."],
["Keeping information safe","We encrypt data sent over the internet, limit staff access to what each person needs, and store passwords in hashed form. No system is completely secure, so please use a strong password and tell us if you think your account is at risk."],
["How long we keep it","We keep account and order information while your account is active, and for any period the law requires after that. Screenshots and transaction proof are deleted once they are no longer needed. You can ask us to delete your account."],
["Your choices and rights","You can ask to see, correct or delete your personal information, withdraw consent for optional uses, and turn off non-essential notifications. Contact us to use these rights. We may ask you to confirm your identity first."],
["Information stored on your device","The app may store some information in your browser or phone storage so it can remember your session, cart and preferences. You can clear this from your browser or phone settings at any time, which may sign you out."],
["Children","Stockhaven is not directed at children under 18. If you believe a child has given us information, contact us and we will delete it."],
["Changes to this policy","We will tell you in the app about important changes before they take effect."],
["Contact","Thoughtflare12@gmail.com, WhatsApp 03134785368."]
]}
};
function renderLegal(){
  const d=LEGAL[legalKind]||LEGAL.terms;
  $('legalBody').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><button class="btn g sm nb" onclick="backFromLegal()">← Back to sign up</button><span class="status">Updated ${d.updated}</span></div><h2 class="sec" style="margin:12px 0 2px">${d.title}</h2>`+d.sections.map((s,i)=>`<div class="card" style="margin-top:12px"><h3 style="margin:0 0 8px;font-size:16px">${i+1}. ${s[0]}</h3><p class="muted" style="margin:0;line-height:1.65;font-size:14px;color:var(--ink)">${s[1]}</p></div>`).join('');
}
function openLegal(k){legalKind=k;view='legal';render();window.scrollTo(0,0)}
function backFromLegal(){show('auth');authMode='signup';renderAuth()}

// ---- Trim categories when a plan is chosen ----
let trimPicks=[],trimLim=1,trimRetry=null;
function catOver(plan,s){return storeCats(s).length>planCatLimit(plan)}
function planName(plan){return plan.startsWith('comm-B')?'Stockhaven collects, pays you':(plan.startsWith('comm')?'You collect, pay Stockhaven':plan.split('-')[2])}
function openCatTrim(plan,retry){
  const s=stores[me.email];
  trimLim=planCatLimit(plan);trimRetry=retry;
  trimPicks=storeCats(s).slice(0,trimLim);
  const n=storeCats(s).length;
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Choose your categories','Plan: '+esc(planName(plan)))+`<p class="muted" style="margin-top:12px;line-height:1.6">You picked ${n} categor${n===1?'y':'ies'}, and this plan allows ${trimLim}. Choose which ones to keep. You can change them later in Store details.</p><div id="trimPicked" style="margin-top:12px"></div><input id="trimSearch" placeholder="Search categories" oninput="renderCatTrimList()" style="margin-top:12px"><div class="cats" id="trimList"></div><div style="display:flex;gap:8px;margin-top:14px"><button class="btn g nb" onclick="closeProd()">Cancel</button><button class="btn p" style="flex:1" onclick="applyCatTrim()">Keep these and continue</button></div>`;
  renderCatTrimList();
  $('modal').classList.remove('hidden');
}
function renderCatTrimList(){
  const q=(($('trimSearch')&&$('trimSearch').value)||'').toLowerCase();
  const picked=trimPicks.length?trimPicks.map(c=>`<span class="picked" style="cursor:pointer" onclick="trimToggle('${esc(c)}')">${esc(c)} ✕</span>`).join(' '):'<span class="muted">No categories picked yet.</span>';
  $('trimPicked').innerHTML=`<div class="muted" style="font-size:13px;margin-bottom:6px">${trimPicks.length} of ${trimLim} picked</div>`+picked;
  const list=CATS.filter(c=>c.toLowerCase().includes(q)).slice(0,120);
  $('trimList').innerHTML=list.map(c=>`<button type="button" class="cat ${trimPicks.includes(c)?'on':''}" onclick="trimToggle('${esc(c)}')">${esc(c)}</button>`).join('');
}
function trimToggle(c){
  if(trimPicks.includes(c))trimPicks=trimPicks.filter(x=>x!==c);
  else if(trimPicks.length>=trimLim){toast('This plan allows '+trimLim+' categor'+(trimLim===1?'y':'ies'));return}
  else trimPicks.push(c);
  renderCatTrimList();
}
function applyCatTrim(){
  if(!trimPicks.length){toast('Pick at least one category');return}
  const s=stores[me.email];
  s.cats=trimPicks.slice();s.category=s.cats.join(', ');persist();
  const retry=trimRetry;closeProd();
  if(retry)retry();
}

// ---- Subscription payment, notifications, mode check ----
const NEED_PAY='You need to add a payment method for collecting money from customers, so that they can pay you.';
let subF={mIdx:0,mobile:'',name:'',txn:'',shot:''};
function speak(t){try{if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=0.95;speechSynthesis.speak(u)}catch(e){}}
function runNotif(i){const n=notifs[i];if(!n)return;n.read=true;if(n.act==='addPay'||n.act==='payout'){openAddPay();persist()}else render()}
function openAddPay(){
  const s=me&&stores[me.email];
  if(!s){nav('create');return}
  if(!s.plan){nav('live');return}
  pendingPlan=s.plan;renderSetup();$('sheet').classList.add('tall');$('modal').classList.remove('hidden');
}
function showSwitchPrompt(){
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Switch mode first','Merchant mode is off')+`<p class="muted" style="margin-top:12px">Stores can only go live from merchant mode, and customer accounts cannot create stores. Switch to merchant mode first, then go live.</p><button class="btn p w" onclick="switchToMerchant()">Switch to merchant mode</button><button class="btn g w nb" onclick="closeProd()">Not now</button>`;
  $('modal').classList.remove('hidden');
}
function switchToMerchant(){closeProd();mode='merchant';view=stores[me.email]?'profile':'dash';render();toast('Merchant mode is on')}
function activate(plan){
  const s=stores[me.email];
  closeProd();
  s.plan=plan;s.live=true;
  s.model=plan.startsWith('sub')?'sub':(plan.startsWith('comm-B')?'nexora':'seller');
  s.planAt=s.planAt||new Date().toISOString();
  syncCats(s);
  storeLiveNotif(plan);toast('Store is live');view='home';mode='shopper';render();
}
// While a subscription payment waits for approval, no plan (paid or commission) can be chosen
function planWaitOpen(){
  const s=me&&stores[me.email];
  if(!s||!s.subPay||s.subPay.status!=='pending')return false;
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Please wait','Payment in review')+`<div class="rv-card" style="margin-top:14px"><div class="rv-top"><div class="rv-ico"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div><div><h2 class="rv-title">Please wait about 1 hour</h2><p class="rv-sub">while we approve your already selected payment method.</p></div></div><p class="rv-note muted">Reference: ${esc(s.subPay.code||'-')}</p></div><button class="btn g w nb" style="margin-top:14px" onclick="closeProd()">Close</button>`;
  $('modal').classList.remove('hidden');
  return true;
}
function chooseSub(plan){
  if(!me){show('auth');return}
  const s=stores[me.email];
  if(!s){nav('create');return}
  if(mode!=='merchant'){showSwitchPrompt();return}
  if(planWaitOpen())return;
  const ended=s.plan&&s.plan.startsWith('sub')&&s.subExpiresAt!==undefined&&(!s.subExpiresAt||new Date(s.subExpiresAt)<new Date());
  if(s.plan&&!planResetOpen()&&!ended){toast('Your plan is locked until it ends. You can reset it after the end date.');return}
  if(catOver(plan,s)){openCatTrim(plan,()=>chooseSub(plan));return}
  if(productOver(plan)){openProdTrim(plan,()=>chooseSub(plan));return}
  pendingPlan=plan;subF={mIdx:0,mobile:'',name:'',txn:'',shot:''};
  renderSubPay();$('sheet').classList.add('tall');$('modal').classList.remove('hidden');
}
function subPlanInfo(plan){const [,period,name]=plan.split('-');const p=(PLANS[period]||[]).find(x=>x.n===name)||{p:''};return {period,name,price:p.p}}
function renderSubPay(){
  const info=subPlanInfo(pendingPlan);
  const m=NEX_METHODS[subF.mIdx]||NEX_METHODS[0];
  const chips=NEX_METHODS.map((x,i)=>`<button type="button" class="subchip" style="${i===subF.mIdx?'background:var(--c);border-color:var(--c);color:#fff':''}" onclick="subF.mIdx=${i};renderSubPay()">${esc(x.method)}</button>`).join('');
  const bank=m.bank?`<div style="font-size:14px;margin-top:8px">${esc(m.bank)}</div><div style="font-size:14px;margin-top:4px">Account holder name: <b>${esc(m.title)}</b></div>`:'';
  const card=`<div style="margin-top:14px;border-radius:22px;padding:20px;color:#fff;background:linear-gradient(135deg,var(--c),#8a6dff);box-shadow:0 14px 28px rgba(91,61,245,.3)"><div style="font-size:13px;opacity:.85">${esc(m.method)}</div><div style="font-size:26px;font-weight:800;letter-spacing:1px;margin:8px 0">${esc(m.number)}</div>${bank}<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn sm" style="background:#fff;color:var(--ink)" onclick="copyText('${encodeURIComponent(m.number)}','Account number copied')">Copy number</button>${m.bank?`<button class="btn sm" style="background:#fff;color:var(--ink)" onclick="copyText('${encodeURIComponent(m.title)}','Account holder name copied')">Copy name</button>`:''}</div></div>`;
  $('sheet').innerHTML=sheetHead(esc(info.name),'Subscribe · '+(info.period==='monthly'?'Monthly':'Yearly')+' · '+money(pkr(info.price)))+`<h3 style="margin:16px 0 0">Send money to these account numbers</h3><div class="subchips" style="margin-top:8px">${chips}</div>${card}<div style="display:flex;gap:8px;margin-top:16px"><button class="btn g nb" onclick="closeProd()">Cancel</button><button class="btn p" style="flex:1" onclick="renderSubForm()">Proceed</button></div>`;
}
async function subShot(e){const f=e.target.files[0];subF.shot=f?await fileUrl(f):'';renderSubForm()}
function renderSubForm(){
  const f=subF,info=subPlanInfo(pendingPlan);
  $('sheet').innerHTML=sheetHead(esc(info.name),'Your payment · '+money(pkr(info.price)))+`<div style="background:#faf9ff;border-radius:20px;padding:16px;margin-top:14px"><label>Sender mobile number *</label><input type="tel" value="${esc(f.mobile)}" oninput="subF.mobile=this.value" placeholder="03XX-XXXXXXX"><label>Account holder name *</label><input value="${esc(f.name)}" oninput="subF.name=this.value" placeholder="Name on your account"><label>Transaction ID <span class="muted">(optional)</span></label><input value="${esc(f.txn)}" oninput="subF.txn=this.value" placeholder="e.g. 8F3K2L9P"><label>Screenshot of transaction ID and payment method <span class="muted">(optional)</span></label><input type="file" accept="image/*" onchange="subShot(event)">${f.shot?`<img src="${f.shot}" style="width:100%;border-radius:16px;margin-top:10px;max-height:200px;object-fit:cover">`:''}</div><div style="display:flex;gap:8px;margin-top:16px"><button class="btn g nb" onclick="renderSubPay()">Back</button><button class="btn p" style="flex:1" onclick="submitSub()">Submit payment</button></div>`;
}
async function submitSub(){
  const f=subF,s=stores[me.email];
  if(!f.name.trim()){toast('Enter the account holder name');return}
  if(!PHONE_RE.test(f.mobile||'')){toast('Enter a valid sender mobile number');return}
    const m=NEX_METHODS[f.mIdx]||NEX_METHODS[0];
  const info=subPlanInfo(pendingPlan);
  let rec;
  try{
    rec=await NexoraAPI.submitSubscription({email:me.email,storeName:s.name,plan:info.name,period:info.period,method:m.method,senderMobile:f.mobile.trim(),accountName:f.name.trim(),txnId:f.txn.trim(),screenshot:f.shot||''});
  }catch(e){toast(e.message);return}
  s.subPay={code:rec.id,plan:pendingPlan,status:'pending',method:m.method,name:f.name.trim(),mobile:f.mobile.trim(),txn:f.txn.trim(),shot:f.shot||'',at:rec.submittedAt};
  s.model='sub';
  subF={mIdx:0,mobile:'',name:'',txn:'',shot:''};
  addNotif('Your details are submitted (ref '+rec.id+'). We will approve your details in about 1 hour.','',  '',me.email,{kind:'pay',title:'Details submitted',items:['Reference '+rec.id,'Plan '+info.name+' · '+info.period,'We will approve in about 1 hour']});
  closeProd();
  view='profile';render();
}

// ---- Sync approvals and notifications from the data layer ----
function applyApproved(s,rec){
  s.plan='sub-'+rec.period+'-'+rec.plan;
  s.model='sub';s.planAt=rec.approvedAt||new Date().toISOString();
  const hasPays=(s.pays||[]).length>0;
  s.live=hasPays;
  if(!hasPays&&!s.payNudgeSent){s.payNudgeSent=true;addNotif(NEED_PAY,'addPay')}
  s.subPay=Object.assign({},s.subPay||{},{status:'active',code:rec.id});
  syncCats(s);
}
async function syncServer(){
  if(!me)return;
  const email=me.email;
  try{
    const subs=await NexoraAPI.mySubscriptions(email);
    const s=stores[email];const last=subs[subs.length-1];
    if(s&&last){
      // A renewal on a live store must also clear the review lock when approved
      const waiting=storeUnderReview(s)&&s.subPay.code===last.id;
      if(last.status==='active'&&(!s.live||waiting)){applyApproved(s,last);persist();render()}
      else if(last.status==='rejected'&&s.subPay&&s.subPay.status==='pending'){s.subPay.status='rejected';persist();render()}
      // Payment sent from another device: lock this device's store too
      else if(last.status==='pending'&&!s.subPay){
        s.subPay={code:last.id,plan:'sub-'+last.period+'-'+last.plan,status:'pending',method:last.method,name:last.accountName,mobile:last.senderMobile,txn:last.txnId,shot:'',at:last.submittedAt};
        s.model='sub';persist();render();
      }
    }
    await loadUserData();
  }catch(e){}
}

// ---- Live & plans ----
function renderLive(){
  const s=me&&stores[me.email];
  if(!s){return}
  $('liveTitle').textContent=s.live?'Your store is live':'Go live';
  $('typeSub').classList.toggle('sel',planType==='sub');$('typeComm').classList.toggle('sel',planType==='comm');
  $('subPanel').classList.toggle('hidden',planType!=='sub');$('commPanel').classList.toggle('hidden',planType!=='comm');
  $('perM').classList.toggle('on',period==='monthly');$('perY').classList.toggle('on',period==='yearly');
  $('planScroll').innerHTML=PLANS[period].map((p,i)=>`<div class="plan ${['','b','c'][i]}"><h3>${p.n}</h3><div class="pr">${money(pkr(p.p))}</div><small>per ${period==='monthly'?'month':'year'}</small><ul>${p.f.map(x=>`<li>${x}</li>`).join('')}</ul><button class="btn" onclick="chooseSub('sub-${period}-${p.n}')">Subscribe</button></div>`).join('');
}
function chooseComm(c){goLive('comm-'+c)}
function goLive(plan){
  const s=stores[me.email];
  if(planWaitOpen())return;
  if(catOver(plan,s)){openCatTrim(plan,()=>goLive(plan));return}
  if(s.plan&&!planResetOpen()&&!subEnded(s)){toast('Your plan is locked until it ends. You can reset it after the end date.');return}
  planNotif(plan);
  if(plan.startsWith('comm-B')){
    activate(plan);return;
  }
  // Seller collects from customers: nothing is sent to Stockhaven
  pendingPlan=plan;s.plan=plan;s.model='seller';s.planAt=new Date().toISOString();
  if(setupReady(plan)){activate(plan);return}
  addNotif(NEED_PAY,'addPay');
  toast('Your store is not live yet');
  view='profile';render();
}

// ---- Dashboard & create store ----
function renderDash(){
  if(!me)return;
  const has=!!stores[me.email];
  $('dashHi').textContent='Hi, '+me.name;
  $('dashMsg').textContent=has?'Your store is ready. Add products and go live.':'You have an account. Create your store whenever you are ready.';
  $('dashAct').innerHTML=has?`<button class="btn p" onclick="nav('profile')">Open my store</button>`:`<button class="btn p" onclick="nav('create')">Create my store</button>`;
}
// ---- Social profiles (optional). Choose a platform, then type only the username. ----
const SOCIAL_PLATFORMS=[
  {id:'tiktok',name:'TikTok',base:'https://www.tiktok.com/@',short:'tiktok.com/@',max:24,re:/^[A-Za-z0-9._]+$/},
  {id:'instagram',name:'Instagram',base:'https://www.instagram.com/',short:'instagram.com/',max:30,re:/^[A-Za-z0-9._]+$/},
  {id:'youtube',name:'YouTube',base:'https://www.youtube.com/@',short:'youtube.com/@',max:60,re:/^[A-Za-z0-9._-]+$/},
  {id:'twitter',name:'X (Twitter)',base:'https://x.com/',short:'x.com/',max:15,re:/^[A-Za-z0-9_]+$/},
  {id:'linkedin',name:'LinkedIn',base:'https://www.linkedin.com/in/',short:'linkedin.com/in/',max:100,re:/^[A-Za-z0-9-]+$/}
];
const TIKTOK_NOTE='M12.5.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z';
const SOCIAL_ICON={
  tiktok:'<svg class="soc-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="#25F4EE" transform="translate(-0.9 0)" d="'+TIKTOK_NOTE+'"/><path fill="#FE2C55" transform="translate(0.9 0)" d="'+TIKTOK_NOTE+'"/><path fill="#000" d="'+TIKTOK_NOTE+'"/></svg>',
  instagram:'<svg class="soc-ic" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="igGrad" x1="0" y1="24" x2="24" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".35" stop-color="#FA7E1E"/><stop offset=".6" stop-color="#D62976"/><stop offset="1" stop-color="#962FBF"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#igGrad)"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.2" fill="#fff"/></svg>',
  youtube:'<svg class="soc-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4.5" width="22" height="15" rx="4" fill="#FF0000"/><path d="M10 9l5.2 3-5.2 3z" fill="#fff"/></svg>',
  twitter:'<svg class="soc-ic" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#000"/><path fill="#fff" d="M13.9 10.6 19.3 4.5h-1.3l-4.7 5.3-3.7-5.3H5.3l5.7 8.1-5.7 6.5h1.3l5-5.6 4 5.6h4.3zm-1.8 2-.6-.8-4.6-6.5h2l3.7 5.2.6.8 4.8 6.8h-2z"/></svg>',
  linkedin:'<svg class="soc-ic" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="4" fill="#0A66C2"/><rect x="4.5" y="9" width="3" height="10.5" fill="#fff"/><circle cx="6" cy="5.8" r="1.8" fill="#fff"/><path fill="#fff" d="M10 9h2.9v1.4c.5-.9 1.6-1.7 3.3-1.7 3.2 0 3.8 2.1 3.8 4.8v5.9h-3v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7v5.3H10z"/></svg>'
};
const TRASH_SVG='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>';
// Rows the seller has added, for the create form (c) and the store details form (e)
const socialState={c:[],e:[]};
const socialOpen={c:null,e:null};
// Keeps only the username, even if a full link is pasted
function cleanSocialName(raw){
  let v=String(raw||'').trim();
  v=v.replace(/^https?:\/\//i,'').replace(/^(www\.|m\.)?(tiktok|instagram|youtube|x|twitter|linkedin)\.com\/(in\/|@)?/i,'');
  v=v.replace(/[?#\/].*$/,'').replace(/^@+/,'').trim();
  return v;
}
// Reads the rows of a form into the store's social object. Empty rows are skipped.
function socialFromForm(k){
  const out={tiktok:'',instagram:'',youtube:'',twitter:'',linkedin:''};
  for(const r of socialState[k]){
    const p=SOCIAL_PLATFORMS.find(x=>x.id===r.id);
    if(!p)continue;
    const v=cleanSocialName(r.user);
    if(!v)continue;
    if(v.length>p.max||!p.re.test(v))return {error:p.name+' username can only use letters, numbers and the usual symbols for that site'};
    out[p.id]=v;
  }
  return out;
}
function socialRowsFrom(social){
  const so=social||{};
  return SOCIAL_PLATFORMS.filter(p=>so[p.id]).map(p=>({id:p.id,user:so[p.id]}));
}
function renderSocialEditor(k){
  const box=$(k==='c'?'cSocialList':'eSocialList');
  if(!box)return;
  const rows=socialState[k], open=socialOpen[k];
  const used=rows.map(r=>r.id);
  box.innerHTML=rows.map((r,i)=>{
    const p=SOCIAL_PLATFORMS.find(x=>x.id===r.id);
    const head=p?`${SOCIAL_ICON[p.id]}<span>${p.name}</span>`:'<span class="soc-muted">Choose platform</span>';
    const menu=open===i?`<div class="soc-menu">${SOCIAL_PLATFORMS.filter(x=>x.id===r.id||!used.includes(x.id)).map(x=>`<button type="button" class="soc-opt" data-soc-act="choose" data-k="${k}" data-i="${i}" data-id="${x.id}">${SOCIAL_ICON[x.id]}<span>${x.name}</span></button>`).join('')}</div>`:'';
    return `<div class="soc-item">
      <button type="button" class="soc-pick" data-soc-act="pick" data-k="${k}" data-i="${i}">${head}<i class="soc-caret">▾</i></button>
      ${menu}
      <div class="soc-user">${p?`<span class="soc-base">${p.short}</span>`:''}<input data-soc-user data-k="${k}" data-i="${i}" value="${esc(r.user)}" placeholder="username" ${p?'':'disabled'} autocapitalize="off" autocomplete="off" spellcheck="false"></div>
      <div class="soc-foot"><button type="button" class="soc-del" data-soc-act="del" data-k="${k}" data-i="${i}">${TRASH_SVG}<span>Remove</span></button></div>
    </div>`;
  }).join('');
  const add=document.querySelector('[data-soc-act="add"][data-k="'+k+'"]');
  if(add)add.disabled=rows.length>=SOCIAL_PLATFORMS.length;
}
// Social profile rows are kept on the account (on the server), so they survive a reload.
let socialSaveTimer=null;
function scheduleSocialSave(){
  clearTimeout(socialSaveTimer);
  socialSaveTimer=setTimeout(()=>{
    if(me&&catalogueLoaded)NexoraAPI.saveUserState(accountStatePayload()).catch(()=>{});
  },500);
}
function accountStatePayload(){
  return {cart,ci,paidStores,fc};
}
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-soc-act]');
  if(!t)return;
  const k=t.dataset.k, act=t.dataset.socAct, i=Number(t.dataset.i);
  if(act==='add'){
    if(socialState[k].length>=SOCIAL_PLATFORMS.length)return;
    socialState[k].push({id:'',user:''});
    socialOpen[k]=socialState[k].length-1;
  }else if(act==='pick'){
    socialOpen[k]=socialOpen[k]===i?null:i;
  }else if(act==='choose'){
    socialState[k][i].id=t.dataset.id;
    socialOpen[k]=null;
  }else if(act==='del'){
    socialState[k].splice(i,1);
    socialOpen[k]=null;
  }
  renderSocialEditor(k);
});
document.addEventListener('input',e=>{
  const inp=e.target.closest&&e.target.closest('[data-soc-user]');
  if(!inp)return;
  const k=inp.dataset.k, i=Number(inp.dataset.i);
  if(socialState[k][i])socialState[k][i].user=inp.value;
});
async function createStore(){
  if(!me)return;
  const shop=$('cShop').value.trim();
  if(!shop){toast('Enter your shop name');return}
  if(!catPicks.length){toast('Choose at least one category');return}
  let cats=catPicks.filter(c=>c!=='Other');
  if(catPicks.includes('Other')){const o=$('catOther').value.trim();if(!o){toast('Type your category in the box');return}cats.push(o)}
  const loc=($('cLoc').value||'').trim();
  const soc=socialFromForm('c');
  if(soc.error){toast(soc.error);return}
  draft={name:shop,cats,category:cats.join(', '),location:loc,color:cColor||DEFAULT_COLOR,bg:createPics.bg,logo:createPics.logo,social:soc};
  socialState.c=[];socialOpen.c=null;
  prods[me.email]=prods[me.email]||[];
  toast('Store created. Here is a preview.');view='preview';render();
}

function shareStore(){
  if(!me||!stores[me.email])return;
  const slug=stores[me.email].name.toLowerCase().replace(/\s+/g,'-');
  const link='nexora.app/'+slug;
  try{navigator.clipboard&&navigator.clipboard.writeText(link)}catch(e){}
  toast('Store link: '+link);
}
// The limit applies only once the store is live. Before that, the seller can add as many products as they like.
function planLimit(){
  const s=me&&stores[me.email];
  if(!s||!s.live)return Infinity;
  const p=s.plan||'';
  if(p.startsWith('comm'))return Infinity;
  if(p.includes('Gold'))return 200;
  if(p.includes('Pro'))return Infinity;
  return 50;
}
// Only products that are not on hold count towards the live limit
function liveProductCount(){return (prods[me.email]||[]).filter(p=>!p.hold).length}
function overLimit(extra){
  const limit=planLimit();
  if(limit===Infinity)return false;
  return liveProductCount()+extra>limit;
}
// Once the store is live, if there are more products than the plan allows, the seller chooses which go live.
// The others stay saved on hold and can be switched on later.
var liveChoiceOpen=false;
// ---- Before payment: products above the plan limit (Starter 50, Gold 200, Pro unlimited) ----
function planLimitFor(plan){
  if(!plan||!plan.startsWith('sub'))return Infinity;
  const tier=plan.split('-')[2];
  if(tier==='Gold')return 200;
  if(tier==='Pro')return Infinity;
  return 50;
}
// Products that will show (not on hold)
function shownCount(){return (prods[me.email]||[]).filter(p=>!p.hold).length}
var prodTrimLim=0,prodTrimRetry=null;
// True only when more products would show than the chosen plan allows. Otherwise no chooser opens.
function productOver(plan){
  const lim=planLimitFor(plan);
  return lim!==Infinity && shownCount()>lim;
}
function openProdTrim(plan,retry){
  const list=prods[me.email]||[];
  prodTrimLim=planLimitFor(plan);prodTrimRetry=retry;
  const rows=list.map((p,i)=>`<label style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px"><input type="checkbox" data-trim="${i}" ${p.hold?'':'checked'} onchange="prodTrimChanged()" style="width:auto"><span style="min-width:0"><b>${esc(p.name)}</b><br><span class="muted" style="font-size:12px">PKR ${esc(String(p.price))}</span></span></label>`).join('');
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Choose your products','Plan: '+esc(planName(plan)))+`<p class="muted" style="margin-top:12px;line-height:1.6">You have ${list.length} products. This plan shows up to ${prodTrimLim}. Tick the ones to show. The others stay saved and you can switch them on later.</p><p id="trimCount" style="font-weight:700;margin-top:8px"></p><div style="margin-top:6px;max-height:55vh;overflow:auto">${rows}</div><div style="display:flex;gap:8px;margin-top:16px"><button class="btn g nb" onclick="closeProd()">Cancel</button><button class="btn p nb" onclick="applyProdTrim()">Continue</button></div>`;
  $('modal').classList.remove('hidden');
  prodTrimChanged();
}
function prodTrimChanged(){
  const boxes=[...document.querySelectorAll('#sheet input[data-trim]')];
  const ticked=boxes.filter(b=>b.checked).length;
  boxes.forEach(b=>{if(!b.checked)b.disabled=ticked>=prodTrimLim});
  const c=$('trimCount');if(c)c.textContent=ticked+' of '+prodTrimLim+' ticked';
}
function applyProdTrim(){
  const list=prods[me.email]||[];
  const boxes=[...document.querySelectorAll('#sheet input[data-trim]')];
  const ticked=boxes.filter(b=>b.checked).length;
  if(ticked>prodTrimLim){toast('Tick no more than '+prodTrimLim+' products');return}
  boxes.forEach(b=>{const p=list[Number(b.dataset.trim)];if(p)p.hold=!b.checked});
  persist();closeProd();
  toast(ticked+' products will show. The others are on hold.');
  const retry=prodTrimRetry;prodTrimRetry=null;
  if(retry)retry();
}
function checkLiveChoice(){
  const s=me&&stores[me.email];
  if(!s||!s.live||liveChoiceOpen)return;
  const limit=planLimit();
  if(limit===Infinity)return;
  const list=prods[me.email]||[];
  if(liveProductCount()<=limit)return;
  liveChoiceOpen=true;
  const rows=list.map((p,i)=>`<label style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px"><input type="checkbox" data-live="${i}" ${p.hold?'':'checked'} onchange="liveChoiceChanged()" style="width:auto"><span style="min-width:0"><b>${esc(p.name)}</b><br><span class="muted" style="font-size:12px">PKR ${esc(String(p.price))}</span></span></label>`).join('');
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Choose your live products','Live limit: '+limit)+`<p class="muted" style="margin-top:12px">Your plan shows up to ${limit} products. Tick the ones to show. The others stay saved and you can switch them on later.</p><p id="liveCount" style="font-weight:700;margin-top:8px"></p><div style="margin-top:6px">${rows}</div><div style="display:flex;gap:8px;margin-top:16px"><button class="btn p w" onclick="applyLiveChoice()">Save my choice</button></div>`;
  $('modal').classList.remove('hidden');
  liveChoiceChanged();
}
function liveChoiceChanged(){
  const limit=planLimit();
  const boxes=[...document.querySelectorAll('#sheet input[data-live]')];
  const ticked=boxes.filter(b=>b.checked).length;
  boxes.forEach(b=>{if(!b.checked)b.disabled=ticked>=limit});
  const c=$('liveCount');if(c)c.textContent=ticked+' of '+limit+' ticked';
}
function applyLiveChoice(){
  const list=prods[me.email]||[];
  const boxes=[...document.querySelectorAll('#sheet input[data-live]')];
  const ticked=boxes.filter(b=>b.checked).length;
  if(ticked>planLimit()){toast('Tick no more than '+planLimit()+' products');return}
  boxes.forEach(b=>{const p=list[Number(b.dataset.live)];if(p)p.hold=!b.checked});
  liveChoiceOpen=false;
  persist();closeProd();
  toast(ticked+' products are live. The others are on hold.');
  render();
}

// ---- Subcategory suggestions ----
const SUBS={
beauty:['Hair styling','Hair coloring','Facials','Waxing','Threading','Manicure','Pedicure','Bridal makeup','Party makeup','Hair treatment','Massage','Skin care','Body spa','Beard grooming','Eyebrow shaping'],
services:['Logo design','Web development','Mobile app','UI/UX design','SEO','Social media management','Content writing','Video editing','Photography','Translation','Data entry','Accounting','Consulting','Tutoring','Graphic design'],
food:['Breakfast','Lunch deals','Dinner','Desserts','Beverages','Fresh juice','Custom cakes','Combo meals','Fast food','Catering packages','Vegan','Snacks','Coffee drinks','Bakery items','Family meals'],
fashion:['Unstitched suits','Stitched suits','Formal wear','Casual wear','Bridal wear','Kids wear','Shoes','Bags','Jewelry','Accessories','Winter wear','Summer wear','Sportswear','Eyewear','Watches'],
tech:['Smartphones','Laptops','Accessories','Chargers','Headphones','Smart watches','Gaming consoles','Repairs','Home appliances','Kitchen appliances','Cables','Power banks','Cameras','Tablets','Speakers'],
health:['Medicines','Vitamins','Supplements','Skin care','Medical devices','Herbal remedies','First aid','Personal care','Pet food','Pet grooming','Eye care','Dental care','Baby care','Fitness','Wellness'],
dental:['Teeth cleaning','Teeth whitening','Dental implants','Braces and aligners','Root canal','Tooth extraction','Dental checkup','Kids dentistry','Cosmetic dentistry','Dentures','Dental X-ray','Gum treatment','Orthodontics','Dental fillings','Emergency dental care'],
general:['Services','Products','Packages','Custom orders','Bulk orders','Gift items','Seasonal','Deals','New arrivals','Best sellers','Clearance','Essentials','Premium','Starter kits','Workshops']
};
function groupOf(c){
  c=(c||'').toLowerCase();
  if(/dental|dentist|teeth|orthodont/.test(c))return 'dental';
  if(/electronic|mobile|computer|gaming|appliance|car|auto|tyre|bike|laptop|phone|hardware/.test(c))return 'tech';
  if(/salon|beauty|spa|makeup|nail|parlour|cosmetic|skin|hair|perfume|barber/.test(c))return 'beauty';
  if(/cafe|restaurant|bakery|food|kitchen|catering|sweet|grocery|meat|dairy|dry fruit|tea|spice|honey|fresh|cloud/.test(c))return 'food';
  if(/cloth|fashion|men|women|kid|shoe|bag|jewel|watch|eyewear|tailor|boutique|fabric|handloom|unstitched/.test(c))return 'fashion';
  if(/pharm|dispens|clinic|dental|optical|medical|health|supplement|herbal|vet|pet|fitness|yoga|sport|wellness|ayur/.test(c))return 'health';
  if(/freelanc|design|web|software|digital|photo|video|writ|translat|tutor|consult|account|legal|marketing|service|develop|academy|class|lesson|course|event|wedding|decor|print|construct|paint|plumb|electric|clean|laundry|interior|architect|travel|tour|hotel|real estate/.test(c))return 'services';
  return 'general';
}
function renderSubs(){
  if(!me)return;
  const cat=draft?draft.category:(stores[me.email]?stores[me.email].category:'');
  const pn=($('aName').value||'').trim().toLowerCase();
  const isMatch=s=>!!pn&&pn.split(' ').some(w=>w.length>2&&s.toLowerCase().includes(w));
  const base=SUBS[groupOf(cat)]||SUBS.general;
  const list=[...base.filter(isMatch),...base.filter(s=>!isMatch(s))];
  const q=($('aSub').value||'').trim().toLowerCase();
  const hits=list.filter(s=>s.toLowerCase().includes(q));
  $('subList').innerHTML=hits.map(s=>`<button type="button" class="subchip" onclick="pickSub('${s}')">${s}</button>`).join('');
  $('subHint').textContent=hits.length?'Suggested for '+(draft?draft.name:stores[me.email].name):'No match. Your own subcategory will be used.';
}
function pickSub(s){$('aSub').value=s;renderSubs()}

// ---- Onboarding: skip, products added pop-up, go live ----
function skipProducts(){
  if(!me)return;
  ensureStore();
  mode='merchant';backTo=null;
  view='golive';render();window.scrollTo(0,0);
}
function renderGoLive(){
  const s=me&&stores[me.email];
  if(!s)return;
  $('glName').textContent=s.name;
}
function makeStoreLive(){
  if(!me||!stores[me.email])return;
  mode='merchant';planType='sub';
  nav('live');
}
function showProductsAdded(){
  $('sheet').classList.remove('tall');
  $('sheet').innerHTML=sheetHead('Products added','Next step')+`<p style="margin:14px 0 0;font-size:17px;font-weight:700">Your products added, now go live.</p><button class="btn p w" style="margin-top:16px" onclick="goLiveAfterProducts()">Go live</button>`;
  $('modal').classList.remove('hidden');
}
function goLiveAfterProducts(){
  closeProd();
  if(!me||!stores[me.email])return;
  ensureStore();
  mode='merchant';planType='sub';
  nav('live');
}

// ---- Confirm products and create store ----
function confirmAdd(){
  if(me&&$('aName')&&$('aName').value.trim()){const pending=productFromForm();if(pending){queue.push(pending);clearForm();}}
  if(!me){show('auth');return}
  if(!draft&&!queue.length){toast('Add at least one product');return}
  if(overLimit(queue.length)){toast('Your plan allows '+planLimit()+' products. Upgrade to add more.');return}
  if(draft){
    if(!stores[me.email])stores[me.email]={name:draft.name,category:draft.category,cats:draft.cats,location:draft.location||'',color:draft.color||DEFAULT_COLOR,bg:draft.bg,logo:draft.logo,social:draft.social||{tiktok:'',instagram:''},live:false,plan:null};
    draft=null;draftClear('create_draft');setTimeout(liveNudge,300);
  }
  prods[me.email]=(prods[me.email]||[]).concat(queue);
  queue=[];persist();draftClear('product_draft');
  if(stores[me.email]&&!stores[me.email].live&&backTo!=='products'){showProductsAdded();return}
  toast('Products added');
  view='profile';render();
}

// ---- Store color, product form helpers, preview ----
let cColor=null;
let addMode='one';
function buildCSw(){$('cSw').innerHTML=SWATCH.map(c=>`<div class="sw ${cColor===c?'sel':''}" style="background:${c}" onclick="cColor='${c}';buildCSw()"></div>`).join('')+`<button type="button" class="btn g sm" onclick="cColor=null;buildCSw()">Default</button>`}
function renderAddMode(){
  const csv=addMode==='csv';
  $('csvBox').classList.toggle('hidden',!csv);
  $('oneBox').classList.toggle('hidden',csv);
  $('amOne').classList.toggle('on',!csv);
  $('amCsv').classList.toggle('on',csv);
  $('tplAdd').href='data:text/csv;charset=utf-8,'+encodeURIComponent('name,price,code,subcategory,description,image,variants,discount_pct,discount_expiry\nRed Rose Cake,2500,CK-01,Cakes,"Fresh red velvet cake, with rose cream",red-rose.jpg,,20,2026-12-31');
}
function renderPreview(){
  const d=draft||(me&&stores[me.email]);
  if(!d){view='dash';render();return}
  const col=d.color||DEFAULT_COLOR;
  $('prBanner').style.background=d.bg?`url('${d.bg}') center/cover no-repeat`:`linear-gradient(135deg,${col},${col}bb)`;
  $('prLogo').style.backgroundImage=d.logo?`url('${d.logo}')`:'';
  $('prLogo').textContent=d.logo?'':d.name[0];
  $('prName').textContent=d.name;
  $('prMeta').textContent=d.category;
  $('prSw').innerHTML=SWATCH.map(c=>`<div class="sw ${col===c?'sel':''}" style="background:${c}" onclick="setDraftColor('${c}')"></div>`).join('');
}
function setDraftColor(c){if(draft){draft.color=c;renderPreview()}}

// ---- Services, product details, search, account ----
let editIdx=null,backTo=null;
let selIdx=new Set();
let searchMode='services';
const REG=[];
function reg(p,s){REG.push({p,s});return REG.length-1}
function openProd(i){
  const {p,s}=REG[i];curProd=p;curStore=s;curVariant=null;pickMode=null;
  const price=p.pct?Math.round(p.price*(1-p.pct/100)):p.price;
  const gallery=(p.imgs||[]).length?p.imgs.slice(0,MAX_PRODUCT_PHOTOS).map((u,j)=>`<div style="background-image:url('${u}');cursor:zoom-in" onclick="openImageViewer(${i},${j})"></div>`).join(''):`<div style="display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,${s.color},#a390ff);color:#fff;font-weight:800;font-size:40px">${esc((p.name||'?')[0])}</div>`;
  $('sheet').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="muted">${esc(s.name)}</span><button class="btn g sm nb" onclick="closeProd()">Close</button></div><h2 style="margin:10px 0 4px">${esc(p.name)}</h2><p class="muted">${esc(s.category)}${p.sub?' · '+esc(p.sub):''}${p.code?' · Code '+esc(p.code):''}</p>${NexoraReviews.badge(storeKeyOf(s),p,{full:true})}<div class="price" style="font-size:22px">${money(price)}${p.pct?` <s>${money(p.price)}</s> · ${p.pct}% off`:''}</div>${p.pct?`<div class="exp">${p.exp==='No expiry'?'No expiry':'Ends '+esc(p.exp)}</div>`:''}<div class="gallery">${gallery}</div>${p.desc?`<p class="muted" style="white-space:pre-wrap;margin:12px 0 0">${esc(p.desc)}</p>`:''}${modeBlock(s)}${variantBlock(p)}`;
  $('modal').classList.remove('hidden');
}
let viewerPhotos=[],viewerIdx=0,viewerCloseTimer=null,viewerLoadToken=0;
// The box takes the photo's own size. Photos bigger than the screen are scaled down to fit the full width or height.
function sizeViewerBox(w,h){
  const k=Math.min(1,window.innerWidth/w,window.innerHeight/h);
  const box=$('ivBox');
  box.style.width=Math.max(1,Math.round(w*k))+'px';
  box.style.height=Math.max(1,Math.round(h*k))+'px';
  // Arrows are hidden on very small photos so they do not cover the picture
  const small=Math.round(w*k)<140||Math.round(h*k)<140;
  $('ivPrev').classList.toggle('hidden',small||viewerPhotos.length<2);
  $('ivNext').classList.toggle('hidden',small||viewerPhotos.length<2);
}
function renderImageViewer(){
  const src=viewerPhotos[viewerIdx];
  const token=++viewerLoadToken;
  const img=$('imgViewerImg');
  $('imgViewerCount').textContent=(viewerIdx+1)+' / '+viewerPhotos.length;
  const pre=new Image();
  pre.onload=()=>{
    if(token!==viewerLoadToken)return;
    sizeViewerBox(pre.naturalWidth,pre.naturalHeight);
    img.style.opacity='0';
    img.src=src;
    requestAnimationFrame(()=>{img.style.opacity='1'});
  };
  pre.src=src;
}
function openImageViewer(regIdx,j){
  const e=REG[regIdx];if(!e)return;
  viewerPhotos=(e.p.imgs||[]).slice(0,MAX_PRODUCT_PHOTOS);
  if(!viewerPhotos.length)return;
  viewerIdx=j||0;
  clearTimeout(viewerCloseTimer);
  const v=$('imgViewer');
  v.classList.remove('hidden');
  renderImageViewer();
  // start the fade-in on the next frame so the transition plays
  requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.add('show')));
}
function stepImage(d){
  if(!viewerPhotos.length)return;
  viewerIdx=(viewerIdx+d+viewerPhotos.length)%viewerPhotos.length;
  renderImageViewer();
}
function closeImageViewer(){
  const v=$('imgViewer');
  v.classList.remove('show');
  viewerLoadToken++;
  clearTimeout(viewerCloseTimer);
  viewerCloseTimer=setTimeout(()=>{v.classList.add('hidden');viewerPhotos=[]},300);
}
document.addEventListener('keydown',e=>{
  if($('imgViewer')&&!$('imgViewer').classList.contains('hidden')){
    if(e.key==='Escape')closeImageViewer();
    if(e.key==='ArrowRight')stepImage(1);
    if(e.key==='ArrowLeft')stepImage(-1);
  }
});
function closeProd(){ordersView=false;$('modal').classList.add('hidden');$('sheet').classList.remove('tall')}
function ownerCard(p,s,i){
  const cover=p.imgs&&p.imgs[0]?thumbOf(p.imgs[0]):'';
  return `<div class="pcard">${p.pct?`<span class="off">-${p.pct}%</span>`:''}<div class="img"${cover?` data-bg="${esc(cover)}"`:''}>${cover?'':esc((p.name||'?')[0])}</div><b>${esc(p.name)}</b><small>${esc(s.name)}${p.sub?' · '+esc(p.sub):''}</small><div class="price">${p.variants&&p.variants.length?p.variants.length+' options, from '+money(Math.min(...p.variants.map(v=>Number(v.price)))):money(p.price)}</div><div class="acts" style="display:flex;gap:6px;margin-top:8px"><button class="btn g sm" onclick="editProduct(${i})">Edit</button><button class="btn g sm" style="color:#c00" onclick="deleteProduct(${i})">Delete</button></div><label class="check" style="margin:8px 0 0;font-size:12px"><input type="checkbox" style="width:auto" ${selIdx.has(i)?'checked':''} onchange="selProd(${i},this.checked)">Select</label></div>`;
}
function selProd(i,on){if(on)selIdx.add(i);else selIdx.delete(i)}
function selectAllProds(){selIdx=new Set((prods[me.email]||[]).map((_,i)=>i));renderProducts()}
function afterProdSave(added){
  if(added&&me&&stores[me.email]&&!stores[me.email].live&&backTo!=='products'){showProductsAdded();return}
  if(added)toast('Product saved');
  if(backTo==='products')openProducts();else nav('profile');
}
function deleteProduct(i){
  const p=prods[me.email][i];if(!p||!confirm('Delete "'+p.name+'"? This cannot be undone.'))return;
  prods[me.email].splice(i,1);selIdx=new Set();persist();
  toast('Product deleted');render();
}
function deleteSelected(){
  if(!selIdx.size){toast('Select products first');return}
  if(!confirm('Delete '+selIdx.size+' selected product(s)? This cannot be undone.'))return;
  prods[me.email]=(prods[me.email]||[]).filter((_,i)=>!selIdx.has(i));
  selIdx=new Set();persist();toast('Selected products deleted');render();
}
function editProduct(i){
  const p=prods[me.email][i];editIdx=i;
  $('aName').value=p.name;$('aPrice').value=p.price;$('aCode').value=p.code||'';$('aSub').value=p.sub||'';$('aDesc').value=p.desc||'';
  $('aDisc').checked=!!p.pct;$('discBox').classList.toggle('hidden',!p.pct);$('aPct').value=p.pct||'';
  $('aExp').value=(p.exp&&p.exp!=='No expiry')?p.exp:'';$('aNoExp').checked=p.exp==='No expiry';
  imgs=(p.imgs||[]).slice();variants=(p.variants||[]).slice();renderVariants();
  addMode='one';view='add';render();
}
function productFromForm(){
  const name=$('aName').value.trim(),price=Number($('aPrice').value);
  const pct=$('aDisc').checked?Number($('aPct').value):0;
  const exp=$('aNoExp').checked?'No expiry':$('aExp').value;
  const bad=[];
  if(!name)bad.push('aName');
  if(!price&&!variants.length)bad.push('aPrice');
  if($('aDisc').checked&&!pct)bad.push('aPct');
  if($('aDisc').checked&&!$('aNoExp').checked&&!exp)bad.push('aExp');
  if(bad.length){markBad(bad);toast(!name?'Enter the product name':(!price&&!variants.length)?'Enter a price or add variants':'Check the highlighted discount fields');return null}
  return {name,price,code:$('aCode').value.trim(),sub:$('aSub').value.trim(),desc:($('aDesc')?$('aDesc').value.trim():''),imgs:imgs.slice(0,MAX_PRODUCT_PHOTOS),pct,exp,variants:variants.slice()};
}
function clearForm(){
  ['aName','aPrice','aCode','aSub','aPct','aExp','aDesc'].forEach(i=>{if($(i))$(i).value=''});
  document.querySelectorAll('.bad').forEach(el=>el.classList.remove('bad'));
  $('aDisc').checked=false;$('aNoExp').checked=false;$('discBox').classList.add('hidden');
  imgs=[];variants=[];renderImgThumbs();renderVariants();
}
function ensureStore(){
  if(!draft)return;
  if(!stores[me.email])stores[me.email]={name:draft.name,category:draft.category,cats:draft.cats,location:draft.location||'',color:draft.color||DEFAULT_COLOR,bg:draft.bg,logo:draft.logo,social:draft.social||{tiktok:'',instagram:''},live:false,plan:null};
  draft=null;draftClear('create_draft');setTimeout(liveNudge,300);
}
function saveOne(){
  if(!me){show('auth');return}
  const p=productFromForm();if(!p)return;
  if(editIdx!==null){
    prods[me.email][editIdx]=p;editIdx=null;clearForm();
    persist();toast('Product updated');afterProdSave(false);return;
  }
  if(overLimit(1)){toast('Your plan allows '+planLimit()+' products. Upgrade to add more.');return}
  ensureStore();
  prods[me.email]=(prods[me.email]||[]).concat([p]);
  clearForm();saveProductDraft();persist();afterProdSave(true);
}
function renderImgThumbs(){
  $('aThumbs').innerHTML=imgs.map((u,i)=>`<div style="background-image:url('${u}')"><button class="x" type="button" onclick="rmImg(${i})">×</button></div>`).join('');
}
function rmImg(i){imgs.splice(i,1);renderImgThumbs()}
function setSearch(m){
  searchMode=m;
  $('tgS').classList.toggle('on',m==='stores');$('tgV').classList.toggle('on',m==='services');
  $('q').placeholder=m==='stores'?'Search stores or categories':'Search services';
  $('listHead').textContent=m==='stores'?'Stores':'Services';
  renderStores();
}
function renderServiceResults(){
  if(!publicLoaded||loadFailed){$('storeGrid').innerHTML=listState('');return}
  const q=($('q').value||'').trim().toLowerCase();
  const out=[];
  Object.keys(prods).forEach(id=>{
    const s=stores[id];if(!s||!s.live)return;
    (prods[id]||[]).forEach(p=>{
      const hay=(p.name+' '+(p.sub||'')).toLowerCase();
      if(!q||hay.includes(q))out.push({p,s});
    });
  });
  pagedGrid('storeGrid',out,({p,s})=>pcard(p,s,p.pct?Math.round(p.price*(1-p.pct/100)):null),'<p class="muted" style="grid-column:1/-1">No services match your search.</p>');
}
function renderAccount(){
  if(!me)return;
  $('accName').value=me.name;$('accEmail').value=me.email;$('accMobile').value=me.mobile||'';
  $('accOld').value='';$('accNew').value='';$('accNew2').value='';
}
// Saves name, email and mobile to the database. The server checks that they are unique.
async function saveAccount(){
  const name=$('accName').value.trim(),email=$('accEmail').value.trim().toLowerCase(),mobile=$('accMobile').value.trim();
  if(!name||!email||!mobile){toast('Name, email and mobile are required');return}
  let user;
  try{user=await NexoraAPI.saveAccount({name,email,mobile})}catch(e){toast(e.message);return}
  if(email!==me.email){
    if(stores[me.email]){stores[email]=stores[me.email];delete stores[me.email];}
    if(prods[me.email]){prods[email]=prods[me.email];delete prods[me.email];}
  }
  me.name=user.name;me.email=user.email;me.mobile=user.mobile;
  persist();toast('Details saved');
}
async function deleteAccount(){
  if(!confirm('Delete your account? Your store will be hidden. Log in again within 30 days to restore it.'))return;
  try{await NexoraAPI.requestDeleteAccount()}catch(e){toast(e.message);return}
  me=null;mode='shopper';toast('Account scheduled for deletion');view='home';render();
}
async function changePass(){
  const o=$('accOld').value,n=$('accNew').value,n2=$('accNew2').value;
  if(n.length<6){toast('New password needs 6+ characters');return}
  if(n!==n2){toast('New passwords do not match');return}
  try{await NexoraAPI.changePassword(o,n)}catch(e){toast(e.message);return}
  renderAccount();toast('Password changed');
}
function sendReset(){
  const link='https://nexora.app/reset?token='+Math.random().toString(36).slice(2,10);
  const box=$('resetBox');
  box.innerHTML=`Reset link sent to <b>${esc(me.email)}</b>. For testing, the link is:<br><span style="word-break:break-all">${link}</span>`;
  box.classList.remove('hidden');
}

// ---- Store page ----
let viewingStore=null;
function openStorePage(id){viewingStore=id;nav('store')}
function renderStoreStatus(s){
  const st=$('stStatus'),hx=$('stHours');if(!st||!hx)return;
  if(!s.hours){st.innerHTML='';hx.innerHTML='';return}
  const now=new Date();const k=HOUR_DAYS[(now.getDay()+6)%7][0];const d=s.hours[k];
  let open=false;
  if(d&&d.open&&d.all24)open=true;
  else if(d&&d.open){const t=now.getHours()*60+now.getMinutes();const [fh,fm]=d.from.split(':').map(Number),[th,tm]=d.to.split(':').map(Number);open=t>=fh*60+fm&&t<th*60+tm}
  st.innerHTML=`<span style="display:inline-block;padding:6px 14px;border-radius:999px;font-weight:800;font-size:13px;color:#fff;background:${open?'#0a7d4f':'#8a2a3b'}">${open?'Open now':'Closed now'}</span>`;
  hx.innerHTML='<div class="hrs">'+HOUR_DAYS.map(([kk,n])=>{const x=s.hours[kk];return `<div><span>${n}</span><b>${x&&x.open?(x.all24?'24 hours':esc(x.from)+' to '+esc(x.to)):'Closed'}</b></div>`}).join('')+'</div>';
}
function renderStorePage(){
  const s=stores[viewingStore];
  if(!s||!s.live){nav('home');return}
  $('stBanner').style.background=s.bg?`url('${s.bg}') center/cover no-repeat`:`linear-gradient(135deg,${s.color},${s.color}bb)`;
  $('stLogo').style.backgroundImage=s.logo?`url('${s.logo}')`:'';
  $('stLogo').textContent=s.logo?'':s.name[0];
  $('stName').textContent=s.name;
  $('stMeta').textContent=s.category+' · '+storeLoc(s);
  $('stRating').innerHTML=NexoraReviews.storeBadge(viewingStore);
  const so=s.social||{};
  $('stSocial').innerHTML=SOCIAL_PLATFORMS.filter(p=>so[p.id])
    .map(p=>`<a class="soc-link soc-${p.id}" href="${p.base}${encodeURIComponent(so[p.id])}" target="_blank" rel="noopener" aria-label="${p.name}: ${esc(so[p.id])}" title="${p.name}">${SOCIAL_ICON[p.id]}</a>`)
    .join('');
  renderStoreStatus(s);
  const list=prods[viewingStore]||[];
  $('stProducts').innerHTML=list.length?list.map(p=>pcard(p,s,p.pct?Math.round(p.price*(1-p.pct/100)):null)).join(''):'<p class="muted" style="grid-column:1/-1">This store has no products yet.</p>';
  lazyPhotos($('stProducts'));
}

// ---- Variants (size, flavor, plate, etc.) ----
let variants=[];
let curProd=null;let pickMode=null;
function renderVariants(){
  $('varList').innerHTML=variants.map((v,i)=>`<div style="display:flex;justify-content:space-between;align-items:center;background:#faf9ff;border-radius:12px;padding:10px 12px;margin-bottom:6px;font-size:14px"><span><b>${esc(v.name)}</b> · PKR ${v.price}</span><button type="button" class="btn g sm" onclick="removeVariant(${i})" style="color:#c00">Remove</button></div>`).join('');
}
function addVariant(){
  const n=$('vName').value.trim(),p=Number($('vPrice').value);
  if(!n||!p){toast('Enter a variant name and price');return}
  variants.push({name:n,price:p});
  $('vName').value='';$('vPrice').value='';renderVariants();
}
function removeVariant(i){variants.splice(i,1);renderVariants()}
function variantBlock(p){
  const vs=p.variants||[];
  if(!vs.length)return `<div style="margin-top:14px">${cartBtnHtml()}</div>`;
  return `<div style="margin-top:14px"><b style="font-size:14px">Choose an option</b><div class="subchips" style="margin-top:8px">${vs.map((v,i)=>`<button type="button" class="subchip variantChip" onclick="pickVariant(${i})">${esc(v.name)} · ${money(v.price)}</button>`).join('')}</div><p class="muted" id="vTotal" style="margin:10px 0 0">Pick an option to see its price.</p>${cartBtnHtml()}</div>`;
}
function pickVariant(i){
  curVariant=i;if($('cartSlot'))$('cartSlot').outerHTML=cartBtnHtml();const v=curProd.variants[i];
  $('vTotal').textContent='Selected: '+v.name+' · '+money(v.price);
  document.querySelectorAll('#sheet .variantChip').forEach((b,j)=>{b.style.borderColor=j===i?'var(--c)':'';b.style.color=j===i?'#fff':'';b.style.background=j===i?'var(--c)':''});
}

// ---- Orders: checkout, WhatsApp, saving ----
let orders=[];
let curStore=null,curVariant=null;
let orderDraft=null;
const SAVE_URL='';
const PHONE_RE=/^[0-9+\-\s]{10,15}$/;
const NEX_PAY={method:'JazzCash',number:'03016114526',title:'Amjad Aziz Khan'};
function saveRecord(kind,obj){
  if(!SAVE_URL)return;
  fetch(SAVE_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,record:obj})}).catch(()=>{});
}
function shareLink(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
function waShare(text){shareLink('https://wa.me/?text='+encodeURIComponent(text))}
function storeKeyOf(s){return Object.keys(stores).find(k=>stores[k]===s)}
// The store of the open product. The catalogue reloads replace the store objects, so find the store again by its product.
function currentStoreKey(){
  const k=storeKeyOf(curStore);
  if(k)return k;
  const pid=curProd&&curProd.pid,nm=curProd&&curProd.name;
  const found=Object.keys(prods).find(sk=>(prods[sk]||[]).some(p=>pid?p.pid===pid:p.name===nm));
  if(found&&stores[found])curStore=stores[found];
  return found||null;
}
function priceNow(p,unit){
  if(!p.pct)return unit;
  if(p.exp!=='No expiry'&&p.exp<new Date().toISOString().slice(0,10))return unit;
  return Math.round(unit*(1-p.pct/100));
}
function paymentInfo(s){
  if(s.mode==='comm'&&s.comm==='B')return {method:'nexora',label:'Paid to Stockhaven',details:NEX_PAY};
  return {method:'seller',label:'Paid to seller',details:s.pay||{method:'Not added yet',number:'Seller has not added payment details',title:'-'}};
}
function startOrder(){
  const vs=curProd.variants||[];
  if(vs.length&&curVariant===null){toast('Pick an option first');return}
  const v=vs.length?vs[curVariant]:null;
  orderDraft={key:currentStoreKey(),p:curProd,s:curStore,variant:v?v.name:'',unit:v?Number(v.price):Number(curProd.price),qty:1,name:'',phone:'',mode:(pickMode&&fulfilFor(curStore).includes(pickMode))?pickMode:fulfilFor(curStore)[0],address:'',notes:'',txn:''};
  renderOrderSheet();
  $('modal').classList.remove('hidden');
}
function readOrderForm(){
  const d=orderDraft;
  if($('oName')){d.name=$('oName').value.trim();d.phone=$('oPhone').value.trim();d.mode=$('oMode').value;d.address=$('oAddr').value.trim();d.notes=$('oNotes').value.trim();d.txn=$('oTxn').value.trim()}
  return d;
}
function changeQty(n){const d=readOrderForm();d.qty=Math.max(1,d.qty+n);renderOrderSheet()}
function checksOf(d){
  return [['Name',!!d.name],['Mobile number',PHONE_RE.test(d.phone||'')],['Address or details',!needsAddr(d.mode)||!!d.address]];
}
function checkNow(){
  readOrderForm();renderOrderSheet();
  const miss=checksOf(orderDraft).filter(c=>!c[1]).map(c=>c[0]);
  toast(miss.length?'Missing: '+miss.join(', '):'All set. You can place the order.');
}
function buildOrder(d,code){
  const unit=priceNow(d.p,d.unit),pay=paymentInfo(d.s);
  return {code,createdAt:new Date().toISOString(),storeKey:d.key,storeName:d.s.name,productName:d.p.name,productId:d.p.pid||'',productCode:d.p.code||'',subcategory:d.p.sub||'',variant:d.variant,unitPrice:unit,qty:d.qty,total:unit*d.qty,discountPct:d.p.pct||0,discountExpiry:d.p.pct?d.p.exp:'',buyerName:d.name,buyerPhone:d.phone,buyerMode:d.mode,buyerAddress:d.address||'-',notes:d.notes,paymentMethod:pay.method,paymentLabel:pay.label,paymentTo:pay.details,txnId:d.txn,buyerEmail:(me&&me.email)||'',status:'Awaiting check'};
}
function orderText(o){
  return ['Order '+o.code,'Store: '+o.storeName,'Item: '+o.productName+(o.variant?' ('+o.variant+')':''),'Qty: '+o.qty,'Total: PKR '+o.total,'Customer: '+o.buyerName,'Phone: '+o.buyerPhone,'Option: '+o.buyerMode+(o.buyerAddress&&o.buyerAddress!=='-'?' - '+o.buyerAddress:''),'Payment: '+o.paymentLabel+(o.paymentTo?' ('+o.paymentTo.method+', '+o.paymentTo.number+', '+o.paymentTo.title+')':''),'Transaction ID: '+o.txnId,o.notes?'Notes: '+o.notes:''].filter(Boolean).join('\n');
}
function fieldsOf(o){
  return [['Customer',o.buyerName],['Phone',o.buyerPhone],['Option',o.buyerMode+(o.buyerAddress&&o.buyerAddress!=='-'?' - '+o.buyerAddress:'')],['Item',o.productName+(o.variant?' ('+o.variant+')':'')],['Quantity',String(o.qty)],['Total','PKR '+o.total],['Payment',o.paymentLabel],['Transaction ID',o.txnId],['Paid to',o.paidTo==='nexora'?'Stockhaven (we pay the seller after checking)':'Seller directly'],['Commission 5%','PKR '+(o.commission||0)],['Seller receives','PKR '+(o.payout!=null?o.payout:o.total)],['Notes',o.notes||'-']];
}
function shareDraft(){readOrderForm();waShare(orderText(buildOrder(orderDraft,'DRAFT')))}
function renderOrderSheet(){
  const d=orderDraft;const pay=paymentInfo(d.s);const unit=priceNow(d.p,d.unit);
  const checks=checksOf(d);
  $('sheet').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="muted">${esc(d.s.name)}</span><button class="btn g sm nb" onclick="closeProd()">Close</button></div><h2 style="margin:10px 0 4px">Your order</h2><div style="background:#faf9ff;border-radius:16px;padding:14px;margin-top:10px"><b>${esc(d.p.name)}</b>${d.variant?' \u00b7 '+esc(d.variant):''}<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><span class="muted">${money(unit)} each</span><span><button class="btn g sm" onclick="changeQty(-1)">\u2212</button><b style="margin:0 10px">${d.qty}</b><button class="btn g sm" onclick="changeQty(1)">+</button></span></div><div class="total" style="padding-top:10px"><span>Total</span><span>${money(unit*d.qty)}</span></div></div><label>Your name</label><input id="oName" value="${esc(d.name)}"><div class="two"><div><label>Mobile number</label><input id="oPhone" type="tel" value="${esc(d.phone)}"></div><div><label>How you want it</label><select id="oMode">${fulfilFor(d.s).map(m=>`<option ${m===d.mode?'selected':''}>${m}</option>`).join('')}</select></div></div><label>Address</label><input id="oAddr" value="${esc(d.address)}"><label>Notes (optional)</label><input id="oNotes" value="${esc(d.notes)}"><div style="background:#fff4e0;border-radius:14px;padding:12px;font-size:14px;margin-top:12px"><b>${pay.label}</b><br>Method: ${esc(pay.details.method)}<br>Number: <b>${esc(pay.details.number)}</b><br>Account title: ${esc(pay.details.title)}<br><span class="muted">Pay the total, then enter the transaction ID below.</span></div><label>Transaction ID <span class="muted">(optional)</span></label><input id="oTxn" value="${esc(d.txn)}" placeholder="From your payment receipt"><div class="subchips" style="margin-top:12px">${checks.map(c=>`<span class="subchip" style="${c[1]?'border-color:#17a673;color:#0b7a4b':''}">${c[1]?'\u2713':'\u25cb'} ${c[0]}</span>`).join('')}</div><div class="two" style="margin-top:14px"><button class="btn g" onclick="checkNow()">Check order</button><button class="btn p" onclick="placeOrder()">Place order</button></div>`;
}
function placeOrder(){
  const d=readOrderForm();
  const miss=checksOf(d).filter(c=>!c[1]).map(c=>c[0]);
  if(miss.length){
    toast('Missing: '+miss.join(', '));renderOrderSheet();
    const ids={'Name':'oName','Mobile number':'oPhone','Address or details':'oAddr'};
    markBad(miss.map(m=>ids[m]));return;
  }
  const o=buildOrder(d,'NX-'+Math.random().toString(36).slice(2,6).toUpperCase());
  orders.push(o);saveRecord('orders',o);notifyOrder(o);
  cart=cart.filter(i=>i.key!==d.key);
  orderDraft=null;persist();renderCartBar();
  $('sheet').innerHTML=`<h2>Order placed</h2><p class="muted">Your order code is <b>${o.code}</b>. Keep it to check your order. Use Track my order in the menu any time.</p><button class="btn p w" onclick="closeProd()">Done</button>`;
}
function shareOrder(code){const o=orders.find(x=>x.code===code);if(o)waShare(orderText(o))}
function shareField(code,i){const o=orders.find(x=>x.code===code);if(!o)return;const f=fieldsOf(o)[i];waShare(f[0]+': '+f[1])}
// Orders on a Stockhaven-collects store are confirmed by Stockhaven, not by the seller
function nexoraCollects(o){const s=stores[o.storeKey];return !!(s&&s.plan&&s.plan.startsWith('comm-B'))}
function markPaid(code){
  const o=orders.find(x=>x.code===code);if(!o)return;
  if(isCodOrder(o)){toast('Cash orders: mark them done first, then tap Cash received');return}
  if(nexoraCollects(o)){toast('Stockhaven checks this payment first. You can deliver once it is verified.');return}
  o.status='Paid';o.paidAt=new Date().toISOString();if(o.buyerEmail)addNotif('Good news! '+(o.storeName||'The seller')+' confirmed your payment for order '+o.code+' and is preparing it now.','myorder',o.code,o.buyerEmail,{kind:'pay',title:'Payment confirmed'});saveRecord('order_status',{code,status:'Paid',at:o.paidAt});
  persist();renderOrders();render();toast('Marked as paid');
}
function markDelivered(code){
  const o=orders.find(x=>x.code===code);if(!o)return;
  if(!isCodOrder(o)&&!isPaid(o)){toast('Mark it paid first');return}
  o.delivered=true;o.deliveredAt=new Date().toISOString();
  const cashDue=isCodOrder(o)&&!isPaid(o);
  if(o.buyerEmail)addNotif('Your order '+o.code+' from '+(o.storeName||'the store')+' has been '+doneLabel(o.buyerMode).toLowerCase()+'.'+(cashDue?' Please pay the seller in cash '+cashWhen(o.buyerMode)+'.':' Enjoy!'),'myorder',o.code,o.buyerEmail,{kind:'ship',title:'Order delivered'});
  saveRecord('order_status',{code,status:'Delivered',at:o.deliveredAt});
  persist();renderOrders();render();toast(cashDue?'Delivered. Tap Cash received when the cash is in hand':'Marked as delivered');
}
function markCashReceived(code){
  const o=orders.find(x=>x.code===code);if(!o)return;
  if(!isCodOrder(o)||!o.delivered||isPaid(o)){toast('Nothing to confirm here');return}
  o.status='Paid';o.paidAt=new Date().toISOString();o.codCollected=true;
  if(o.buyerEmail)addNotif('Your cash payment for order '+o.code+' was received by '+(o.storeName||'the seller')+'. Thank you!','myorder',o.code,o.buyerEmail,{kind:'pay',title:'Payment received'});
  saveRecord('order_status',{code,status:'Paid',at:o.paidAt});
  persist();renderOrders();render();toast('Cash received');
}
function primaryBtn(o){
  if(isPaid(o)&&o.delivered)return '';
  if(isCodOrder(o)){
    return o.delivered
      ?`<button class="btn p" style="flex:1" onclick="markCashReceived('${o.code}')">Cash received</button>`
      :`<button class="btn p" style="flex:1" onclick="markDelivered('${o.code}')">Mark ${doneLabel(o.buyerMode).toLowerCase()}</button>`;
  }
  if(!isPaid(o))return `<button class="btn p" style="flex:1" onclick="markPaid('${o.code}')">Mark paid</button>`;
  return `<button class="btn p" style="flex:1" onclick="markDelivered('${o.code}')">Mark ${doneLabel(o.buyerMode).toLowerCase()}</button>`;
}
function renderOrders(){
  if(!me||!$('ordersList'))return;
  const mine=orders.filter(o=>o.storeKey===me.email);
  $('ordersList').innerHTML=mine.length?mine.map(o=>orderCard(o)).join(''):'<p class="muted">No orders yet. Orders appear here when customers check out.</p>';
}
function orderCard(o){
  return `<div style="border:1px solid var(--line);border-radius:16px;padding:14px;margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${esc(o.code)}</b><span class="status">${esc(o.status)}</span></div>${fieldsOf(o).map((f,i)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px"><span><span class="muted">${f[0]}:</span> ${esc(f[1])}</span><button type="button" class="btn g sm" onclick="shareField('${o.code}',${i})">WhatsApp</button></div>`).join('')}<div style="display:flex;gap:8px;margin-top:10px"><button class="btn g" onclick="markPaid('${o.code}')">Mark paid</button><button class="btn p" onclick="shareOrder('${o.code}')">Share full order</button></div></div>`;
}

// ---- Seller payment details ----
function savePay(){
  if(!me)return;
  const num=$('payNum').value.trim(),title=$('payTitle').value.trim();
  if(!num||!title||($('payMethod').value==='Bank transfer'&&!$('payBank').value.trim())){toast('Add the number, account title and, for bank transfer, the bank name');return}
  stores[me.email].pays=(stores[me.email].pays||[]).concat([{method:$('payMethod').value,number:num,title,bank:$('payBank').value.trim()}]);stores[me.email].pay=stores[me.email].pays[0];renderPayList();
  saveRecord('store_payment',{store:me.email,...stores[me.email].pay});
  toast('Payment details saved');maybeGoLive();
}
function renderPayForm(){
  const p=stores[me.email]&&stores[me.email].pay||{};
  $('payMethod').value=p.method||'JazzCash';
  $('payNum').value='';
  $('payTitle').value='';$('payBank').value='';payBankToggle();renderPayList();
}

// ---- Fulfilment options by category ----
const FULFIL={
  food:['Delivery','Pickup'],
  fashion:['Delivery','Pickup'],
  tech:['Delivery','Pickup'],
  health:['Delivery','Pickup'],
  general:['Delivery','Pickup'],
  beauty:['Visit salon','Home service'],
  dental:['Clinic visit'],
  services:['Online delivery','Video call','On-site visit']
};
const ALL_FULFIL=[...new Set(Object.values(FULFIL).flat())];
function fulfilFor(s){return (s&&s.fulfil)||FULFIL[groupOf(s&&s.category)]||FULFIL.general}
function modeBlock(s){
  const opts=fulfilFor(s);
  if(!pickMode||!opts.includes(pickMode))pickMode=opts[0];
  return `<div style="margin-top:14px"><b style="font-size:14px">How you get it</b><div class="subchips" style="margin-top:8px">${opts.map(m=>`<button type="button" class="subchip modeChip" data-m="${esc(m)}" onclick="setPickMode(this.dataset.m)" style="${m===pickMode?'background:var(--c);border-color:var(--c);color:#fff':''}">${esc(m)}</button>`).join('')}</div></div>`;
}
function setPickMode(m){
  pickMode=m;
  document.querySelectorAll('.modeChip').forEach(b=>{const on=b.dataset.m===m;b.style.background=on?'var(--c)':'';b.style.borderColor=on?'var(--c)':'';b.style.color=on?'#fff':''});
}
function needsAddr(m){return /^(Delivery|Home service)$/.test(m||'')}
// Cash works for delivery, pickup and visits. Remote options (video call, online delivery) are paid online.
function codOK(m){return !/^(Video call|Online delivery)/.test(m||'')}
function renderFulfil(){
  const s=me&&stores[me.email];if(!s)return;
  const cur=fulfilFor(s);
  $('fulfilBox').innerHTML='<p class="muted" style="margin:6px 0 0">Choose up to 3 options.</p>'+ALL_FULFIL.map(m=>`<label class="check" style="margin-top:8px"><input type="checkbox" value="${m}" ${cur.includes(m)?'checked':''} onchange="fulfilLimit(this)" style="width:auto">${m}</label>`).join('');
}
// A seller can choose at most three options
function fulfilLimit(el){
  const n=document.querySelectorAll('#fulfilBox input:checked').length;
  if(n>3){el.checked=false;toast('You can choose up to 3 options')}
}
function saveFulfil(){
  if(storeUnderReview(stores[me.email])){toast(REVIEW_MSG);return}
  const picked=[...document.querySelectorAll('#fulfilBox input:checked')].map(i=>i.value);
  if(!picked.length){toast('Pick at least one option');return}
  if(picked.length>3){toast('You can choose up to 3 options');return}
  stores[me.email].fulfil=picked;persist();
  toast('Options saved');
}

// ---- Cart and checkout: one path, opened by View cart ----
// Every option asks for name and mobile first. Only Delivery also asks for the address.
// Cash is offered for delivery (Cash on delivery), pickup (Pay on pickup) and visits (Pay on arrival),
// unless the option is remote (video call, online delivery) or the store is Stockhaven-collected.
// Cash: choose > confirm > order.  Online: choose > send money > sender form > order.
const SENDER_METHODS=['JazzCash','EasyPaisa','Bank transfer','NayaPay','SadaPay','Cash','Other'];
const NEX_METHODS=[
  {method:'JazzCash',number:'03016114526',title:'Amjad Aziz Khan'},
  {method:'Bank transfer',bank:'The Bank of Punjab',number:'6540207161700013',title:'Amjad Aziz Khan'}
];
const CASH_METHODS=['Cash on delivery','Pay on pickup','Pay on arrival'];
let cart=[];
let ci={name:'',phone:''};          // buyer name and mobile, used for every store
let fc={};                          // per store: {mode, address, notes}
let paidStores={};
let flow={step:'cart',gi:0,mIdx:0,code:'',det:{name:'',phone:'',address:'',notes:''},form:{method:'JazzCash',name:'',mobile:'',shot:'',txn:''}};

function isNexoraStore(s){return !!(s&&s.plan&&String(s.plan).startsWith('comm-B'))}
// Accounts the customer sends money to
function payNowOf(s){if(!s)return [];return isNexoraStore(s)?NEX_METHODS:(s.pays||[])}
// Cash is allowed when the seller accepts it, the store is not Stockhaven-collected, and the option is not remote
function cashOK(s,mode){return !!(s&&s.cod&&!isNexoraStore(s)&&codOK(mode))}
// Name of the cash choice, by option
function cashLabel(mode){return needsAddr(mode)?'Cash on delivery':(/^Pickup/.test(mode||'')?'Pay on pickup':'Pay on arrival')}
// When the cash is paid, by option
function cashWhen(mode){return needsAddr(mode)?'when it is delivered':(/^Pickup/.test(mode||'')?'when you pick up':'on arrival')}
// The seller's final step, by option: Delivered, Picked up or Completed
function doneLabel(mode){return /^(Delivery|Home service|Online delivery)$/.test(mode||'')?'Delivered':(/^Pickup/.test(mode||'')?'Picked up':'Completed')}
function groupMode(g){const f=fc[g.key]||{};return g.fulfil.includes(f.mode)?f.mode:g.fulfil[0]}
function setGroupMode(key,m){
  const g=cartGroups().find(x=>x.key===key);
  if(!g||!g.fulfil.includes(m))return;
  fc[key]=Object.assign({address:'',notes:''},fc[key]||{},{mode:m});
  persist();renderFlow();
}
function unpaidGroups(){return cartGroups().filter(g=>!paidStores[g.key])}
function currentGroup(){const gs=unpaidGroups();if(flow.gi>=gs.length)flow.gi=0;return gs[flow.gi]||null}
function clearPlacedCart(key){cart=cart.filter(i=>i.key!==key);delete paidStores[key];persist();renderCartBar()}
function resetPayForm(){
  flow.mIdx=0;
  flow.form={method:'JazzCash',name:ci.name||'',mobile:ci.phone||'',shot:'',txn:''};
}
// Starts paying the first store that is not paid yet. Every option starts with the details step.
function startCheckout(){
  flow.gi=0;flow.code='';
  const g=currentGroup();
  if(!g){flow.step='cart';renderFlow();return}
  const saved=fc[g.key]||{};
  flow.det={name:ci.name||'',phone:ci.phone||'',address:saved.address||'',notes:saved.notes||''};
  flow.step='details';
  renderFlow();
}
function backStep(){
  const g=currentGroup();
  if(!g){flow.step='cart';renderFlow();return}
  const m=groupMode(g),s=stores[g.key];
  const prev={details:'cart',choice:'details',codConfirm:'choice',pay:cashOK(s,m)?'choice':'details',form:'pay'};
  flow.step=prev[flow.step]||'cart';
  renderFlow();
}
function detailsContinue(){
  const g=currentGroup();if(!g)return;
  const d=flow.det,m=groupMode(g),s=stores[g.key];
  if(!String(d.name||'').trim()){toast('Enter your full name');return}
  if(!PHONE_RE.test(d.phone||'')){toast('Enter a valid mobile number');return}
  if(needsAddr(m)&&!String(d.address||'').trim()){toast('Enter the delivery address');return}
  ci.name=d.name.trim();ci.phone=d.phone.trim();
  fc[g.key]=Object.assign({},fc[g.key]||{},{mode:m,address:needsAddr(m)?d.address.trim():'',notes:(d.notes||'').trim()});
  persist();
  if(cashOK(s,m)){flow.step='choice'}else{resetPayForm();flow.step='pay'}
  renderFlow();
}
function chooseCod(){flow.step='codConfirm';renderFlow()}
function chooseOnline(){resetPayForm();flow.step='pay';renderFlow()}
function payNext(){
  const g=currentGroup();if(!g)return;
  if(!payNowOf(stores[g.key])[flow.mIdx]){toast('This seller has no payment details yet');return}
  flow.step='form';renderFlow();
}
function formConfirm(){
  const g=currentGroup();if(!g)return;
  if(g.key===(me&&me.email)){toast(OWN_MSG);return}
  const f=flow.form,m=groupMode(g),pay=payNowOf(stores[g.key])[flow.mIdx];
  if(!pay){toast('This seller has no payment details yet');return}
  if(!String(f.name||'').trim()){toast('Enter the account holder name');return}
  if(!PHONE_RE.test(f.mobile||'')){toast('Enter a valid sender mobile number');return}
  const saved=fc[g.key]||{};
  if(!ci.name||!ci.phone){toast('Enter your details first');flow.step='details';renderFlow();return}
  submitOrder(g,{buyer:{name:ci.name,phone:ci.phone,address:saved.address||'',notes:saved.notes||''},mode:m,pay,isCod:false,sender:{method:f.method,name:f.name.trim(),mobile:f.mobile.trim()},txn:(f.txn||'').trim(),shot:f.shot||''});
}
function codConfirm(){
  const g=currentGroup();if(!g)return;
  if(g.key===(me&&me.email)){toast(OWN_MSG);return}
  const m=groupMode(g),saved=fc[g.key]||{};
  if(!cashOK(stores[g.key],m)){toast('Cash is not available for this order');flow.step='choice';renderFlow();return}
  if(!ci.name||!ci.phone){toast('Enter your details first');flow.step='details';renderFlow();return}
  submitOrder(g,{buyer:{name:ci.name,phone:ci.phone,address:saved.address||'',notes:saved.notes||''},mode:m,pay:null,isCod:true,sender:null,txn:'',shot:''});
}
function submitOrder(g,p){
  const s=stores[g.key],nex=isNexoraStore(s),total=g.total;
  const code='NX-'+Math.random().toString(36).slice(2,6).toUpperCase();
  const cashWord=cashLabel(p.mode);
  const pay=p.isCod?{method:cashWord,number:'',title:'',bank:''}:p.pay;
  const commission=Math.round(total*0.05);
  const o={code,createdAt:new Date().toISOString(),storeKey:g.key,storeName:g.storeName,
    productName:g.items.map(i=>i.name+(i.variant?' ('+i.variant+')':'')+' x'+i.qty).join(', '),
    productCode:g.items.map(i=>i.code).filter(Boolean).join(', '),subcategory:'',variant:'',
    unitPrice:total,qty:g.items.reduce((a,i)=>a+i.qty,0),total,discountPct:0,discountExpiry:'',
    buyerName:p.buyer.name,buyerPhone:p.buyer.phone,buyerMode:p.mode,
    buyerAddress:(needsAddr(p.mode)&&p.buyer.address)?p.buyer.address:'-',notes:p.buyer.notes||'',
    paymentMethod:pay.method,
    paymentLabel:p.isCod?cashWord:'Sent by '+p.sender.method+' from '+p.sender.name+' ('+p.sender.mobile+')',
    paymentTo:{method:pay.method,number:pay.number,title:pay.title,bank:pay.bank||''},
    txnId:p.isCod?'-':(p.txn||'-'),screenshot:p.isCod?'':p.shot,
    items:g.items.map(i=>({name:i.name,variant:i.variant,qty:i.qty,unit:i.unit,pct:i.pct,exp:i.exp,code:i.code})),
    buyerEmail:(me&&me.email)||'',status:p.isCod?cashWord:'Payment submitted',
    paidTo:nex?'nexora':'seller',commission,payout:nex?total-commission:total};
  orders.push(o);saveRecord('orders',o);notifyOrder(o);
  paidStores[g.key]=code;clearPlacedCart(g.key);
  flow.code=code;flow.step='done';resetPayForm();persist();renderFlow();
}

// ---- Sheet screens ----
function renderFlow(){
  $('sheet').classList.add('tall');
  if(flow.step==='done')return renderDone();
  const groups=unpaidGroups();
  if(!groups.length){closeProd();toast('Your cart is empty');return}
  const g=groups[flow.gi]||groups[0];flow.gi=groups.indexOf(g);
  if(flow.step==='details')return renderDetailsSheet(g);
  if(flow.step==='choice')return renderChoiceSheet(g);
  if(flow.step==='codConfirm')return renderCodSheet(g);
  if(flow.step==='pay')return renderPaySheet(g);
  if(flow.step==='form')return renderFormSheet(g);
  flow.step='cart';renderCartSheet(groups);
}
function renderCartSheet(groups){
  const ON='background:var(--c);border-color:var(--c);color:#fff';
  const rows=groups.map(g=>{
    const m=groupMode(g);
    const modes=g.fulfil.length>1?`<div class="subchips" style="margin-top:10px">${g.fulfil.map(x=>`<button type="button" class="subchip" style="${x===m?ON:''}" data-k="${esc(g.key)}" data-m="${esc(x)}" onclick="setGroupMode(this.dataset.k,this.dataset.m)">${esc(x)}</button>`).join('')}</div>`:'';
    const items=g.items.map(it=>`<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)">${thumb(itemImg(it),it.name,56)}<div style="flex:1;min-width:0"><b>${esc(it.name)}</b>${it.variant?`<span class="muted"> · ${esc(it.variant)}</span>`:''}<div style="font-weight:800;margin-top:4px">${money(priceNow(it,it.unit))} × ${it.qty}</div></div><div style="display:flex;flex-direction:column;gap:6px"><button class="btn g sm" onclick="cartQty(${it.idx},1)">+</button><button class="btn g sm" onclick="cartQty(${it.idx},-1)">−</button></div></div>`).join('');
    return `<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${esc(g.storeName)}</b><span class="muted" style="font-size:13px">${money(g.total)}</span></div>${modes}${items}</div>`;
  }).join('');
  const total=groups.reduce((a,g)=>a+g.total,0);
  $('sheet').innerHTML=sheetHead('Your cart',groups.length+' store'+(groups.length>1?'s':''))+rows+`<div class="total"><span>Total</span><span>${money(total)}</span></div><button class="btn p w" onclick="proceedToPay()">Proceed</button>`;
}
function renderDetailsSheet(g){
  const d=flow.det,addr=needsAddr(groupMode(g));
  $('sheet').innerHTML=sheetHead(esc(g.storeName),(addr?'Delivery details':'Your details')+' · '+money(g.total))+`<div style="background:#faf9ff;border-radius:20px;padding:16px;margin-top:14px"><label>Full name *</label><input value="${esc(d.name)}" oninput="flow.det.name=this.value"><label>Mobile number *</label><input type="tel" value="${esc(d.phone)}" oninput="flow.det.phone=this.value" placeholder="03XX-XXXXXXX">${addr?`<label>Delivery address *</label><input value="${esc(d.address)}" oninput="flow.det.address=this.value" placeholder="House, street, area, city">`:''}<label>Notes (optional)</label><input value="${esc(d.notes)}" oninput="flow.det.notes=this.value"></div><div style="display:flex;gap:8px;margin-top:14px"><button class="btn g nb" onclick="backStep()">Back</button><button class="btn p" style="flex:1" onclick="detailsContinue()">Continue</button></div>`;
}
function renderChoiceSheet(g){
  const m=groupMode(g);
  $('sheet').innerHTML=sheetHead(esc(g.storeName),'How do you want to pay · '+money(g.total))+`<button class="btn w" style="margin-top:14px;background:#fff;color:var(--ink);border:1px solid var(--line);text-align:left;padding:16px" onclick="chooseCod()"><b>${cashLabel(m)}</b><br><span class="muted" style="font-size:13px">Pay in cash ${cashWhen(m)}.</span></button><button class="btn p w" style="margin-top:10px" onclick="chooseOnline()"><b>Online payment</b><br><span style="font-size:13px;opacity:.9">Send money to the seller, then enter your payment details.</span></button><button class="btn g w" style="margin-top:14px" onclick="backStep()">Back</button>`;
}
function renderCodSheet(g){
  const m=groupMode(g),saved=fc[g.key]||{};
  $('sheet').innerHTML=sheetHead(esc(g.storeName),cashLabel(m)+' · '+money(g.total))+`<div style="background:#faf9ff;border-radius:20px;padding:16px;margin-top:14px"><b>${esc(ci.name)}</b> · ${esc(ci.phone)}${needsAddr(m)?`<br><span class="muted" style="font-size:14px">${esc(saved.address||'')}</span>`:''}${saved.notes?`<br><span class="muted" style="font-size:13px">${esc(saved.notes)}</span>`:''}<div style="font-size:14px;margin-top:10px">${g.items.map(i=>esc(i.name)+(i.variant?' ('+esc(i.variant)+')':'')+' × '+i.qty).join(', ')}</div><div class="total"><span>Pay in cash</span><span>${money(g.total)}</span></div></div><p class="muted" style="font-size:13px;margin-top:12px">Your details will be sent to the seller. Pay in cash ${cashWhen(m)}.</p><div style="display:flex;gap:8px;margin-top:14px"><button class="btn g nb" onclick="backStep()">Back</button><button class="btn p" style="flex:1" onclick="codConfirm()">Confirm order</button></div>`;
}
function renderPaySheet(g){
  const s=stores[g.key],methods=payNowOf(s);
  if(!methods[flow.mIdx])flow.mIdx=0;
  const m=methods[flow.mIdx];
  const chips=methods.map((x,i)=>`<button type="button" class="subchip" style="${i===flow.mIdx?'background:var(--c);border-color:var(--c);color:#fff':''}" onclick="flow.mIdx=${i};renderFlow()">${esc(x.method)}</button>`).join('');
  const card=m?`<div style="margin-top:14px;border-radius:22px;padding:20px;color:#fff;background:linear-gradient(135deg,var(--c),#8a6dff);box-shadow:0 14px 28px rgba(91,61,245,.3)"><div style="font-size:13px;opacity:.85">${esc(m.method)}</div><div style="font-size:26px;font-weight:800;letter-spacing:1px;margin:8px 0">${esc(m.number)}</div><div style="font-size:14px">${esc(m.title)}${m.bank?' · '+esc(m.bank):''}</div><div style="display:flex;gap:8px;margin-top:14px"><button class="btn sm" style="background:#fff;color:var(--ink)" onclick="copyText('${encodeURIComponent(m.number)}','Number copied')">Copy number</button><button class="btn sm" style="background:#fff;color:var(--ink)" onclick="copyText('${encodeURIComponent(m.title)}','Account title copied')">Copy title</button></div></div>`:'<p class="muted" style="margin-top:14px">This seller has not added payment details yet.</p>';
  $('sheet').innerHTML=sheetHead(esc(g.storeName),'Send money · '+money(g.total))+`<h3 style="margin:16px 0 0">Send money to</h3><div class="subchips" style="margin-top:8px">${chips}</div>${card}<div style="display:flex;gap:8px;margin-top:16px"><button class="btn g nb" onclick="backStep()">Back</button><button class="btn p" style="flex:1" ${m?'':'disabled'} onclick="payNext()">Next</button></div>`;
}
async function flowShot(e){const f=e.target.files[0];flow.form.shot=f?await fileUrl(f):'';renderFlow()}
function renderFormSheet(g){
  const f=flow.form;
  $('sheet').innerHTML=sheetHead(esc(g.storeName),'Your payment · '+money(g.total))+`<div style="background:#faf9ff;border-radius:20px;padding:16px;margin-top:14px"><label>Account holder name *</label><input value="${esc(f.name)}" oninput="flow.form.name=this.value" placeholder="Name on your account"><label>Your mobile number *</label><input type="tel" value="${esc(f.mobile)}" oninput="flow.form.mobile=this.value" placeholder="03XX-XXXXXXX"><label>Payment method you used</label><select onchange="flow.form.method=this.value">${SENDER_METHODS.map(x=>`<option ${x===f.method?'selected':''}>${x}</option>`).join('')}</select><label>Screenshot (optional)</label><input type="file" accept="image/*" onchange="flowShot(event)">${f.shot?`<img src="${f.shot}" style="width:100%;border-radius:16px;margin-top:10px;max-height:200px;object-fit:cover">`:''}<label>Transaction ID (optional)</label><input value="${esc(f.txn)}" oninput="flow.form.txn=this.value" placeholder="From your receipt"></div><div style="display:flex;gap:8px;margin-top:14px"><button class="btn g nb" onclick="backStep()">Back</button><button class="btn p" style="flex:1" onclick="formConfirm()">Confirm payment</button></div>`;
}
function renderDone(){
  const left=unpaidGroups().length;
  $('sheet').innerHTML=`<div style="text-align:center;padding:8px 0"><div style="width:68px;height:68px;border-radius:50%;margin:0 auto;background:linear-gradient(135deg,#17a673,#0b7a4b);color:#fff;display:flex;align-items:center;justify-content:center;font-size:32px">✓</div><h2 style="margin:14px 0 4px">Order is placed</h2><p class="muted">Keep this code to check your order. Use Track my order in the menu any time.</p><div style="font-size:30px;font-weight:800;letter-spacing:2px;margin:16px 0">${flow.code}</div><button class="btn p w" onclick="copyText('${flow.code}','Order is placed. Code copied')">Copy code</button>${left?`<button class="btn g w" onclick="startCheckout()">Pay next store</button>`:''}<button class="btn g w" onclick="finishFlow()">${left?'Done for now':'Done'}</button></div>`;
}
function finishFlow(){closeProd();renderCartBar();nav('home')}

function payBankToggle(){$('payBankWrap').classList.toggle('hidden',$('payMethod').value!=='Bank transfer')}
function renderPayList(){
  const list=(me&&stores[me.email]&&stores[me.email].pays)||[];
  $('payList').innerHTML=list.length?list.map((m,i)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#faf9ff;border-radius:14px;padding:12px;margin-bottom:8px"><span><b>${esc(m.method)}</b> · ${esc(m.number)}<br><span class="muted">${esc(m.title)}${m.bank?' · '+esc(m.bank):''}</span></span><button class="btn g sm" onclick="removePay(${i})" style="color:#c00">Remove</button></div>`).join(''):'<p class="muted">No payment methods yet. Add at least one so customers can pay you.</p>';
}
function removePay(i){const s=stores[me.email];if(s.live&&s.pays.length<=1){toast('Add another method before removing the last one. Live stores need one.');return}s.pays.splice(i,1);s.pay=s.pays[0];persist();toast('Payment method removed');renderPayDetails()}
function addCartFromProd(){
  try{
    const vs=curProd.variants||[];
    if(vs.length&&curVariant===null){toast('Pick an option first');return false}
    const v=vs.length?vs[curVariant]:null;
    const key=currentStoreKey();
    if(!key){toast('This service is not available. Open it again from the home page.');return false}
    if(me&&key===me.email){toast(OWN_MSG);return false}
    if(paidStores[key]){cart=cart.filter(i=>i.key!==key);delete paidStores[key]}
    const name=curProd.name,variant=v?v.name:'';
    const same=cart.find(i=>i.key===key&&i.name===name&&i.variant===variant&&!paidStores[key]);
    if(same){same.qty++}else{cart.push({key,storeName:curStore.name,fulfil:fulfilFor(curStore),name,code:curProd.code||'',variant,unit:v?Number(v.price):Number(curProd.price),pct:curProd.pct||0,exp:curProd.exp||'',qty:1})}
    if(pickMode)fc[key]=Object.assign({address:''},fc[key]||{},{mode:pickMode});
    renderCartBar();persist();
    if($('cartSlot'))$('cartSlot').outerHTML=cartBtnHtml();
    toast('Added to cart');return true;
  }catch(e){toast('Could not add to cart. Please try again.');return false}
}
function orderNow(){if(addCartFromProd()){closeProd();nav('checkout')}}
function cartGroups(){
  const m={};
  cart.forEach((it,idx)=>{
    if(!m[it.key])m[it.key]={key:it.key,storeName:it.storeName,fulfil:(stores[it.key]?fulfilFor(stores[it.key]):it.fulfil),items:[],total:0};
    m[it.key].items.push({...it,idx});
    m[it.key].total+=priceNow(it,it.unit)*it.qty;
  });
  return Object.values(m);
}
function renderCartBar(){
  const n=cart.filter(i=>!paidStores[i.key]).reduce((a,i)=>a+i.qty,0);
  const stores_n=new Set(cart.filter(i=>!paidStores[i.key]).map(i=>i.key)).size;
  const dc=$('dockCount');dc.textContent=n>0?String(n):'';dc.classList.toggle('hidden',n===0);
  const show=true;
  $('cartBar').classList.remove('hidden');$('cartOrders').textContent=orders.length?'Orders placed: '+orders.length:'';
  if(n===0)$('cartTxt').innerHTML='<span class="cbadge off">0</span>Your cart is empty';
  if(n>0){
    const tot=cartGroups().filter(g=>!paidStores[g.key]).reduce((a,g)=>a+g.total,0);
    $('cartTxt').innerHTML='<span class="cbadge">'+n+'</span>'+n+' item'+(n>1?'s':'')+' · '+stores_n+' store'+(stores_n>1?'s':'')+' · '+money(tot);
  }
}
function cartQty(idx,n){
  const it=cart[idx];if(!it||paidStores[it.key])return;
  it.qty+=n;if(it.qty<1)cart.splice(idx,1);
  renderCartBar();persist();if(flow.step==='cart')renderFlow();
}
function itemImg(it){const p=(prods[it.key]||[]).find(x=>x.name===it.name);return p&&p.imgs&&p.imgs[0]?p.imgs[0]:''}
function thumb(u,n,s){return u?`<div style="width:${s}px;height:${s}px;border-radius:14px;flex:none;background-image:url('${u}');background-size:cover;background-position:center"></div>`:`<div style="width:${s}px;height:${s}px;border-radius:14px;flex:none;background:linear-gradient(135deg,var(--c),#a390ff);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">${esc((n||'?')[0])}</div>`}
function sheetHead(title,sub){return `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><span class="muted" style="font-size:13px">${sub}</span><h2 style="margin:2px 0 0">${title}</h2></div><button class="btn g sm nb" onclick="closeProd()">Close</button></div>`}
function copyText(t,msg){
  const ta=document.createElement('textarea');ta.value=decodeURIComponent(t);ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();
  toast(msg||'Copied');
}
function cartBtnHtml(){
  const vs=curProd.variants||[];
  const v=vs.length&&curVariant!==null?vs[curVariant]:null;
  const key=currentStoreKey(),variant=v?v.name:'';
  const inCart=cart.filter(i=>i.key===key&&i.name===curProd.name&&i.variant===variant&&!paidStores[i.key]).reduce((a,i)=>a+i.qty,0);
  return `<div id="cartSlot"><button class="btn p w" onclick="addCartFromProd()">Add to cart</button>${inCart?`<button class="btn g w" style="margin-top:8px" onclick="openCart()">View cart · ${inCart} in cart</button>`:''}</div>`;
}
function openCart(){
  if(!unpaidGroups().length){$('sheet').classList.add('tall');$('sheet').innerHTML=sheetHead('Your cart','Empty')+`<div style="text-align:center;padding:40px 10px"><div style="width:76px;height:76px;border-radius:24px;margin:0 auto;background:#2563EB;box-shadow:0 14px 28px rgba(37,99,235,.35);display:flex;align-items:center;justify-content:center">${CART_ICO_W}</div><h2 style="margin:18px 0 6px">Nothing added yet</h2><p class="muted">Browse stores and tap Add to cart on any service or product.</p><button class="btn p w" onclick="closeProd();nav('home')">Browse stores</button></div>`;$('modal').classList.remove('hidden');return}
  flow.step='cart';flow.gi=0;flow.mIdx=0;flow.code='';
  renderFlow();$('modal').classList.remove('hidden');
}
// ---- Save: all data goes to the database (no copy of app data is kept in the browser) ----
// A change is sent to the server a moment after it is made. See pushEverything above.
// Every product gets a permanent ID the first time it is saved. Orders and reviews use the ID, so renaming keeps reviews.
function newPid(){return 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function ensurePids(){Object.keys(prods).forEach(id=>(prods[id]||[]).forEach(p=>{if(p&&!p.pid)p.pid=newPid()}))}
function persist(){ensurePids();scheduleCatalogueSync()}

// ---- Notifications, commission and subscription setup, merchant switch ----
let notifs=[];
let pendingPlan=null;
const PAY_METHODS=['JazzCash','EasyPaisa','Bank transfer','NayaPay','SadaPay'];
function myNotifs(){return notifs.filter(n=>!n.to||(me&&n.to===me.email))}
function unreadCount(){return myNotifs().filter(n=>!n.read).length}
const NK={
 store:['linear-gradient(135deg,#5B3DF5,#8a6dff)','<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/>'],
 live:['linear-gradient(135deg,#FF7A59,#ff3d7f)','<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>'],
 plan:['linear-gradient(135deg,#12101f,#3b22c9)','<circle cx="12" cy="8" r="6"/><path d="M8.2 13.5L7 22l5-3 5 3-1.2-8.5"/>'],
 pay:['linear-gradient(135deg,#0b7a4b,#22c58b)','<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>'],
 order:['linear-gradient(135deg,#1d4ed8,#5B3DF5)','<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 01-8 0"/>'],
 ship:['linear-gradient(135deg,#0b7a4b,#1d4ed8)','<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>'],
 info:['linear-gradient(135deg,#12101f,#4a4660)','<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/>']
};
function nIcon(k,size){const v=NK[k==='nudge'?'store':k]||NK.info;return `<span class="nic" style="background:${v[0]}"><svg viewBox="0 0 24 24" width="${size||22}" height="${size||22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${v[1]}</svg></span>`}
function notifTitle(n){return n.title||(n.act==='order'?'New order':n.act==='addPay'?'Add a payment method':'Notification')}
function nCard(n,i,banner){return `<button type="button" class="nc ${n.read?'':'unread'}" onclick="${banner?'hideBanner();':''}openNotif(${i})">${nIcon(n.kind||(n.act==='order'?'order':n.act==='addPay'?'pay':'info'))}<span style="min-width:0;flex:1"><b>${esc(notifTitle(n))}</b><span class="nb2">${esc(n.text)}</span><span class="nt">${n.read?'':'● New · '}${new Date(n.at).toLocaleString()}</span></span></button>`}
function showBanner(n){
  let b=document.getElementById('nbanner');
  if(!b){b=document.createElement('div');b.id='nbanner';document.body.appendChild(b)}
  b.innerHTML=nCard(n,notifs.indexOf(n),true);
  requestAnimationFrame(()=>b.classList.add('show'));
  clearTimeout(b._h);b._h=setTimeout(hideBanner,6500);
}
function hideBanner(){const b=document.getElementById('nbanner');if(b)b.classList.remove('show')}
function addNotif(text,act,code,to,opts){
  const owner=to||(me&&me.email);
  if(!owner)return;
  opts=opts||{};
  if(notifs.some(n=>n.text===text&&n.to===owner&&!n.read))return;
  const n={id:'L'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),text,at:new Date().toISOString(),read:false,act:act||'',code:code||'',to:owner,title:opts.title||'',kind:opts.kind||'',items:opts.items||[],cta:opts.cta||''};
  notifs.unshift(n);
  if(notifs.length>60)notifs.pop();
  if(act==='addPay')speak(text);
  patchBell();
  if(isEditing()||!LIVE_VIEWS.includes(view))pendingRender=true;else render();
  if(me&&owner===me.email)showBanner(n);
}
function goLiveScreen(){closeProd();if(!me)return;mode='merchant';if(!stores[me.email]){nav('create');return}nav('live')}
function planBenefits(plan){
  if(!plan)return [];
  if(plan.startsWith('sub')){const i=subPlanInfo(plan);const pl=(PLANS[i.period]||[]).find(x=>x.n===i.name);return (pl?pl.f:[]).concat(['Keep 100% of every sale, no commission','Your store is visible to all customers'])}
  if(plan.startsWith('comm-B'))return ['No monthly fee, you only pay 5% per order','Stockhaven collects payment from your customers','Stockhaven pays the money out to your account','We handle payment checks for you'];
  return ['No monthly fee, you only pay 5% per order','Customers pay you directly','You confirm each payment yourself','Full control over your orders'];
}
function planNotif(plan){
  if(!me||!plan)return;
  const nm=planName(plan);
  addNotif('Great choice! You picked the '+nm+' plan. Finish payment setup to put your store live.','live','',null,{kind:'plan',title:'Congratulations on choosing '+nm,items:planBenefits(plan),cta:'Finish setup'});
}
function storeLiveNotif(plan){
  if(!me)return;
  if(plan.startsWith('comm-B')){
    addNotif('Stockhaven has approved your request and your store is live. Add the payout account where Stockhaven pays you.','payout','',null,{kind:'payout',title:'Request approved'});
    return;
  }
  addNotif('Your store is live and customers can now find and order from you. Welcome to Stockhaven!','',  '',null,{kind:'live',title:'You are live!',items:planBenefits(plan)});
}
const NUDGE_MS=5*60*60*1000;
function liveNudge(){
  if(!me)return;
  const s=stores[me.email];
  if(!s||s.live)return;
  const now=Date.now(),first=!s.nudgeAt;
  if(!first&&now-s.nudgeAt<NUDGE_MS)return;
  s.nudgeAt=now;
  notifs=notifs.filter(n=>!(n.to===me.email&&n.kind==='nudge'&&!n.read));
  const txt=first?'Your store '+s.name+' is created. Now choose a plan and make your store live so customers can order.':(s.plan?'You chose a plan for '+s.name+' but it is not live yet. Finish payment setup and go live.':'Your store '+s.name+' is not live yet. Choose a plan and go live to start getting orders.');
  addNotif(txt,'live','',null,{kind:'nudge',title:first?'Your store is created':'Your store is not live yet',cta:'Go live'});
}
setInterval(()=>{try{liveNudge()}catch(e){}},60000);
// Live updates every 15 seconds.
// Step 1: one small request asks the server "has anything changed?"
// Step 2: only if yes, the data is fetched and applied. If no, nothing else happens.
// Nothing is redrawn while the user is typing, picking a time, or has a sheet open. Those updates wait.
let lastSubsSig='', pendingSync=false, lastOrderCount=-1;
let lastFormTouch=0, lastPickerTouch=0, pendingCat=null, lastCatSig='', lastSyncV=null;
function isEditing(){
  // On pages where the seller types (store, profile, create, add, account, track),
  // nothing is redrawn automatically. Changes wait until the seller leaves the page.
  if(['live','profile','create','add','account','track'].includes(view))return true;
  if(!$('modal').classList.contains('hidden'))return true;
  const ae=document.activeElement;
  if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return true;
  if(Date.now()-lastFormTouch<5000)return true;
  if(Date.now()-lastPickerTouch<120000)return true;
  return dirty;
}
function liveBanner(msg){
  let b=$('liveBanner');
  if(!b){
    b=document.createElement('div');
    b.id='liveBanner';
    b.style.cssText='position:fixed;left:12px;right:12px;top:12px;z-index:9999;background:#0f0e1a;color:#fff;padding:12px 14px;border-radius:14px;font-weight:700;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:none';
    document.body.appendChild(b);
  }
  b.textContent=msg;
  b.style.display='block';
  clearTimeout(b._h);
  b._h=setTimeout(()=>{b.style.display='none'},5000);
}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('input,select,textarea,button,label'))lastFormTouch=Date.now()},true);
document.addEventListener('focusin',()=>{lastFormTouch=Date.now()},true);
document.addEventListener('pointerdown',e=>{const t=e.target;if(t&&t.tagName==='INPUT'&&/^(time|date|datetime-local|number)$/.test(t.type))lastPickerTouch=Date.now()},true);
document.addEventListener('change',e=>{const t=e.target;if(t&&t.tagName==='INPUT'&&/^(time|date|datetime-local|number)$/.test(t.type))lastPickerTouch=Date.now()},true);
document.addEventListener('input',()=>{dirty=true},true);
document.addEventListener('change',()=>{dirty=true},true);
// Save the store-details draft after every change, once the browser has applied it
function draftEvent(e){const t=e.target;if(!t||!t.closest)return;if(t.closest('#v-profile,#v-live'))setTimeout(saveStoreDraft,0);else if(t.closest('#v-create'))setTimeout(saveCreateDraft,0);else if(t.closest('#v-add'))setTimeout(saveProductDraft,0)}
document.addEventListener('input',draftEvent,true);
document.addEventListener('change',draftEvent,true);
document.addEventListener('click',draftEvent,true);

// Applies whatever was received, but only when the screen is safe to redraw.
// Pages that redraw by themselves on the 15-second check. Every other page changes only when you open it.
const LIVE_VIEWS=['dashboard','myorders','orders','orderDetail'];
let restoredNotice=false;
// The status line. It checks whether a payment method is saved before it asks for one.
function liveBarHtml(s){
  if(s.live)return '<span>●</span> Your store is live';
  if(!s.plan)return '<span>●</span> Your store is not live yet. Review it, then tap Go live.';
  if(!setupReady(s.plan))return '<span>●</span> Not live yet. Add a payment method so customers can pay you. <button class="btn g sm" style="margin-left:auto" onclick="openAddPay()">Add</button>';
  return '<span>●</span> '+(restoredNotice?'Your store has been restored. ':'')+'Tap OK to make it live. <button class="btn p sm" style="margin-left:auto" onclick="goLiveNow()">OK</button>';
}
// The OK button. It makes the store live only when everything needed is in place, and says what is missing otherwise.
function goLiveNow(){
  const s=me&&stores[me.email];if(!s)return;
  if(s.live)return;
  if(s.suspended){toast('Your store is suspended by Stockhaven.');return}
  if(storeUnderReview(s)){toast(REVIEW_MSG);return}
  if(!s.plan){toast('Choose a plan first.');return}
  if(!setupReady(s.plan)){toast('Add a payment method first.');return}
  if(subEnded(s)){toast('Your subscription has ended. Renew to go live.');return}
  s.live=true;restoredNotice=false;
  persist();patchStatusDom();
  toast('Your store is live');
}
// ---- Drafts: what is typed in the create-store, add-product and store-details forms stays on this phone until Save.
// Save sends it to the server and clears the draft. Photos are not kept in drafts (too large for local storage).
const hydrated={};
let storeDraftSkipOnce=false;
function hydrateOnce(name,fn){const k=name+'|'+((me&&me.email)||'');if(hydrated[k])return;hydrated[k]=true;fn()}
function draftKeyFor(name){return me&&me.email?'nexora_'+name+'_'+me.email:null}
function draftRead(name){try{const k=draftKeyFor(name),raw=k&&localStorage.getItem(k);return raw?JSON.parse(raw):null}catch(e){return null}}
function draftWrite(name,obj){try{const k=draftKeyFor(name);if(k)localStorage.setItem(k,JSON.stringify(obj))}catch(e){}}
function draftClear(name){try{const k=draftKeyFor(name);if(k)localStorage.removeItem(k)}catch(e){}}
function saveCreateDraft(){
  if(!$('cShop'))return;
  draftWrite('create_draft',{shop:$('cShop').value,loc:$('cLoc').value,catOther:$('catOther')?$('catOther').value:'',cats:catPicks.slice(),color:cColor,social:socialState.c.map(r=>({id:r.id,user:r.user}))});
}
function restoreCreateDraft(){
  const d=draftRead('create_draft');if(!d||!$('cShop'))return;
  catPicks=Array.isArray(d.cats)?d.cats.slice():[];
  cColor=d.color||null;
  $('cShop').value=d.shop||'';$('cLoc').value=d.loc||'';
  if($('catOther'))$('catOther').value=d.catOther||'';
  socialState.c=Array.isArray(d.social)?d.social.slice():[];
  renderCats();buildCSw();renderSocialEditor('c');
}
function saveProductDraft(){
  if(!$('aName'))return;
  const data={name:$('aName').value,price:$('aPrice').value,code:$('aCode').value,sub:$('aSub').value,desc:$('aDesc')?$('aDesc').value:'',pct:$('aPct').value,exp:$('aExp').value,noExp:$('aNoExp').checked,disc:$('aDisc').checked,variants:variants.slice(),queue:queue.map(p=>Object.assign({},p,{imgs:[]}))};
  const empty=!data.name&&!data.price&&!data.code&&!data.sub&&!data.desc&&!data.pct&&!data.exp&&!data.noExp&&!data.disc&&!data.variants.length&&!data.queue.length;
  if(empty)draftClear('product_draft');else draftWrite('product_draft',data);
}
function restoreProductDraft(){
  const d=draftRead('product_draft');if(!d||editIdx!==null||!$('aName'))return;
  $('aName').value=d.name||'';$('aPrice').value=d.price||'';$('aCode').value=d.code||'';$('aSub').value=d.sub||'';
  if($('aDesc'))$('aDesc').value=d.desc||'';
  $('aPct').value=d.pct||'';$('aExp').value=d.exp||'';$('aNoExp').checked=!!d.noExp;$('aDisc').checked=!!d.disc;
  $('discBox').classList.toggle('hidden',!d.disc);
  variants=Array.isArray(d.variants)?d.variants.slice():[];renderVariants();
  if(Array.isArray(d.queue)&&d.queue.length&&!queue.length)queue=d.queue.slice();
  renderQueue();renderSubs();
}
// Store details draft: kept on this phone while you type, so a reload does not lose it. Cleared on Save.
function storeDraftKey(){return me&&me.email?'nexora_store_draft_'+me.email:null}
function saveStoreDraft(){
  if(storeDraftSkipOnce){storeDraftSkipOnce=false;return}
  try{
    const k=storeDraftKey();if(!k||!$('esName'))return;
    const other=$('esOther'),cod=$('esCod');
    localStorage.setItem(k,JSON.stringify({name:$('esName').value,loc:$('esLoc').value,other:other?other.value:'',cod:cod?cod.checked:null,picks:editPicks.slice(),social:socialState.e.map(r=>({id:r.id,user:r.user})),hours:hoursDraft?JSON.parse(JSON.stringify(hoursDraft)):null}));
  }catch(e){}
}
function applyStoreDraft(){
  try{
    const k=storeDraftKey();if(!k||!$('esName'))return;
    const raw=localStorage.getItem(k);if(!raw)return;
    const d=JSON.parse(raw);
    if(Array.isArray(d.picks)){editPicks=d.picks.slice();renderEditCats()}
    if(d.hours){hoursDraft=d.hours;renderHoursForm()}
    $('esName').value=d.name||'';$('esLoc').value=d.loc||'';
    const other=$('esOther');if(other)other.value=d.other||'';
    const cod=$('esCod');if(cod&&d.cod!==null)cod.checked=!!d.cod;
    if(Array.isArray(d.social)){socialState.e=d.social.slice();renderSocialEditor('e')}
  }catch(e){}
}
function clearStoreDraft(){try{const k=storeDraftKey();if(k)localStorage.removeItem(k)}catch(e){}}
function patchBell(){const b=$('bellDot');if(!b)return;const u=unreadCount();b.textContent=u||'';b.classList.toggle('hidden',!u)}
async function applyPending(){
  if(isEditing())return;
  if(pendingCat&&me&&!storeUnpushed){
    const c=pendingCat;pendingCat=null;
    const local=stores[me.email]||{};
    stores[me.email]=Object.assign({},c.store,{subPay:local.subPay});
    prods[me.email]=c.products||[];
    pendingRender=true;
  }
  if(pendingSync){pendingSync=false;try{await syncServer()}catch(e){}}
  if(pendingRender&&LIVE_VIEWS.includes(view)){
    pendingRender=false;
    render();
    if(view==='track'&&$('trCode')&&($('trCode').value||'').trim())trackOrder();
  }
}
// Updates only the status labels (Live/Offline, suspension notice, Go live, Share, Home badge).
// It touches no form fields, so it runs even while the user is editing.
function patchStatusDom(){
  if(!me)return;
  const s=stores[me.email];
  if(!s)return;
  const card=document.querySelector('#storeGrid .store[onclick="openStorePage(\''+me.email+'\')"]');
  if(card){
    card.querySelectorAll('.offTag').forEach(e=>e.remove());
    if(!storeOpenNow(s)){const t=document.createElement('span');t.className='offTag';t.textContent='Offline · not live yet';card.insertBefore(t,card.querySelector('.lg'));}
  }
  const bar=$('liveBar');
  if(bar){
    const sub=!!(s.plan&&String(s.plan).startsWith('sub')&&s.subExpiresAt!==undefined&&!s.suspended);
    if(s.suspended){bar.className='livebar off';bar.innerHTML='<span>●</span> Your store is suspended by Stockhaven. Reason: '+esc(s.suspendReason||'-')+'. Contact Thoughtflare12@gmail.com.'}
    else if(!sub){
      bar.className='livebar '+(s.live?'on':'off');
      bar.innerHTML=liveBarHtml(s);
    }
  }
  const gl=$('goLiveBtn');if(gl)gl.classList.toggle('hidden',!!s.live||!!s.suspended);
  const sb=$('shareBtn');if(sb)sb.classList.toggle('hidden',!s.live);
  const pm=$('pMeta');if(pm)pm.textContent=s.category+' · '+storeLoc(s)+(s.live?' · Live':' · Not live yet');
  const pb=$('pBanner');
  if(pb){pb.querySelectorAll('.offTag').forEach(e=>e.remove());if(!storeOpenNow(s))pb.insertAdjacentHTML('beforeend','<span class="offTag">Offline · not live yet</span>');}
}
// Fetches everything, updates only what changed, then applies it when safe.
async function fetchAll(){
  if(!me||!catalogueLoaded)return;
  const [ord,alerts,st,cat,who,subsList,pub]=await Promise.all([
    NexoraAPI.myOrders().catch(()=>orders),
    NexoraAPI.myAlerts().catch(()=>notifs),
    NexoraAPI.myStatus().catch(()=>null),
    NexoraAPI.myCatalogue().catch(()=>null),
    NexoraAPI.me().catch(()=>null),
    NexoraAPI.mySubscriptions(me.email).catch(()=>null),
    NexoraAPI.publicCatalogue().catch(()=>null)
  ]);
  const sig=JSON.stringify([ord,alerts,st,cat,who,subsList,pub]);
  if(sig!==lastSig){
    const first=lastSig==='';
    lastSig=sig;
    // Notifications
    const before=new Set(notifs.map(n=>n.id));
    const readIds=new Set(notifs.filter(n=>n.read).map(n=>n.id));
    const incoming=alerts.filter(n=>!n.to||n.to===me.email).map(n=>readIds.has(n.id)?Object.assign({},n,{read:true}):n);
    const fresh=incoming.filter(n=>!before.has(n.id)&&!n.read);
    notifs=incoming;
    patchBell();
    // My store status
    const s=stores[me.email];
    if(st&&s&&!first&&(!!s.suspended!==st.suspended||!!s.live!==st.live)){
      if(st.suspended)liveBanner('Your store is suspended'+(st.suspendReason?': '+st.suspendReason:'.'));
      else if(s.suspended)liveBanner('Your store has been restored.');
      else if(st.live)liveBanner('Your store is live.');
      else liveBanner('Your store is offline.');
    }
    if(st&&s&&s.suspended&&!st.suspended)restoredNotice=true;
    if(st&&s){s.suspended=st.suspended;s.suspendReason=st.suspendReason;s.live=st.live;}
    patchStatusDom();
    // My store and products: applied later, and only when they changed
    if(cat&&cat.store&&me){
      const catSig=JSON.stringify(cat);
      if(catSig!==lastCatSig){lastCatSig=catSig;pendingCat=cat;}
    }
    // Other stores that customers see
    if(pub){
      pub.forEach(item=>{
        if(item.email===me.email)return;
        stores[item.email]=item.store;
        prods[item.email]=item.products||[];
      });
      Object.values(stores).forEach(syncCats);
    }
    // Orders
    if(!first&&lastOrderCount>=0&&ord.length>lastOrderCount)liveBanner('You have a new order update.');
    lastOrderCount=ord.length;
    orders=ord;
    // Account
    if(who)me=who;
    // Subscriptions: the existing sync runs when it is safe
    const subsSig=JSON.stringify(subsList);
    if(subsSig!==lastSubsSig){lastSubsSig=subsSig;if(!first)pendingSync=true;}
    if(fresh.length)liveBanner(fresh[0].text||'New update');
    pendingRender=true;
  }
  if($('nxLedger'))loadLedger();
  await applyPending();
}
async function refreshMyOrders(){
  if(!me||!catalogueLoaded)return;
  try{
    const v=await NexoraAPI.syncCheck();
    if(v!==lastSyncV){
      await fetchAll();
      lastSyncV=v;
    }else{
      await applyPending();
    }
  }catch(e){}
}
setInterval(refreshMyOrders,15000);
setTimeout(()=>{try{liveNudge()}catch(e){}},2500);
function toggleMode(){mode=mode==='merchant'?'shopper':'merchant';render()}
function openNotifs(){
  $('sheet').classList.add('tall');
  const mine=myNotifs();
  const grp=(t,arr)=>arr.length?`<div class="muted" style="font-size:12px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;margin:16px 0 2px">${t} · ${arr.length}</div>`+arr.map(n=>nRow(n,notifs.indexOf(n))).join(''):'';
  const list=mine.length?grp('Unread',mine.filter(n=>!n.read))+grp('Read',mine.filter(n=>n.read)):'<p class="muted" style="margin-top:14px">No notifications yet.</p>';
  const clearBtn=mine.length?`<button class="btn g w" style="margin-top:12px" onclick="clearAllAsk()">Clear all notifications</button>`:'';
  $('sheet').innerHTML=sheetHead('Notifications',unreadCount()+' new')+clearBtn+list+`<button class="btn g w" onclick="notifs.forEach(n=>n.read=true);openNotifs();render()">Mark all as read</button>`;
  $('modal').classList.remove('hidden');
}
function setupReady(plan){
  const s=stores[me.email];
  if(plan.startsWith('comm-B'))return !!(s.payout&&s.payout.number);
  if(plan.startsWith('sub')&&!s.subPay)return false;
  return (s.pays||[]).length>0;
}
function openPaySetup(plan){
  pendingPlan=plan;
  if(plan.startsWith('comm-B'))addNotif('Stockhaven collects customer payments and pays you after a 5% commission. Add the account where you want to be paid.');
  else if(plan.startsWith('comm-A'))addNotif('Add the payment methods customers will pay you with. You pay Stockhaven the 5% commission.');
  else addNotif('Add payment methods to receive money from customers.');
  renderSetup();
  $('sheet').classList.add('tall');
  $('modal').classList.remove('hidden');
}
function renderSetup(){
  const plan=pendingPlan,s=stores[me.email],isB=plan.startsWith('comm-B');
  const title=isB?'Where Stockhaven pays you':'Add payment method';
  const sub=isB?'One payout account. Stockhaven sends your share here.':'Customers send money to this account so they can pay you.';
  const list=isB?(s.payout?[s.payout]:[]):(s.pays||[]);
  const listHtml=list.map((m,i)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#faf9ff;border-radius:16px;padding:12px;margin-top:8px"><span><b>${esc(m.method)}</b> · ${esc(m.number)}<br><span class="muted">${esc(m.title)}${m.bank?' · '+esc(m.bank):''}</span></span>${isB?'':`<button class="btn g sm" onclick="removeSetup(${i})" style="color:#c00">Remove</button>`}</div>`).join('');
  $('sheet').innerHTML=sheetHead(title,'Before you go live')+`<p class="muted" style="margin-top:12px">${sub}</p>${listHtml}<div style="background:#faf9ff;border-radius:20px;padding:16px;margin-top:14px"><label>Method</label><select id="suMethod" onchange="$('suBankWrap').classList.toggle('hidden',this.value!=='Bank transfer')">${PAY_METHODS.map(x=>`<option>${x}</option>`).join('')}</select><div id="suBankWrap" class="hidden"><label>Bank name</label><input id="suBank" placeholder="e.g. HBL, MCB, Meezan"></div><label>Account number</label><input id="suNum" placeholder="03XX-XXXXXXX"><label>Account title</label><input id="suTitle" placeholder="Name on the account"></div>${isB?'':`<button class="btn g w" onclick="addSetup()">+ Add method</button>`}<button class="btn p w" onclick="finishSetup()">${isB?(s.live?'Save payout account':'Save and go live'):'Save payment method'}</button>`;
  if(isB&&s.payout){const p=s.payout;$('suMethod').value=p.method||'';$('suNum').value=p.number||'';$('suTitle').value=p.title||'';$('suBank').value=p.bank||'';$('suBankWrap').classList.toggle('hidden',p.method!=='Bank transfer')}
}
function readSetup(){
  const m={method:$('suMethod').value,number:$('suNum').value.trim(),title:$('suTitle').value.trim(),bank:$('suMethod').value==='Bank transfer'?$('suBank').value.trim():''};
  if(!m.number||!m.title||(m.method==='Bank transfer'&&!m.bank)){toast('Fill the number, account title and, for bank transfer, the bank name');return null}
  if(payConflict(m)){toast('This method and number is already added. Use a different number or method.');return null}
  return m;
}
function addSetup(){
  const m=readSetup();if(!m)return;
  const s=stores[me.email];s.pays=(s.pays||[]).concat([m]);s.pay=s.pays[0];
  renderSetup();
}
function removeSetup(i){stores[me.email].pays.splice(i,1);renderSetup()}
function finishSetup(){
  const s=stores[me.email],plan=pendingPlan;
  if(plan.startsWith('comm-B')){
    const m=readSetup();
    if(!m)return;
    s.payout=m;
    if(s.live){persist();closeProd();toast('Payout account saved');render();return}
  }else if($('suNum').value.trim()||$('suTitle').value.trim()){
    const m=readSetup();if(!m)return;
    s.pays=(s.pays||[]).concat([m]);s.pay=s.pays[0];
  }
  if(!setupReady(plan)){toast(plan.startsWith('comm-B')?'Add your payout account first':(plan.startsWith('sub')&&!s.subPay)?'Submit your subscription payment first':'Add at least one payment method first');return}
  activate(plan);
}

// ---- Store details editing ----
function renderStoreForm(){
  const s=me&&stores[me.email];if(!s||!$('esName'))return;
  $('esName').value=s.name;
  $('esLoc').value=s.location||'';
  if(!socialState.e.length)socialState.e=socialRowsFrom(s.social);
  renderSocialEditor('e');
  editPicks=storeCats(s).slice();
  renderEditCats();
  renderHoursForm();renderCodBox();
  applyStoreDraft();
}
function renderCodBox(){
  const box=$('codBox');if(!box||!me)return;
  const s=stores[me.email]||{};
  if(String(s.plan||'').startsWith('comm-B')){box.innerHTML='<div class="muted" style="font-size:13px;margin-top:14px">Cash payments are not available on the plan where Stockhaven collects payments.</div>';return}
  box.innerHTML=`<label style="display:flex;gap:8px;align-items:center;cursor:pointer;margin-top:14px"><input type="checkbox" id="esCod" style="width:auto" ${s.cod?'checked':''}><b>Accept cash payments</b></label><p class="muted" style="margin:4px 0 0 26px;font-size:13px">Customers can pay in cash on delivery, at pickup, or on arrival for visits.</p>`;
}
// ---- Opening hours (optional). Times are set by the seller; the default is 8:00 to 21:00 ----
const HOUR_DAYS=[['mon','Monday'],['tue','Tuesday'],['wed','Wednesday'],['thu','Thursday'],['fri','Friday'],['sat','Saturday'],['sun','Sunday']];
var hoursDraft=null;
function hoursFromStore(s){const h=(s&&s.hours)||null;const days={};HOUR_DAYS.forEach(([k])=>{days[k]=(h&&h[k])?{open:!!h[k].open,all24:!!h[k].all24,from:h[k].from||'08:00',to:h[k].to||'21:00'}:{open:false,from:'08:00',to:'21:00'}});return {on:!!h,days}}
function renderHoursForm(){
  const box=$('hoursBox');if(!box||!me)return;
  if(!hoursDraft)hoursDraft=hoursFromStore(stores[me.email]);
  const rowStyle='display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line);flex-wrap:wrap';
  const rows=HOUR_DAYS.map(([k,n])=>{
    const d=hoursDraft.days[k];
    let extra='';
    if(d.open){
      extra=`<label style="display:flex;gap:6px;align-items:center;margin:6px 0 0;width:100%;cursor:pointer"><input type="checkbox" style="width:auto" ${d.all24?'checked':''} onchange="hoursDraft.days.${k}.all24=this.checked;renderHoursForm()"><span>Open 24 hours</span></label>`;
      if(!d.all24)extra+=`<div style="display:flex;gap:6px;align-items:center;width:100%;margin-top:6px"><input type="time" value="${d.from}" oninput="hoursDraft.days.${k}.from=this.value" style="flex:1"><span class="muted">to</span><input type="time" value="${d.to}" oninput="hoursDraft.days.${k}.to=this.value" style="flex:1"></div>`;
    }
    return `<div style="${rowStyle}"><b>${n}</b><button type="button" class="btn sm ${d.open?'p':'g'}" onclick="hoursDraft.days.${k}.open=!hoursDraft.days.${k}.open;renderHoursForm()">${d.open?'Open':'Closed'}</button>${extra}</div>`;
  }).join('');
  const week=`<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm p" onclick="setWeekAll24()">Whole week 24 hours</button></div>`;
  box.innerHTML=`<div style="margin-top:14px;background:#faf9ff;border-radius:18px;padding:14px"><label style="display:flex;gap:8px;align-items:center;cursor:pointer;margin:0"><input type="checkbox" style="width:auto" ${hoursDraft.on?'checked':''} onchange="hoursDraft.on=this.checked;renderHoursForm()"><b>Set opening hours (optional)</b></label>${hoursDraft.on?week+rows:''}</div>`;
}
function setWeekAll24(){
  if(!hoursDraft)return;
  HOUR_DAYS.forEach(([k])=>{const d=hoursDraft.days[k];d.open=true;d.all24=true});
  renderHoursForm();
}
function saveStoreDetails(){
  const s=stores[me.email];if(!s)return;
  if(storeUnderReview(s)){toast(REVIEW_MSG);return}
  const name=$('esName').value.trim();
  let cats=editPicks.filter(c=>c!=='Other');
  if(editPicks.includes('Other')){const o=$('esOther').value.trim();if(!o){toast('Type your category in the box');return}cats.push(o)}
  if(!name){toast('Store name is required');return}
  if(!cats.length){toast('Choose at least one category');return}
  if(cats.length>planCatLimit(s.plan)){toast('Your plan allows '+planCatLimit(s.plan)+' categor'+(planCatLimit(s.plan)===1?'y':'ies'));return}
  if(hoursDraft){
    if(hoursDraft.on){
      const h={};
      for(const [k,n] of HOUR_DAYS){
        const d=hoursDraft.days[k];
        if(d.open&&!d.all24&&(!d.from||!d.to||d.to<=d.from)){toast('Check the hours for '+n+': closing time must be after opening time');return}
        h[k]=d.open?(d.all24?{open:true,all24:true,from:'00:00',to:'24:00'}:{open:true,from:d.from,to:d.to}):{open:false};
      }
      s.hours=h;
      hoursDraft=null;
    }else delete s.hours;
  }
  if($('esCod')){s.cod=!String(s.plan||'').startsWith('comm-B')&&$('esCod').checked}
  const soc=socialFromForm('e');
  if(soc.error){toast(soc.error);return}
  s.social=soc;
  s.name=name;s.cats=cats;s.category=cats.join(', ');s.location=$('esLoc').value.trim();syncCats(s);persist();
  clearStoreDraft();storeDraftSkipOnce=true;
  toast('Store details saved');
  renderProfile();
}

function liveStore(){
  if(!me){show('auth');return}
  if(mode!=='merchant'){showSwitchPrompt();return}
  if(!stores[me.email]){nav('create');return}
  openMyStore();return;
  nav('profile');
}
function toggleDrawer(force){
  const open=typeof force==='boolean'?force:!$('drawer').classList.contains('open');
  $('drawer').classList.toggle('open',open);
  $('drawerBg').classList.toggle('open',open);
  $('burger').classList.toggle('open',open);
}
function drawerGo(x){
  toggleDrawer(false);
  const ids={dashboard:'dDash',account:'dProf',store:'dStore',addProd:'dAdd',editProds:'dEdit',orders:'navOrders',myOrders:'dMy',payments:'navPay',track:'dTrack',notifs:'dNotifs',help:'dHelp'};
  drawerLast=ids[x]||null;
  if(x==='account')nav('account');
  else if(x==='store'){
    if(me&&stores[me.email]){if(mode!=='merchant'){showSwitchPrompt();return}closeProd();nav('create')}
    else openMyStore();
  }
  else if(x==='addProd'){backTo=null;nav('addProduct')}
  else if(x==='editProds')openProducts();
  else if(x==='dashboard')openDashboard();
  else if(x==='orders')openOrdersPage();
  else if(x==='myOrders')openMyOrders();
  else if(x==='payments')openPayDetails();
  else if(x==='track')nav('track');
  else if(x==='notifs')openNotifs();
  else if(x==='help')openHelp();
  else if(x==='logout')logout();
}
function openHelpOld(){
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Help','Stockhaven support')+`<p class="muted" style="margin-top:14px">Need help with your store, orders, or payments? Contact Stockhaven support.</p><div style="background:#faf9ff;border-radius:18px;padding:16px;margin-top:12px"><b>Support</b><br><span class="muted">Contact details: placeholder, to be replaced</span></div>`;
  $('modal').classList.remove('hidden');
}

// ---- My store, plan lock, help ----
function subEnded(s){return !!s&&!!s.plan&&s.plan.startsWith('sub')&&s.subExpiresAt!==undefined&&(!s.subExpiresAt||new Date(s.subExpiresAt)<new Date())}
// The plan can be reset only after it has ended
function planResetOpen(){const s=me&&stores[me.email];return !!s&&subEnded(s)}
function planEndTxt(s){return s&&s.subExpiresAt?new Date(s.subExpiresAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''}
function goSec(id){closeProd();nav('profile');setTimeout(()=>{const el=$(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},250)}
async function resetPlan(){
  const s=stores[me.email];
  if(!s||!planResetOpen()){toast('The plan can be reset after it ends');return}
  try{
    await NexoraAPI.resetPlan();
  }catch(e){toast(e.message);return}
  // Reload the store from the server, so the phone and the database match. Nothing is deleted.
  await loadCatalogue();
  toast('Plan reset. Choose a new plan to go live.');
  render();openMyStore();
}
function showAccountPrompt(title,text){
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead(title,'Free to join')+`<p class="muted" style="margin-top:12px;line-height:1.6">${text}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">${['Open your own store','Add services and products','Track your orders','Get order alerts'].map(t=>`<div style="background:#f3efff;border-radius:16px;padding:14px;font-weight:700;font-size:14px">${t}</div>`).join('')}</div><button class="btn p w" onclick="closeProd();show('auth');authMode='signup';renderAuth()">Create account</button><button class="btn g w" onclick="closeProd();show('auth');authMode='login';renderAuth()">I already have an account</button>`;
  $('modal').classList.remove('hidden');
}
function openMyStore(){
  closeProd();
  if(!me){showAccountPrompt('Create an account first','To open your store and sell, create a free account first. It takes a minute, and then you can set up your whole store.');return}
  if(!stores[me.email]){mode='merchant';nav('create');return}
  if(mode!=='merchant'){showSwitchPrompt();return}
  view='profile';render();window.scrollTo(0,0);
}
function openHelp(){
  $('sheet').classList.add('tall');
  $('sheet').innerHTML=sheetHead('Help and support','We are here for you')+`<div class="mgrid"><a class="mtile" href="mailto:Thoughtflare12@gmail.com"><b>Email</b><span>Thoughtflare12@gmail.com</span></a><a class="mtile" href="https://wa.me/923134785368" target="_blank" rel="noopener"><b>WhatsApp</b><span>03134785368</span></a><div class="mtile"><b>Mobile</b><span>03134785368</span></div></div><div class="card" style="margin-top:14px"><b>Ask about an order</b><p class="muted" style="margin:6px 0 10px">Tell us your order code and what you need, and we will reply by email.</p><label>Order code</label><input placeholder="NX-XXXX"><label>Message</label><textarea rows="3" placeholder="What do you need help with?"></textarea><button class="btn p w" onclick="sendHelp()">Send</button></div>`;
  $('modal').classList.remove('hidden');
}

// ---- Init ----
(function(){ document.querySelectorAll('.pw button').forEach(b=>b.innerHTML=EYE); applyLayout(); applyTheme(); NexoraReviews.load().then(()=>render()); $('catBrowse').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;browseCat=b.dataset.c;renderStores()}); render(); checkSession(); setInterval(syncServer,30000); })();

function sendHelp(){
  const o=((document.querySelector('#sheet input')||{}).value||'').trim();
  const m=((document.querySelector('#sheet textarea')||{}).value||'').trim();
  location.href='mailto:Thoughtflare12@gmail.com?subject='+encodeURIComponent('Stockhaven help'+(o?' - order '+o:''))+'&body='+encodeURIComponent(m);
}
