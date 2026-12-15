
const $=s=>document.querySelector(s);
// Preserve legacy indices so existing photo collections keep their stock assignments.
const stocks=[
{name:'KODAK GOLD 200',brand:'Kodak',iso:'200',sub:'GOLD',color:'#f4b81a',ink:'#151510',style:'kodak',process:'C-41'},
{name:'KODAK ULTRAMAX 400',brand:'Kodak',iso:'400',sub:'ULTRAMAX',color:'#edb01c',ink:'#151510',style:'kodak',process:'C-41'},
{name:'KODAK PORTRA 160',brand:'Kodak',iso:'160',sub:'PORTRA',color:'#3c342e',ink:'#f0e7d0',style:'portra',process:'C-41'},
{name:'FUJICOLOR C200',brand:'FUJIFILM',iso:'200',sub:'FUJICOLOR',color:'#008d43',ink:'#f9f7e9',style:'fuji',process:'C-41'},
{name:'UM 400',retired:true,brand:'UM',iso:'400',sub:'COLOR NEGATIVE',color:'#e1e8d5',ink:'#244f35',style:'um',process:'C-41'},
{name:'KODAK GOLD 200',brand:'Kodak',iso:'200',sub:'GOLD',color:'#f4b81a',ink:'#151510',style:'kodak',process:'C-41'},
{name:'KODAK EKTAR 100',brand:'Kodak',iso:'100',sub:'EKTAR',color:'#171919',ink:'#f3eee2',style:'ektar',process:'C-41'},
{name:'FUJICHROME PROVIA 100F',brand:'FUJIFILM',iso:'100F',sub:'PROVIA',color:'#088e47',ink:'#f7f6ed',style:'provia',process:'E-6'},
{name:'FUJICHROME VELVIA 100',brand:'FUJIFILM',iso:'100',sub:'VELVIA',color:'#079443',ink:'#f7f6ed',style:'velvia',process:'E-6'},
{name:'KODAK 400',retired:true,brand:'Kodak',iso:'400',sub:'COLOR PRINT',color:'#f4b81a',ink:'#151510',style:'kodak',process:'C-41'}];
let collection;try{collection=JSON.parse(localStorage.getItem('film-cabinet-rolls-v1'));if(!Array.isArray(collection))throw Error()}catch{collection=[0,1,2,3,6,7].map(i=>({id:i,stock:i,deleted:false}))}let managing=false,lastDeleted=null;const rollStock=i=>stocks[collection.find(r=>r.id===i)?.stock??(i%stocks.length)];let current=0,photos=[],progress=0,target=0,anim=0,version=0,busy=false,urls=[];
const isRetiredRoll=r=>Boolean(stocks[r.stock]?.retired);
function makeCartridge(stock){const wrap=document.createElement('div');wrap.className='cartridge realistic';const img=document.createElement('img');const type=stocks.findIndex(s=>s.name===stock.name);img.src='assets/cartridge-v12-'+type+'.png';img.alt=stock.name+' 35mm 金属暗盒';img.width=360;img.height=460;img.decoding='async';img.draggable=false;wrap.append(img);return wrap}
function cartridge(id){return makeCartridge(rollStock(id))}
function persistCollection(){try{localStorage.setItem('film-cabinet-rolls-v1',JSON.stringify(collection));return true}catch{$('#addStatus').textContent='无法保存，请允许浏览器本地存储后重试。';return false}}
let __fillQ=[];function __startFill(){for(const it of __fillQ.splice(0)){if(it.btn.isConnected&&!it.btn.firstElementChild)it.btn.append(it.make())}}
function renderCollection(){
  const visible=collection.filter(r=>!r.deleted&&!isRetiredRoll(r));
  const list=visible.slice(0,14);
  const stage=$('#collection');
  stage.replaceChildren();
  __fillQ=[];
  const ROW_TOP=[6.9,54.6],ROW_H=34;
  // 少量胶卷时上下层交替摆，柜子看起来是「陈列」而不是「堆货」；超过 7 卷才先填满上层
  const rows=list.length<=7
    ? [list.filter((r,i)=>i%2===0),list.filter((r,i)=>i%2===1)]
    : [list.slice(0,7),list.slice(7,14)];
  rows.forEach((items,row)=>{
    const n=items.length;
    if(!n)return;
    const cell=100/n,w=Math.min(13,92/n);
    items.forEach((r,i)=>{
      const slot=document.createElement('div');
      slot.className='roll-slot';
      slot.style.setProperty('--slot-left',(i*cell+(cell-w)/2).toFixed(3)+'%');
      slot.style.setProperty('--slot-width',w.toFixed(3)+'%');
      slot.style.setProperty('--slot-top',ROW_TOP[row]+'%');
      slot.style.setProperty('--slot-h',ROW_H+'%');
      const b=document.createElement('button');
      b.className='roll-button';
      b.dataset.roll=r.id;
      b.dataset.name=rollStock(r.id).name;
      b.setAttribute('aria-label','打开胶卷 '+rollStock(r.id).name+' 编号 '+r.id);
      b.onclick=()=>openRoll(r.id);
      slot.append(b);
      if(managing){
        const del=document.createElement('button');
        del.className='delete-roll';
        del.setAttribute('aria-label','删除胶卷 '+rollStock(r.id).name+' 编号 '+r.id);
        del.textContent='−';
        del.onclick=()=>deleteRoll(r.id);
        slot.append(del);
      }
      stage.append(slot);
      // 暗盒的 3D 渲染最贵，先占好位置，再按帧补上内容
      __fillQ.push({btn:b,make:()=>{const m=cartridge(r.id);m.classList.add('mini');return m}});
    });
  });
  $('#rollSummary').textContent=visible.length?visible.length+' 卷胶片 · 每层最多 7 卷':'柜中还没有胶卷';
  const overflow=$('#overflowRolls');
  overflow.replaceChildren();
  visible.slice(14).forEach(r=>{
    const b=document.createElement('button');
    b.className='text-button';
    b.textContent=rollStock(r.id).name;
    b.onclick=()=>openRoll(r.id);
    overflow.append(b);
  });
  overflow.hidden=visible.length<=14;
  $('#restoreRoll').hidden=!collection.some(r=>r.deleted&&!isRetiredRoll(r));
  $('#manageRolls').textContent=managing?'完成整理':'整理胶卷';
  $('#manageRolls').setAttribute('aria-pressed',managing);
  $('.room-note span:last-child').textContent=visible.length?'点击一只暗盒，展开它的故事 ↗':'柜子空了，点“新增胶卷”开始收藏';
  $('#rollSelect').replaceChildren();
  visible.forEach(r=>{
    const o=document.createElement('option');
    o.value=r.id;
    o.textContent=rollStock(r.id).name;
    $('#rollSelect').append(o);
  });
  // 房间先画出来，暗盒随后逐帧补；照片没就绪就等 onload 再开始
  __startFill();
}
function deleteRoll(id){const r=collection.find(r=>r.id===id);r.deleted=Date.now();if(!persistCollection()){r.deleted=false;return}lastDeleted=id;renderCollection();$('#toast span').textContent='胶卷已从柜中移出，照片仍保留';$('#toast').hidden=false}
function restoreLast(){const r=collection.find(r=>r.id===lastDeleted&&r.deleted&&!isRetiredRoll(r))||collection.filter(r=>r.deleted&&!isRetiredRoll(r)).sort((a,b)=>b.deleted-a.deleted)[0];if(!r)return;if(collection.filter(x=>!x.deleted&&!isRetiredRoll(x)).length>=14){$('#toast span').textContent='柜子已满，请先腾出一个位置再恢复';$('#toast').hidden=false;return}r.deleted=false;if(!persistCollection()){r.deleted=Date.now();return}$('#toast').hidden=true;lastDeleted=null;renderCollection()}
$('#undoDelete').onclick=$('#restoreRoll').onclick=restoreLast;$('#manageRolls').onclick=()=>{managing=!managing;renderCollection()};stocks.forEach((s,i)=>{if(i===5||s.retired)return;const o=document.createElement('option');o.value=i;o.textContent=s.name;$('#stockSelect').append(o)});function previewStock(){$('#stockPreview').replaceChildren(makeCartridge(stocks[Number($('#stockSelect').value)]))}$('#stockSelect').onchange=previewStock;$('#uploadTop').onclick=()=>{$('#addStatus').textContent='';previewStock();$('#addRollDialog').showModal()};$('#closeAdd').onclick=()=>$('#addRollDialog').close();$('#addRollForm').onsubmit=e=>{e.preventDefault();if(collection.filter(r=>!r.deleted&&!isRetiredRoll(r)).length>=14){$('#addStatus').textContent='柜子已放满：每层最多 7 卷，共 14 卷。请先整理胶卷腾出位置。';return}const r={id:Date.now(),stock:Number($('#stockSelect').value),deleted:false};collection.push(r);if(!persistCollection()){collection.pop();return}$('#addRollDialog').close();$('#toast').hidden=true;renderCollection()};renderCollection();
let db;const dbReady=new Promise((resolve,reject)=>{const r=indexedDB.open('little-film-cabinet',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});r.onsuccess=()=>{db=r.result;resolve()};r.onerror=()=>reject(r.error)});dbReady.catch(()=>{});
async function dbOp(mode,fn){await dbReady;return new Promise((res,rej)=>{const tx=db.transaction('photos',mode),req=fn(tx.objectStore('photos'));let value;req.onsuccess=()=>value=req.result;tx.oncomplete=()=>res(value);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})}
const defaults=()=>Array.from({length:current<12?4:0},(_,i)=>({id:'demo-'+i,src:['assets/sample-1.webp', 'assets/sample-2.webp', 'assets/sample-3.webp', 'assets/sample-4.webp'][i],name:['街角的慢时光','海风与落日','窗边的一杯咖啡','山间来信'][i],demo:true}));
async function loadPhotos(){const requestedRoll=current,requestVersion=version;let all=[];try{all=await dbOp('readonly',s=>s.getAll())}catch{$('#status').textContent='当前浏览器无法保存照片，示例仍可浏览。'}if(requestedRoll!==current||requestVersion!==version)return;urls.forEach(URL.revokeObjectURL);urls=[];const own=all.filter(p=>p.roll===current);const deleted=new Set(all.filter(p=>p.roll===current&&p.hiddenDemo).map(p=>p.demoId));const actual=own.filter(p=>!p.hiddenDemo);const demo=defaults().filter(p=>!deleted.has(p.id));const room=Math.max(0,36-actual.length);photos=[...demo.slice(0,room),...actual.slice(0,36).map(p=>{const src=URL.createObjectURL(p.blob);urls.push(src);return {...p,src}})];$('#photoCount').textContent=photos.length+' / 36 张';$('#scrubber').max=photos.length;$('#upload').disabled=busy||actual.length>=36;renderFrames();setTarget(0,true)}
function renderFrames(){const track=$('#filmTrack');track.replaceChildren();const manager=$('#photoManager');manager.replaceChildren();photos.forEach((p,i)=>{const f=document.createElement('div');f.className='film-frame';const edge=document.createElement('div');edge.className='edge-text';edge.innerHTML='<span>'+rollStock(current).name+'</span><span>● '+String(i+1).padStart(2,'0')+'</span>';const bottom=document.createElement('div');bottom.className='edge-text bottom';bottom.innerHTML='<span>▸ '+String(i+1).padStart(2,'0')+' A</span><span>135 / 36 · '+(rollStock(current).process||'C-41')+'</span>';const b=document.createElement('button');b.setAttribute('aria-label','查看第'+(i+1)+'张 '+p.name);const img=document.createElement('img');img.src=p.src;img.alt=p.name;img.draggable=false;b.append(img);b.onclick=()=>{if(dragMoved)return;$('#largePhoto').src=p.src;$('#largeCaption').textContent=(i+1)+' / '+photos.length+' · '+p.name+(p.demo?' · AI 示例':'');$('#photoDialog').showModal()};f.append(edge,b,bottom);track.prepend(f);const item=document.createElement('div');item.className='manage-item';const text=document.createElement('span');text.textContent=(i+1)+'. '+p.name;const remove=document.createElement('button');remove.textContent='移除';remove.disabled=busy;remove.onclick=async()=>{try{if(p.demo)await dbOp('readwrite',s=>s.put({id:'hidden-'+current+'-'+p.id,roll:current,hiddenDemo:true,demoId:p.id}));else await dbOp('readwrite',s=>s.delete(p.id));await loadPhotos();$('#status').textContent='已从此卷移除照片。'}catch{$('#status').textContent='移除失败，请重试。'}};item.append(text,remove);manager.append(item)});const leader=document.createElement('div');leader.className='strip-leader';leader.setAttribute('aria-hidden','true');const leaderImage=makeCartridge(rollStock(current)).querySelector('img');leader.append(leaderImage);track.append(leader)}
let FRAME_W=300,EMPTY_MODE=-1;
function measureFrames(){
  const v=$('.film-frame')?.getBoundingClientRect().width || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--frame-w'));
  FRAME_W=v>0?v:300;
}
function paint(){
  const width=FRAME_W,win=$('#filmWindow');
  const cartWidth=$('#floating').getBoundingClientRect().width;
  const visible=Math.min(progress*width+cartWidth*.235,win.clientWidth);
  win.style.opacity=progress>.001?'1':'0';
  win.style.clipPath='inset(0 '+Math.max(0,win.clientWidth-visible)+'px 0 0)';
  $('#filmTrack').style.transform='translateX('+((progress-photos.length)*width)+'px)';
  $('#rollDialog').classList.toggle('has-film',progress>.001);
  const hint=$('#emptyHint');
  hint.hidden=progress>.08;
  // 提示文案只在张数从 0 变成非 0 时重写，避免每帧都动 innerHTML
  const mode=photos.length?1:0;
  if(mode!==EMPTY_MODE){
    EMPTY_MODE=mode;
    hint.innerHTML=mode?'向下滚动滚轮<br><span>转动卷轴 · 抽出第一张底片</span>':'这一卷还是空的<br><span>装入照片，开始收藏光</span>';
  }
  $('#frameCounter').textContent=String(Math.min(photos.length,Math.ceil(progress))).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
  const sc=$('#scrubber');
  sc.value=progress;
  sc.style.setProperty('--p',(photos.length?Math.min(1,progress/photos.length)*100:0)+'%');
  $('#prev').disabled=target<=0;
  $('#next').disabled=target>=photos.length;
}
function tick(){if(Math.abs(target-progress)<.001){progress=target;paint();anim=0;return}progress+=(target-progress)*.17;paint();anim=requestAnimationFrame(tick)}function setTarget(p,immediate=false){target=Math.max(0,Math.min(photos.length,p));if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches){cancelAnimationFrame(anim);anim=0;progress=target;paint()}else if(!anim)anim=requestAnimationFrame(tick)}
let openingAnimation=null;
async function openRoll(i){
 if(busy)return;const token=++version;const dlg=$('#rollDialog');current=i;
 cancelAnimationFrame(anim);anim=0;progress=target=0;
 // Reset stale film state BEFORE showing the modal, including the previous roll's exit bar.
 dlg.dataset.phase='opening';dlg.classList.add('opening');dlg.classList.remove('has-film');
 $('#filmWindow').style.clipPath='inset(0 100% 0 0)';$('#filmTrack').replaceChildren();
 document.querySelectorAll('.roll-button').forEach(b=>b.classList.toggle('selected',Number(b.dataset.roll)===i));
 $('#rollTitle').textContent=rollStock(i).name;$('#rollSelect').value=i;$('#status').textContent='';
 $('#floating').replaceChildren(cartridge(i));
 const origin=(document.querySelector('.roll-button[data-roll="'+i+'"]')||$('.room')).getBoundingClientRect();
 if(!dlg.open)dlg.showModal();document.body.classList.add('inspecting');
 const dest=$('#floating').getBoundingClientRect(),dx=origin.left+origin.width/2-dest.left-dest.width/2,dy=origin.top+origin.height/2-dest.top-dest.height/2;
 const dataReady=loadPhotos();
 // Keep the identical image node throughout opening and photo browsing.
 const imageReady=$('#floating img').decode().catch(()=>{});
 let landed=Promise.resolve();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const startScale=Math.max(.06,Math.min(origin.width/dest.width,origin.height/dest.height)),frames=[];
  for(let k=0;k<=40;k++){const t=k/40,t2=t*t,t3=t2*t,u=.42*(t3-2*t2+t)+(-2*t3+3*t2),j=1-u,lift=Math.sin(Math.PI*u),pop=Math.sin(Math.PI*Math.max(0,(u-.72)/.28));frames.push({translate:(dx*j).toFixed(2)+'px '+(dy*j-30*lift).toFixed(2)+'px',scale:(startScale+(1-startScale)*(1-Math.pow(1-u,1.35)))*(1+.01*pop),rotate:(-2.2*lift+.4*pop).toFixed(3)+'deg',offset:t})}
  openingAnimation=$('#floating').animate(frames,{duration:300,easing:'linear'});landed=openingAnimation.finished.catch(()=>{});
 }
 await Promise.all([dataReady,imageReady,landed]);
 if(token!==version||!dlg.open)return;
 measureFrames();paint();await new Promise(requestAnimationFrame);
 if(token!==version||!dlg.open)return;
 dlg.dataset.phase='ready';dlg.classList.remove('opening');openingAnimation=null;
}
$('#next').onclick=()=>setTarget(Math.floor(target+.01)+1);$('#prev').onclick=()=>setTarget(Math.ceil(target-.01)-1);$('#scrubber').oninput=e=>setTarget(Number(e.target.value),true);$('#rollDialog').addEventListener('wheel',e=>{if(e.target.closest('.manage')||$('#photoDialog').open)return;if($('#rollDialog').dataset.phase!=='ready'){e.preventDefault();return;}e.preventDefault();const delta=e.deltaY||e.deltaX;setTarget(target+Math.max(-1,Math.min(1,delta*(e.deltaMode===1?.08:.005))))},{passive:false});
let dragStart=0,dragBase=0,dragging=false,dragMoved=false;const stage=$('#unrollStage');stage.onpointerdown=e=>{if(e.button!==0)return;dragStart=e.clientX;dragBase=target;dragging=true;dragMoved=false};stage.onpointermove=e=>{if(!dragging)return;const dx=e.clientX-dragStart;if(Math.abs(dx)>5){dragMoved=true;stage.setPointerCapture(e.pointerId);setTarget(dragBase+dx/170)}};stage.onpointerup=stage.onpointercancel=()=>{dragging=false;setTimeout(()=>dragMoved=false,0)};
$('#rollDialog').addEventListener('keydown',e=>{if(e.target.matches('input,select,button'))return;if(e.key==='ArrowRight'){e.preventDefault();setTarget(Math.floor(target)+1)}if(e.key==='ArrowLeft'){e.preventDefault();setTarget(Math.ceil(target)-1)}});new ResizeObserver(()=>{measureFrames();paint()}).observe($('#filmWindow'));
function endInspect(){version++;openingAnimation?.cancel();openingAnimation=null;$('#rollDialog').dataset.phase='closed';$('#rollDialog').classList.remove('opening','has-film');document.body.classList.remove('inspecting');document.querySelectorAll('.roll-button').forEach(b=>b.classList.remove('selected'))}$('#closeRoll').onclick=()=>{if(!busy){$('#rollDialog').close();endInspect()}};$('#closePhoto').onclick=()=>$('#photoDialog').close();$('#rollDialog').addEventListener('cancel',e=>{if(busy){e.preventDefault();return}endInspect()});$('#rollDialog').addEventListener('close',endInspect);$('#upload').onclick=()=>$('#fileInput').click();
async function resizePhoto(file){const bmp=await createImageBitmap(file);const c=document.createElement('canvas');const scale=Math.min(1,2000/Math.max(bmp.width,bmp.height));c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close();return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('decode')),'image/jpeg',.9))}
$('#fileInput').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length||busy)return;busy=true;$('#upload').disabled=true;$('#rollSelect').disabled=true;$('#closeRoll').disabled=true;document.querySelectorAll('.manage-item button').forEach(b=>b.disabled=true);const roll=current,capacity=Math.max(0,36-photos.filter(p=>!p.demo).length),chosen=files.slice(0,capacity);let ok=0,fail=0;for(const file of chosen){$('#status').textContent='正在装入 '+(ok+fail+1)+' / '+chosen.length+'…';try{if(!file.type.startsWith('image/')||file.size>30*1024*1024)throw Error();const blob=await resizePhoto(file);await dbOp('readwrite',s=>s.put({id:crypto.randomUUID(),roll,name:file.name,blob}));ok++}catch{fail++}}busy=false;$('#rollSelect').disabled=false;$('#closeRoll').disabled=false;await loadPhotos();setTarget(photos.length);$('#status').textContent='已装入 '+ok+' 张。'+(files.length>capacity?'每卷最多 36 张，超出的 '+(files.length-capacity)+' 张未装入，可新增一卷继续收藏。':'')+(fail?' '+fail+' 张未成功，请使用 30MB 以内的 JPG、PNG、WebP 或 AVIF。':'')+'照片仅保存在当前浏览器。'};

