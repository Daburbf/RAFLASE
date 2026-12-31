import type { FrameTemplate, LayoutSpec } from '../types/booth';

type Brush = CanvasRenderingContext2D;

export function windowPath(c: Brush, f: FrameTemplate, i: number, x: number, y: number, w: number, h: number, scale: number) {
  const u = scale;
  const right = x+w, base = y+h;
  c.beginPath();
  if (f.pattern === 'movie-doomsday' || f.genre === 'fun') {
    const d = (f.genre === 'fun' ? 28 : 57)*u;
    c.moveTo(x+d,y);
    c.lineTo(right-d,y); c.lineTo(right,y+d); c.lineTo(right,base-d); c.lineTo(right-d,base);
    c.lineTo(x+d,base); c.lineTo(x,base-d); c.lineTo(x,y+d);
  } else if (f.id.startsWith('vg-') && f.layout==='grid-2x2') {
    const r=w*.28;
    c.roundRect(x,y,w,h,i%2 ? [18*u,r,18*u,r] : [r,18*u,r,18*u]);
  } else if (f.paintingUrl || f.genre === 'vintage') {
    const rise = h*(f.genre === 'vintage' ? .13 : i%2 ? .16 : .24);
    c.moveTo(x,base-30*u);
    c.lineTo(x,y+rise);
    c.bezierCurveTo(x,y-rise*.33,right,y-rise*.33,right,y+rise);
    c.lineTo(right,base-30*u);
    c.quadraticCurveTo(right,base,right-30*u,base);
    c.lineTo(x+30*u,base); c.quadraticCurveTo(x,base,x,base-30*u);
  } else if (f.genre === 'anime' && f.pattern !== 'anime-ghibli' && !f.id.includes('sakura')) {
    const a = i%2 ? 24*u : 0, b = 24*u-a;
    c.moveTo(x,y+a); c.lineTo(right,y+b); c.lineTo(right,base-a); c.lineTo(x,base-b);
  } else if (f.genre === 'animals' || f.genre === 'cute' || f.genre === 'disney') {
    const r = Math.min(w,h)*.17;
    c.roundRect(x,y,w,h, i%2 ? [r*.45,r,r*.45,r] : [r,r*.45,r,r*.45]);
  } else {
    const r = f.genre==='playful' ? .24 : f.genre==='music-band' ? .063 : f.genre==='minimal' ? .095 : .032;
    c.roundRect(x,y,w,h,Math.min(w,h)*r);
  }
  c.closePath();
}

function star(c:Brush,x:number,y:number,r:number) {
  c.beginPath();
  c.moveTo(x,y-r);
  c.quadraticCurveTo(x,y,x+r*.78,y); c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r*.78,y); c.quadraticCurveTo(x,y,x,y-r);
  c.fill();
}

// Coordinates here use print pixels so the small preview and the export match.
export function drawMargins(c:Brush, f:FrameTemplate, spec:LayoutSpec, scale:number) {
  const {width:w,height:h,slots} = spec;
  const end = Math.max(...slots.map(s=>s.y+s.h))*h;
  const doom = f.pattern==='movie-doomsday';
  c.save();
  c.scale(scale,scale);
  c.fillStyle = c.strokeStyle = f.accentColor;
  c.lineWidth = 3;
  for (const x of [35,w-35]) {
    if (doom) {
      c.strokeStyle='#98b5a4';
      c.lineWidth=2;
      c.beginPath(); c.moveTo(x,85); c.lineTo(x,end-20); c.stroke();
      for(const s of slots){
        c.fillStyle='#9caf9c';
        c.beginPath(); c.arc(x,s.y*h+27,6,0,Math.PI*2); c.fill();
      }
    } else if (f.genre==='music-band') {
      c.globalAlpha=.74;
      for(let j=0;j<(end-140)/13;j++){
        const length=5+33*Math.abs(Math.sin(j*.32)*Math.cos(j*.135));
        c.fillRect(x-length/2,115+j*13,length,5);
      }
    } else if (f.genre==='cute' && f.pattern==='ribbon-scallop') {
      c.globalAlpha=.65;
      for(let y=100;y<end;y+=54){
        c.beginPath(); c.arc(x,y,18,0,Math.PI*2); c.stroke();
        c.beginPath(); c.arc(x,y,6,0,Math.PI*2); c.fill();
      }
    } else if (f.genre==='vintage' || f.genre==='minimal') {
      c.setLineDash(f.genre==='vintage' ? [8,8] : []);
      c.beginPath(); c.moveTo(x,106); c.lineTo(x,end); c.stroke();
      c.setLineDash([]);
      star(c,x,79,16); star(c,x,end+27,16);
    } else if (f.paintingUrl || f.genre==='playful' || f.id==='disney-frozen-ice') {
      if(f.paintingUrl) c.fillStyle='#fff1bc';
      for(let j=0;j<(end-120)/91;j++){
        const y=120+j*91;
        star(c,x,y,j%3 ? 11 : 23);
        c.beginPath(); c.arc(x+13,y+34,4,0,Math.PI*2); c.fill();
      }
    }
  }
  c.restore();
}

