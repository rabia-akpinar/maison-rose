/* A 2D virtual dress-up renderer. Garment catalogs are sampled into transparent
   sprites at runtime; layers are placed on a fixed virtual mannequin. */
const Fit=(()=>{
 const imgs=new Map(),sprites=new Map();
 let portrait=null,version=0;const crop={zoom:1,x:0,y:0,shape:'oval'};
 const defaults={skin:'light',hair:'waves',hairColor:'natural',makeup:'rose'};
 const looks={skin:[['light','Açık'],['warm','Buğday'],['tan','Bronz'],['deep','Koyu']],hair:[['waves','Uzun dalgalı'],['bob','Kısa bob'],['pony','At kuyruğu'],['curls','Omuz boyu'],['none','Saçsız']],hairColor:[['natural','Doğal'],['dark','Siyah'],['brown','Kahve'],['blonde','Sarı'],['auburn','Bakır']],makeup:[['none','Doğal'],['rose','Pembe'],['red','Kırmızı ruj'],['plum','Bordo']]};
 function asset(n){return typeof embeddedAssets!=='undefined'&&embeddedAssets[n]?embeddedAssets[n]:'assets/'+n+'.webp'}
 function load(n){if(!imgs.has(n))imgs.set(n,new Promise((res,rej)=>{let im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('Görsel açılamadı: '+n));im.src=asset(n)}));return imgs.get(n)}
 function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function extract(im,x,y,w,h,threshold=34,single=false){let c=surface(Math.max(1,Math.round(w)),Math.max(1,Math.round(h))),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,x,y,w,h,0,0,c.width,c.height);let W=c.width,H=c.height,img=ctx.getImageData(0,0,W,H),d=img.data,n=W*H,visited=new Uint8Array(n),queue=new Int32Array(n),head=0,tail=0;
 // Use the local image corners to learn its neutral background.
 let samples=[];for(let [a,b] of [[4,4],[W-5,4],[4,H-5],[W-5,H-5]]){a=Math.max(0,Math.min(W-1,a));b=Math.max(0,Math.min(H-1,b));let k=(b*W+a)*4;samples.push([d[k],d[k+1],d[k+2]])}let bg=[0,1,2].map(j=>samples.map(s=>s[j]).sort((a,b)=>a-b)[2]);
 const similar=k=>{let p=k*4,r=d[p],g=d[p+1],b=d[p+2];return Math.max(Math.abs(r-bg[0]),Math.abs(g-bg[1]),Math.abs(b-bg[2]))<=threshold||d[p+3]<5};
 function push(k){if(k<0||k>=n||visited[k]||!similar(k))return;visited[k]=1;queue[tail++]=k}
 for(let a=0;a<W;a++){push(a);push((H-1)*W+a)}for(let b=0;b<H;b++){push(b*W);push(b*W+W-1)}
 while(head<tail){let k=queue[head++],a=k%W,b=(k/W)|0;d[k*4+3]=0;if(a>0)push(k-1);if(a<W-1)push(k+1);if(b>0)push(k-W);if(b<H-1)push(k+W)}
 if(single){
  const comps=new Int32Array(n);let best=0,bestSize=0,index=0;
  for(let k=0;k<n;k++){if(d[k*4+3]<10||comps[k])continue;index++;let h=0,t=0;queue[t++]=k;comps[k]=index;
   while(h<t){const q=queue[h++],x=q%W,y=(q/W)|0;for(const j of [x>0?q-1:-1,x<W-1?q+1:-1,y>0?q-W:-1,y<H-1?q+W:-1])if(j>=0&&!comps[j]&&d[j*4+3]>=10){comps[j]=index;queue[t++]=j}}
   if(t>bestSize){bestSize=t;best=index}
  }
  if(best)for(let k=0;k<n;k++)if(comps[k]!==best)d[k*4+3]=0;
 }
 let minX=W,minY=H,maxX=-1,maxY=-1;for(let b=0;b<H;b++)for(let a=0;a<W;a++){let k=(b*W+a)*4;if(d[k+3]>10){minX=Math.min(minX,a);maxX=Math.max(maxX,a);minY=Math.min(minY,b);maxY=Math.max(maxY,b)}}
 ctx.putImageData(img,0,0);if(maxX<minX||maxY<minY)return c;let out=surface(maxX-minX+1,maxY-minY+1);out.getContext('2d').drawImage(c,minX,minY,out.width,out.height,0,0,out.width,out.height);return out
 }
 function bounds(i,im){let row=Math.floor(i.cell/4),edges=i.sheet==='outerwear'?[0,.367,.755,1]:i.sheet==='wardrobe3'||i.sheet==='wardrobe4'?[0,.315,.65,1]:Array.from({length:i.rows+1},(_,r)=>r/i.rows);let x=(i.cell%4)*im.naturalWidth/4,y=edges[row]*im.naturalHeight,w=im.naturalWidth/4,h=(edges[row+1]-edges[row])*im.naturalHeight;return [x+3,y+3,w-6,h-6]}
 const whiteItems=new Set([1,5,11,25,29,40,44,48,67,71,77,82,85,91,95,99,59,100,105,108]);
 function sprite(i){if(!sprites.has(i.id))sprites.set(i.id,load(i.sheet).then(im=>extract(im,...bounds(i,im),i.id===59?5:whiteItems.has(i.id)?13:29,['top','bottom','dress','coat','bag','hat'].includes(i.cat))));return sprites.get(i.id)}
 function hairSprite(style){let k='hair-'+style;if(!sprites.has(k)){let index=['waves','bob','pony','curls'].indexOf(style);sprites.set(k,load('hair').then(im=>extract(im,index*im.naturalWidth/4+3,3,im.naturalWidth/4-6,im.naturalHeight-6,32)))}return sprites.get(k)}
 function mannequin(){if(!sprites.has('model'))sprites.set('model',load('model').then(im=>extract(im,0,0,im.naturalWidth,im.naturalHeight,15)));return sprites.get('model')}
 function drawPart(ctx,im,x,y,w,h){ctx.drawImage(im,x-w/2,y,w,h)}
 // Coordinates are measured on the same 360 × 640 scene as the mannequin.
 // Separate body anchors keep clothes and accessories independent of screen size.
 const topFit={
  0:[180,146,112,100],1:[180,116,161,148],2:[180,115,171,162],
  3:[180,117,149,133],12:[180,115,163,162],13:[180,124,106,140],
  14:[180,120,158,132],15:[180,115,178,228],
  40:[180,115,162,151],41:[180,116,161,148],42:[180,115,170,162],
  43:[180,124,106,140],52:[180,116,161,144],53:[180,115,170,162],
  54:[180,115,163,148],55:[180,126,119,115],
  108:[180,122,120,107],109:[180,117,151,115],
  110:[180,120,117,110],111:[180,119,112,111]
 };
 const dressFit={
  8:[180,118,171,485],9:[180,122,172,481],10:[180,119,175,484],
  11:[180,117,184,310],20:[180,146,265,454],21:[180,124,170,479],
  22:[180,118,184,306],23:[180,119,168,484],
  48:[180,124,266,477],49:[180,117,188,305],50:[180,146,265,456],
  51:[180,120,176,312],60:[180,119,169,484],61:[180,119,184,305],
  62:[180,121,175,480],63:[180,115,176,488]
 };
 const coatFit={
  80:[180,114,187,337],81:[180,113,184,174],82:[180,113,186,174],
  83:[180,113,184,166],84:[180,114,186,337],85:[180,113,181,172],
  86:[180,114,188,337],87:[180,114,189,337]
 };
 function boundsPart(i){
  let id=i.id,cat=i.cat;
  if(cat==='top')return topFit[id]||[180,146,112,101];
  if(cat==='bottom'){
   if(id===19)return [180,229,130,109];
   if(id===18)return [180,229,133,112];
   if([4,6,17,45,47,58].includes(id))return [180,229,157,id===58?190:239];
   return [180,229,144,357];
  }
  if(cat==='dress')return dressFit[id]||[180,120,180,480];
  if(cat==='coat')return coatFit[id];
  if(cat==='shoe')return [180,578,128,32];
  if(cat==='bag'){
   if([30,36].includes(id))return [276,323,62,54];
   if(id===28)return [276,321,55,77];
   return [276,320,66,74];
  }
  if(cat==='belt')return [180,227,94,17];
  if(cat==='glasses')return [180,69,49,17];
  if(cat==='hat')return [180,id===96?25:id===99?19:29,id===96?100:76,id===99?40:38];
  if(cat==='jewel'){
   if([72,74,76].includes(id))return [180,85,52,23];
   if(id===78)return [89,307,22,12];
   if(id===77)return [180,103,52,18];
   return [180,107,60,31];
  }
  return [180,150,100,100];
 }
 // Local horizontal fitting, with smooth width changes at the bust/waist/hips.
 // It keeps the original garment texture intact, rather than forcing a single scale.
 const profiles=new WeakMap();
 function profile(im){
  if(profiles.has(im))return profiles.get(im);
  const w=im.width,h=im.height,px=im.getContext('2d').getImageData(0,0,w,h).data;
  let rows=[];
  for(let y=0;y<h;y++){let a=w,b=-1;for(let x=0;x<w;x++)if(px[(y*w+x)*4+3]>100){a=Math.min(a,x);b=x}rows.push(b>=a?[a,b+1]:null)}
  profiles.set(im,rows);return rows
 }
 function interpolate(points,y){
  if(y<=points[0][0])return points[0][1];
  for(let k=1;k<points.length;k++)if(y<=points[k][0]){let [a,v]=points[k-1],[b,z]=points[k];return v+(z-v)*(y-a)/(b-a)}
  return points[points.length-1][1]
 }
 const torsoWidths=[[120,60],[137,91],[160,111],[183,110],[212,88],[229,86],[252,101],[280,120],[310,130],[334,128],[365,121],[406,114],[455,122],[480,128],[500,124],[535,114],[570,111],[590,124],[610,124]];
 // A row-wise width correction for narrow gowns, fitted waistlines and hips.
 function fittedDress(ctx,im,x,y,w,h,id){
  let rows=profile(im),sw=im.width,sh=im.height;
  let ball=[20,48,50].includes(id),short=[11,22,49,51,61].includes(id);
  for(let sy=0;sy<sh;sy++){
   let dy=y+sy*h/sh,r=rows[sy];if(!r)continue;
   let [a,b]=r,span=(b-a)*w/sw;
   let active=dy>=145&&dy<=(short?350:ball?330:590);
   let minimum=active?interpolate(torsoWidths,dy):0;
   // Neckline and straps retain their original shape; only the cloth-covered
   // body area is widened when narrower than the mannequin.
   let scale=span>5?Math.min(2.2,Math.max(1,minimum/span)):1;
   if(dy<158)scale=1+(scale-1)*Math.max(0,(dy-137)/21);
   if(!active)scale=1;
   if(!short&&!ball&&dy>570)scale=1+(scale-1)*Math.max(0,(590-dy)/20);
   let dh=h/sh;
   ctx.drawImage(im,0,sy,sw,1,x-w*scale/2,dy,w*scale,dh+.13)
  }
 }
 // The catalog photographs show shoes in side view. Align left and right
 // footwear independently instead of stretching a product across both feet.
 function fittedBottom(ctx,im,x,y,w,h,id){
  let rows=profile(im),sw=im.width,sh=im.height;
  let isPants=![4,6,17,18,19,45,47,58].includes(id);
  for(let sy=0;sy<sh;sy++){
   let dy=y+sy*h/sh,r=rows[sy];if(!r)continue;
   let [a,b]=r,span=(b-a)*w/sw,scale=1;
   if(span>5&&dy<(isPants?410:370)){
    let desired=interpolate(torsoWidths,dy)+(isPants?2:5);
    if(dy<250)scale=Math.max(.78,Math.min(1.8,desired/span));
    else scale=Math.min(1.9,Math.max(1,desired/span));
    let fadeEnd=isPants?410:370,fadeStart=isPants?390:345;
    if(dy>fadeStart)scale=1+(scale-1)*(fadeEnd-dy)/(fadeEnd-fadeStart);
   }
   ctx.drawImage(im,0,sy,sw,1,x-w*scale/2,dy,w*scale,h/sh+.13);
  }
 }
 function jewellery(ctx,im,id){
  const sw=im.width,sh=im.height;
  if([72,74,76].includes(id)){
   let w=id===74?14:10,h=id===74?18:23;
   for(let k=0;k<2;k++){
    let a=k*sw/2,cx=k===0?155:205;
    ctx.drawImage(im,a,0,sw/2,sh,cx-w/2,84,w,h)
   }
   return;
  }
  if(id===73||id===77){
   let cut=Math.round(sh*(id===73?.40:.36)),w=id===73?62:47,h=id===73?25:14;
   ctx.drawImage(im,0,cut,sw,sh-cut,180-w/2,id===73?112:106,w,h);return;
  }
  const [x,y,w,h]=boundsPart({cat:'jewel',id});drawPart(ctx,im,x,y,w,h)
 }
 function footwear(ctx,im,id){
  let boot=[33,66].includes(id),w=boot?40:38,h=boot?70:30,y=609-h;
  const sw=im.width,sh=im.height;
  // Crop a single shoe from the overlapping pair while retaining the toe.
  let sx=Math.round(sw*.20),cw=sw-sx;
  for(const [cx,flip] of [[boot?134:129,true],[boot?221:225,false]]){
   ctx.save();ctx.translate(cx,y);if(flip)ctx.scale(-1,1);
   ctx.drawImage(im,sx,0,cw,sh,-w/2,0,w,h);ctx.restore();
  }
 }
 async function draw(canvas,d,mode='studio'){
  const token=Symbol();canvas.fitToken=token;const settings={...defaults,...d.model},ctx=canvas.getContext('2d'),W=360,H=640;
  const list=Object.values(d.ids||{}).map(get).filter(Boolean),by=new Map(list.map(i=>[i.cat,i]));
  canvas.dataset.ready='no';canvas.width=W*2;canvas.height=H*2;ctx.scale(2,2);
  ctx.clearRect(0,0,W,H);
  if(mode!=='runway'){let g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fdf8f3');g.addColorStop(1,'#eedcd5');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.strokeStyle='#dac3b7';ctx.lineWidth=1;ctx.strokeRect(11,11,W-22,H-22);ctx.fillStyle='#c9a79728';ctx.beginPath();ctx.ellipse(W/2,614,88,12,0,0,Math.PI*2);ctx.fill()}
  try{
   const [base,wig,parts]=await Promise.all([mannequin(),settings.hair==='none'?Promise.resolve(null):hairSprite(settings.hair),Promise.all(list.map(async i=>({i,im:await sprite(i)})))]);
   if(!canvas.isConnected||canvas.fitToken!==token)return;
   const layers=new Map(parts.map(p=>[p.i.cat,p]));
   const baseFilter={light:'none',warm:'brightness(.94) saturate(1.12)',tan:'brightness(.78) saturate(1.2)',deep:'brightness(.56) saturate(1.38)'}[settings.skin]||'none';
   ctx.save();ctx.filter=baseFilter;ctx.drawImage(base,73,35,214,575);ctx.restore();
   if(portrait)drawPortrait(ctx);
   // Hair is a separate layer; the negative centre of every wig exposes the face.
   if(wig){const hairFilter={natural:'none',dark:'brightness(.55) saturate(.55)',brown:'brightness(.9) saturate(1.3)',blonde:'brightness(1.58) saturate(.75) sepia(.35)',auburn:'sepia(.65) saturate(1.9)'}[settings.hairColor]||'none';ctx.save();ctx.filter=hairFilter;const hairH={waves:158,bob:106,pony:116,curls:123}[settings.hair]||120;drawPart(ctx,wig,180,26,settings.hair==='waves'?112:102,hairH);ctx.restore()}
   function layer(cat){let p=layers.get(cat);if(!p)return;let [x,y,w,h]=boundsPart(p.i);if(cat==='shoe'){footwear(ctx,p.im,p.i.id);return}if(cat==='jewel'){jewellery(ctx,p.im,p.i.id);return}if(cat==='dress'){fittedDress(ctx,p.im,x,y,w,h,p.i.id);return}if(cat==='bottom'){fittedBottom(ctx,p.im,x,y,w,h,p.i.id);return}drawPart(ctx,p.im,x,y,w,h)}
   // First bottom/dress, then top, outerwear, belt, footwear and accessories.
   layer('shoe');
   if(by.has('dress'))layer('dress');else{layer('bottom');layer('top')}
   layer('coat');layer('belt');layer('bag');layer('jewel');
   if(!portrait&&settings.makeup!=='none'){let m={rose:['#c5788050','#a64867'],red:['#cb6c6f38','#a7263f'],plum:['#99607835','#70243d']}[settings.makeup];if(m){ctx.save();ctx.globalCompositeOperation='multiply';for(let x of [169,191]){let g=ctx.createRadialGradient(x,83,1,x,83,9);g.addColorStop(0,m[0]);g.addColorStop(1,'#FFFFFF00');ctx.fillStyle=g;ctx.fillRect(x-10,73,20,20)}ctx.fillStyle=m[1];ctx.globalAlpha=.58;ctx.beginPath();ctx.ellipse(180,93,6.5,2.4,0,0,Math.PI*2);ctx.fill();ctx.restore()}}
   layer('glasses');layer('hat');canvas.dataset.ready='yes';
  }catch(err){ctx.fillStyle='#75334a';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('Manken görseli yüklenemedi.',W/2,H/2);console.error(err)}
 }
 function drawPortrait(ctx){
 const rx=crop.shape==='round'?25:crop.shape==='long'?21:crop.shape==='heart'?24:23,ry=crop.shape==='round'?27:crop.shape==='long'?35:31,cx=180,cy=77;
 const w=portrait.naturalWidth,h=portrait.naturalHeight,scale=Math.max(rx*2/w,ry*2/h)*crop.zoom,iw=w*scale,ih=h*scale;
 ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.clip();ctx.drawImage(portrait,cx-iw/2+crop.x,cy-ih/2+crop.y,iw,ih);ctx.restore();
 }
 async function upload(file){
 if(!file)return;
 if(!file.type.startsWith('image/')||file.size>20*1024*1024){notify('20 MB altında bir JPG, PNG veya WebP seç.');return}
 const v=++version,url=URL.createObjectURL(file);
 try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
 if(v!==version)return;portrait=im;Object.assign(crop,{zoom:1,x:0,y:0,shape:'oval'});
 if('FaceDetector' in window){try{let faces=await new window.FaceDetector({fastMode:true,maxDetectedFaces:1}).detect(im);if(v!==version)return;if(faces.length){let b=faces[0].boundingBox,scale=Math.max(46/im.naturalWidth,62/im.naturalHeight);crop.zoom=Math.min(20,Math.max(1,Math.min(46/b.width,62/b.height)/scale));let k=scale*crop.zoom;crop.x=Math.max(-350,Math.min(350,Math.round((im.naturalWidth/2-b.x-b.width/2)*k)));crop.y=Math.max(-350,Math.min(350,Math.round((im.naturalHeight/2-b.y-b.height/2)*k)))}}catch{}}
 render();notify('Fotoğraf hazır. Yüzünü yakınlaştırıp hizalayabilirsin.');
 }catch{notify('Fotoğraf açılamadı. JPG veya PNG dene.')}finally{URL.revokeObjectURL(url)}
 }
 function removePhoto(){version++;portrait=null;Object.assign(crop,{zoom:1,x:0,y:0,shape:'oval'});}
 function portraitControls(){return '<details class="fit-settings photo-settings" '+(portrait?'open':'')+'><summary>Kendi yüzünle dene</summary><p class="note">Önden çekilmiş, yüzün net göründüğü bir fotoğraf seç. Sadece açık sayfada cihazında kullanılır; sunucuya gönderilmez.</p><label class="upload-label">Fotoğraf seç<input id="portraitFile" type="file" accept="image/*"></label>'+
 (portrait?'<div class="fit-options"><label>Yüz biçimi<select data-crop="shape">'+[['oval','Oval'],['round','Yuvarlak'],['long','Uzun'],['heart','Kalp']].map(([k,n])=>'<option value="'+k+'" '+(crop.shape===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Yakınlaştır<input type="range" min="1" max="20" step=".1" value="'+crop.zoom+'" data-crop="zoom"></label><label>Sağa / sola<input type="range" min="-350" max="350" step="1" value="'+crop.x+'" data-crop="x"></label><label>Yukarı / aşağı<input type="range" min="-350" max="350" step="1" value="'+crop.y+'" data-crop="y"></label></div><button class="btn light small full" data-action="removePhoto">Fotoğrafı kaldır</button>':'')+'</details>'}
 function adjust(k,v){if(Object.hasOwn(crop,k)){crop[k]=k==='shape'?v:Number(v);refresh()}}
 function markup(d,mode='studio'){return '<div class="fit-stage '+(mode==='runway'?'fit-runway':'')+'"><canvas class="fit-canvas" data-fit="'+(d.id??'draft')+'" data-mode="'+mode+'" width="720" height="1280" role="img" aria-label="Seçilen kıyafetlerin iki boyutlu manken üzerinde önizlemesi"></canvas></div>'}
 function controls(d){let v={...defaults,...d.model};return '<details class="fit-settings" open><summary>Mankenini özelleştir</summary><div class="fit-options">'+Object.entries(looks).map(([k,values])=>'<label>'+({skin:'Ten rengi',hair:'Saç modeli',hairColor:'Saç rengi',makeup:'Makyaj'})[k]+'<select data-model="'+k+'">'+values.map(([id,n])=>'<option value="'+id+'" '+(v[k]===id?'selected':'')+'>'+n+'</option>').join('')+'</select></label>').join('')+'</div></details>'}
 function refresh(){for(let canvas of document.querySelectorAll('canvas[data-fit]')){let d=canvas.dataset.fit==='draft'?state.draft:state.looks.find(l=>l.id===Number(canvas.dataset.fit));if(d)draw(canvas,d,canvas.dataset.mode)}}
 return {defaults,looks,draw,markup,controls,refresh,boundsPart,extract,sprite,portraitControls,upload,removePhoto,adjust};
})();