let backdropDown=null;$('#rollDialog').addEventListener('pointerdown',e=>{backdropDown={x:e.clientX,y:e.clientY}});$('#rollDialog').addEventListener('click',e=>{if(busy||dragMoved||!backdropDown)return;const moved=Math.hypot(e.clientX-backdropDown.x,e.clientY-backdropDown.y);if(moved>6||e.target.closest('button,input,select,a,#floating,.film-exit,.film-window,.viewer-head>div,.viewer-foot,.viewer-title,.transport,.manage'))return;$('#rollDialog').close();endInspect()});
(async()=>{try{const all=await dbOp('readonly',x=>x.getAll());let changed=false;for(const p of all){if(Number.isInteger(p.roll)&&!collection.some(r=>r.id===p.roll)){collection.push({id:p.roll,stock:p.roll%stocks.length,deleted:false});changed=true}}if(changed){persistCollection();renderCollection()}}catch{}})();

const IMG={w:1536,h:1024};
const CAB={x1:205,y1:230,x2:1340,y2:800};
function sourceRect(){
  if(matchMedia('(max-width:760px)').matches){
    const x1=Math.max(0,CAB.x1-78),x2=Math.min(IMG.w,CAB.x2+74);
    const y1=Math.max(0,CAB.y1-200),y2=IMG.h;
    return {x:x1,y:y1,w:x2-x1,h:y2-y1};
  }
  // 桌面端裁掉上下一点空墙，让柜子在同样高度里占更大比例
  const y1=42,y2=IMG.h;
  return {x:0,y:y1,w:IMG.w,h:y2-y1};
}
function layoutStage(src){
  const el=$('#collection');
  el.style.left=((CAB.x1-src.x)/src.w*100).toFixed(4)+'%';
  el.style.top=((CAB.y1-src.y)/src.h*100).toFixed(4)+'%';
  el.style.width=((CAB.x2-CAB.x1)/src.w*100).toFixed(4)+'%';
  el.style.height=((CAB.y2-CAB.y1)/src.h*100).toFixed(4)+'%';
}
function fitRoom(){
  const wrap=$('.room-wrap'),room=$('.room');
  if(!wrap||!room)return;
  const note=$('.room-note');
  const cs=getComputedStyle(wrap);
  const pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight);
  const availW=Math.max(120,wrap.clientWidth-pad);
  const availH=Math.max(120,wrap.clientHeight-(note?note.offsetHeight:0)-6);
  const src=sourceRect();
  const ratio=src.w/src.h;
  const w=Math.max(160,Math.min(availW,availH*ratio,1720));
  room.style.width=Math.round(w)+'px';
  room.style.height=Math.round(w/ratio)+'px';
  if(note)note.style.maxWidth=Math.round(w)+'px';
  layoutStage(src);
  $('.collection-tools').style.width=Math.round(Math.min(w,1480))+'px';
  measureFrames();
  drawRoomBackground();
}
window.addEventListener('resize',()=>requestAnimationFrame(fitRoom));requestAnimationFrame(fitRoom);document.fonts.ready.then(fitRoom);