export function galleryLabel(c:Brush, f:FrameTemplate, spec:LayoutSpec, scale:number, caption:string, date:string, painting:HTMLImageElement|null) {
  const {width:w,height:h,slots}=spec;
  const end=Math.max(...slots.map(s=>s.y+s.h))*h;
  c.save(); c.scale(scale,scale);
  c.translate(w/2,(end+h)/2);
  const veil=c.createLinearGradient(0,-(h-end)/2,0,(h-end)/2);
  veil.addColorStop(0,'rgba(9,17,30,0)');
  veil.addColorStop(.42,'rgba(9,17,30,.58)');
  veil.addColorStop(1,'rgba(9,17,30,.82)');
  c.fillStyle=veil;
  c.fillRect(-w/2,-(h-end)/2,w,h-end+1);
  c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#fff7dd';
  c.shadowColor='#162032'; c.shadowBlur=7*scale;
  c.font='italic 600 66px "Bodoni Moda", Georgia';
  c.fillText(f.footerLabel,0,-12,w*.83);
  c.font='700 34px Caveat';
  c.fillText([f.headerTitle,caption,date].filter(Boolean).join('   /   '),0,54,w*.82);
  if(painting && f.id==='art-gold-museum'){
    c.save();
    c.translate(-w*.402,-130); c.rotate(-.14);
    c.beginPath(); c.ellipse(0,0,97,126,0,0,Math.PI*2);
    c.lineWidth=10; c.strokeStyle='#d7b57a'; c.stroke(); c.clip();
    c.drawImage(painting,-109,-126,218,252);
    c.restore();
  }
  c.restore();
}

export function doomPanel(c:Brush, spec:LayoutSpec, scale:number, portrait:HTMLImageElement, logo:HTMLImageElement, caption:string) {
  const {width:w,height:h}=spec;
  const strip = spec.id === 'strip-4';
  c.save();
  c.scale(scale,scale);
  const footer = strip ? 245 : 300;
  const logoW = strip ? 443 : 525;
  const cx = w/2;
  c.fillStyle='#050b0a';
  c.fillRect(0,h-footer,w,footer);
  // Trace the cloak and outstretched arms in each still's original coordinates.
  // Keep the light on the shoulder, omit the scenery and background figures.
  const silhouette = strip
    ? 'M233 414L242 395Q236 367 246 371L252 386L273 400L337 372L372 358L390 349L419 301L410 295L414 289L409 284L429 262L430 243L448 236L442 231Q461 205 471 152Q482 98 502 92Q533 70 558 97Q571 114 597 170L614 190Q641 177 681 210L707 249L720 284L738 295L874 279L928 219Q946 216 930 245L943 261L992 269L992 300L953 319L900 325L790 358L751 357L769 414Z'
    : 'M213 670L228 643Q218 590 235 605L247 629L278 650L436 584L457 579L484 541L516 493L505 485L509 474L499 464L533 424L532 397L564 381L553 378Q586 328 602 237Q619 163 651 150Q697 119 737 155C764 179 790 276 833 310Q874 289 943 347L981 407L1002 461L1026 482L1255 453L1280 427V533L1116 582L1053 581L1081 670Z';
  c.save();
  if(strip) {
    c.translate(-213,h-492);
    c.scale(1.21,1.21);
  } else {
    c.translate(-119,h-661);
    c.scale(1.04,1.04);
  }
  const mask=new Path2D(silhouette);
  c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=21*scale;
  c.fillStyle='#111a15'; c.fill(mask);
  c.clip(mask);
  c.shadowBlur=0;
  c.drawImage(portrait,0,0);
  c.restore();
  const vignette=c.createLinearGradient(0,h-footer,0,h);
  vignette.addColorStop(0,'rgba(0,6,5,0)');
  vignette.addColorStop(.52,'rgba(0,6,5,.36)');
  vignette.addColorStop(.93,'#030908');
  c.fillStyle=vignette;
  c.fillRect(0,h-footer,w,footer);
  c.save();
  c.translate(strip ? 90 : w-100,112);
  c.rotate(strip ? -.13 : .13);
  c.scale(.38,.38);
  c.translate(-158,-240);
  c.clip(new Path2D('M0 0H301V368H355L313 481H0Z'));
  c.drawImage(logo,0,0,1280,481);
  c.restore();
  c.shadowBlur=0; c.shadowOffsetY=0;
  const lh=logoW*logo.naturalHeight/logo.naturalWidth;
  c.drawImage(logo,cx-logoW/2,h-footer+(footer-lh-(caption?30:0))/2,logoW,lh);
  c.fillStyle='#d8e6da'; c.textAlign='center'; c.font='20px monospace';
  if (caption) c.fillText(caption,cx,h-18,logoW);
  c.restore();
}

export function drawCherries(c:Brush, f:FrameTemplate, spec:LayoutSpec, scale:number) {
  const {width:w,height:h,slots}=spec;
  if (f.id === 'cute-cherry-grid' || f.id === 'fun-diner-grid' || f.id === 'playful-soda-3') {
    c.save(); c.scale(scale,scale);
    c.translate(w*.5,slots[0].h*h + slots[0].y*h + 20);
    c.rotate(-.2);
    c.strokeStyle='#326133'; c.lineWidth=7;
    c.stroke(new Path2D('M-32 12 Q-4 -14 3 -53 Q10 -22 35 13'));
    c.fillStyle='#537d3f';
    c.fill(new Path2D('M3 -53 Q-16 -88 -58 -49 Q-28 -31 3 -53'));
    for(const x of [-32,35]) {
      c.fillStyle='#b21b36'; c.beginPath(); c.arc(x,16,29,0,Math.PI*2); c.fill();
      c.fillStyle='#ffdbce'; c.beginPath(); c.arc(x-9,6,6,0,Math.PI*2); c.fill();
    }
    c.restore();
  }
}

export function drawEdgeIllustrations(c:Brush, f:FrameTemplate, spec:LayoutSpec, scale:number) {
  const {width:w,height:h,slots}=spec;
  const night = f.id==='art-starry-night' || f.id==='movie-lalaland-3';
  const space = f.id==='disney-toystory-space' || f.id==='movie-interstellar-70mm';
  const frost = f.id==='disney-frozen-ice';
  const manga = f.genre==='anime' && !/sakura|ghibli/.test(f.id);
  const floral = f.id==='disney-stitch-aloha' || f.id==='art-gallery-canvas' || f.id==='anime-sakura-duo';
  c.save(); c.scale(scale,scale);
  c.lineCap='round'; c.lineJoin='round';
  slots.forEach((s,i)=>{
    const mirror = i%2===1;
    c.save();
    c.translate((mirror ? s.x : s.x+s.w)*w, s.y*h);
    c.scale(mirror?1:-1,1);
    c.fillStyle=c.strokeStyle=night?'#ffe591':'#fcfaf1';
    c.lineWidth=3;
    if (night) {
      for (const [x,y] of [[24,126],[71,76],[115,44]]) {
        c.globalAlpha=.83;
        c.beginPath(); c.moveTo(x,-15); c.lineTo(x,y); c.stroke();
        star(c,x,y, x===24?24:14);
      }
      star(c,46,175,10); star(c,155,24,13);
    } else if(space){
      c.rotate(.48);
      for(const r of [51,63]){
        c.beginPath(); c.ellipse(39,0,142,r,0,.28,2.8); c.stroke();
      }
      star(c,123,42,20);
      c.beginPath(); c.arc(67,62,8,0,Math.PI*2); c.fill();
    } else if(frost){
      for(const [x,y,r] of [[34,53,50],[111,18,26],[7,135,29]]){
        c.save(); c.translate(x,y); c.scale(r/48,r/48);
        for(let k=0;k<6;k++){
          c.rotate(Math.PI/3);
          c.stroke(new Path2D('M0 0V48M-12 28L0 39L12 28M-9 18L0 26L9 18'));
        }
        c.restore();
      }
    } else if(manga) {
      c.fillStyle=f.textColor;
      for(let j=0;j<11;j++){
        c.save(); c.rotate(.14*j);
        c.beginPath(); c.moveTo(-15,-4); c.lineTo(65+(j*41)%85,12); c.lineTo(-15,5); c.fill();
        c.restore();
      }
    } else if(floral){
      for(const [x,y,r] of [[15,7,47],[80,30,25],[33,78,20]]){
        c.save(); c.translate(x,y);
        c.fillStyle=f.genre==='disney'?'#ff9994':'#fff3ef';
        for(let j=0;j<5;j++){
          c.rotate(2*Math.PI/5);
          c.beginPath(); c.ellipse(0,r*.56,r*.36,r*.56,.1,0,Math.PI*2); c.fill();
        }
        c.fillStyle='#ffd961'; c.beginPath(); c.arc(0,0,r*.29,0,Math.PI*2); c.fill();
        c.restore();
      }
    }
    c.restore();
  });
  c.restore();
}