// Extend the existing room continuously to the viewport edges, preserving the cabinet alignment.
const backdrop=document.createElement('canvas');backdrop.id='roomBackdrop';backdrop.setAttribute('aria-hidden','true');document.body.prepend(backdrop);const blurLayer=document.createElement('canvas');blurLayer.id='roomBackdropBlur';blurLayer.setAttribute('aria-hidden','true');backdrop.after(blurLayer);window.__blurCanvas=blurLayer;const roomImage=new Image();roomImage.onload=()=>{window.__roomReady=1;fitRoom();drawRoomBackground();__startFill()};roomImage.src='assets/room-realistic.webp';
function drawRoomBackground(){if(!roomImage?.naturalWidth)return;const r=$('.room').getBoundingClientRect(),w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);backdrop.width=Math.round(w*dpr);backdrop.height=Math.round(h*dpr);const c=backdrop.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);const src=sourceRect();const sw=roomImage.naturalWidth,sh=roomImage.naturalHeight,left=Math.floor(r.left),top=Math.floor(r.top),rw=Math.ceil(r.width),rh=Math.ceil(r.height),right=left+rw,bottom=top+rh;
c.drawImage(roomImage,src.x,src.y,src.w,src.h,left,top,rw,rh);
// Reflect only the empty wall and floor margins at their native scale, preserving texture detail.
const wallSrc=110,floorSrc=150,wallH=wallSrc*rh/sh,floorH=floorSrc*rh/sh;
function stamp(sy,srcH,dy,dh,flip){c.save();c.translate(left,dy+(flip?dh:0));c.scale(1,flip?-1:1);c.drawImage(roomImage,src.x,sy,src.w,srcH,0,0,rw,dh);c.restore()}
for(let y=top-wallH,n=0;y>-wallH;y-=wallH,n++)stamp(src.y,wallSrc,y,wallH,n%2===0);
for(let y=bottom,n=0;y<h;y+=floorH,n++)stamp(sh-floorSrc,floorSrc,y,floorH,n%2===0);
// Extend a clean edge margin once, reversing its direction to keep the join continuous.
if(left>0){c.save();c.translate(left,0);c.scale(-1,1);c.drawImage(backdrop,(left+1)*dpr,0,64*dpr,h*dpr,0,0,left,h);c.restore()}
if(right<w){c.save();c.translate(w,0);c.scale(-1,1);c.drawImage(backdrop,(right-65)*dpr,0,64*dpr,h*dpr,0,0,w-right,h);c.restore()}
paintBlurLayer(w,h);document.documentElement.dataset.roomReady='true';
}

function paintBlurLayer(W,H){const bc=window.__blurCanvas;if(!bc)return;bc.width=Math.round(W);bc.height=Math.round(H);const b=bc.getContext('2d');b.filter='blur(7px)';b.drawImage(backdrop,-25,-25,W+50,H+50);b.filter='none'}
Promise.all([...document.querySelectorAll('#collection img')].map(im=>im.decode().catch(()=>{}))).then(()=>{document.documentElement.dataset.thumbnailsReady='true'});