export function thronePanel(c:Brush,scale:number,scene:HTMLImageElement,logo:HTMLImageElement,note:string) {
  c.save();
  c.scale(scale,scale);
  c.fillStyle='#04100d';
  c.fillRect(0,0,900,200);
  c.drawImage(logo,229,20,442,166);
  // Stained glass flanks the strip, with the stairs aligned to the bottom edge.
  for(const x of [0,842]){
    for(let i=0;i<5;i++){
      c.save();
      c.translate(x, i*350 + (i%2 ? 350 : 0));
      c.scale(1,i%2 ? -1 : 1);
      c.globalAlpha=.75;
      c.drawImage(scene,325,0,58,350,0,0,58,350);
      c.restore();
    }
    c.fillStyle='#b89956';
    c.fillRect(x ? 841 : 57,0,2,1705);
  }
  c.drawImage(scene,375,163,450,230,0,1700,900,460);
  const shade=c.createLinearGradient(0,1700,0,2160);
  shade.addColorStop(0,'#07170f');
  shade.addColorStop(.23,'rgba(0,0,0,0)');
  shade.addColorStop(.83,'rgba(0,0,0,0)');
  shade.addColorStop(1,'#020907');
  c.fillStyle=shade;
  c.fillRect(0,1700,900,460);
  c.fillStyle='#ffedc6';
  c.textAlign='center';
  c.font='23px Georgia';
  c.fillText(note,450,2140,818);
  c.restore();
}

export function spiderPanel(c:Brush,scale:number,suit:HTMLImageElement,scene:HTMLImageElement,sunset:boolean,note:string) {
  c.save();
  c.scale(scale,scale);
  // Use the suit's woven webbing along both edges and the film lettering above.
  for(const x of [0,838]){
    c.save();
    c.translate(x,0);
    for(let i=0;i<6;i++){
      c.save();
      c.translate(0,(i+i%2)*300);
      c.scale(1,i%2 ? -1 : 1);
      c.drawImage(suit,561,1070,177,857,0,0,62,300);
      c.restore();
    }
    c.restore();
  }
  c.fillStyle='#0a101e';
  c.fillRect(62,0,776,205);
  c.drawImage(suit,183,2129,1634,538,164,7,572,188);
  if(sunset) c.drawImage(scene,1470,106,1100,562,0,1700,900,460);
  else c.drawImage(scene,665,0,735,376,0,1700,900,460);
  const shade=c.createLinearGradient(0,1700,0,2160);
  shade.addColorStop(0,'#0a101e');
  shade.addColorStop(.12,'transparent');
  shade.addColorStop(.78,'transparent');
  shade.addColorStop(1,'#0a101e');
  c.fillStyle=shade;
  c.fillRect(0,1700,900,460);
  c.textAlign='center';
  c.fillStyle='#fff';
  c.font='700 34px Caveat';
  c.fillText(note,450,2140,810);
  c.restore();
}

export function memeLettering(c:Brush,frame:FrameTemplate,scale:number,note:string){
  c.save();
  c.scale(scale,scale);
  c.textAlign='center';
  c.fillStyle=frame.accentColor;
  c.beginPath();
  c.ellipse(312,52,190,42,-.035,0,2*Math.PI);
  c.fill();
  c.fillStyle='#fff';
  c.font='700 48px Caveat';
  c.fillText(frame.footerLabel,312,66,315);
  c.fillStyle=frame.accentColor;
  c.font='700 36px Caveat';
  c.fillText(note,312,1829,530);
  for(const [x,y,r] of [[61,52,27],[524,62,17],[566,32,28],[583,521,32],[32,942,28],[588,1362,35],[45,1776,22],[550,1783,30]]){
    c.beginPath();
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5-1.25, size=r*(k%2 ? .51 : 1);
      c.lineTo(x+size*Math.cos(a),y+size*Math.sin(a));
    }
    c.closePath();
    c.fillStyle=x%2 ? '#ffb22e' : frame.accentColor;
    c.strokeStyle='#fff'; c.lineWidth=5; c.stroke(); c.fill();
  }
  c.restore();
}
