import type { FrameTemplate, LayoutSpec } from '../types/booth';

// Keep both crops outside the photo masks. The source coordinates exclude
// the video's subtitles, letterboxing and the person in the diner.
export function drawWaveArtwork(
  c: CanvasRenderingContext2D, frame: FrameTemplate, spec: LayoutSpec,
  scale: number, [still, sleeve]: HTMLImageElement[],
  layer: 'background' | 'foreground', note = ''
) {
  const cherry = frame.id === 'w2e-cherry';
  const { width: w, height: h, slots } = spec;
  const last = slots[slots.length - 1];
  const end = Math.round((last.y + last.h) * h);
  c.save();
  c.scale(scale, scale);
  if (layer === 'background') {
    if (cherry) {
      const sky = c.createLinearGradient(0, 0, 0, end);
      sky.addColorStop(0, '#06182f');
      sky.addColorStop(w/end, '#144064');
      sky.addColorStop(.64, '#1b557b');
      sky.addColorStop(1, '#76a7b8');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      // Keep the wordmark inside the top margin by extending only the cloud portion.
      c.drawImage(sleeve,282,39,518,124,0,0,747,98);
      c.drawImage(sleeve,800,39,198,124,747,0,153,98);
      c.drawImage(sleeve,282,163,716,555,0,98,w,w-98);
      const dusk=c.createLinearGradient(0,170,0,w);
      dusk.addColorStop(0,'rgba(13,48,79,0)');
      dusk.addColorStop(1,'#144064');
      c.fillStyle=dusk;
      c.fillRect(0,170,w,w-170);
      c.drawImage(still, 42, 10, 1196, 630, 0, h-530, w, 474);
      const transition = c.createLinearGradient(0,h-531,0,h-330);
      transition.addColorStop(0,'#5083a0');
      transition.addColorStop(1,'rgba(69,121,150,0)');
      c.fillStyle = transition;
      c.fillRect(0,h-531,w,201);
      c.fillStyle = '#020304';
      c.fillRect(0,h-57,w,57);
    } else {
      c.fillStyle = '#f7f6f2';
      c.fillRect(0,0,w,h);
      c.drawImage(sleeve,0,0,w,w);
      c.drawImage(sleeve,0,0,600,490,0,h-735,w,735);
      c.drawImage(still,0,0,1280,125,0,0,w,88);
      c.fillStyle = 'rgba(5,27,25,.42)';
      c.fillRect(0,0,w,88);
      for(const slot of slots) {
        c.strokeStyle='#1c3a33';
        c.lineWidth=3;
        c.strokeRect(slot.x*w-6,slot.y*h-6,slot.w*w+12,slot.h*h+12);
      }
    }
  } else {
    c.textBaseline='middle';
    c.textAlign='center';
    c.fillStyle=cherry ? '#14283b' : '#fff9df';
    c.font='italic 600 47px "Bodoni Moda", Georgia';
    c.fillText('wave to earth',cherry ? 260 : w/2,45);
    if(cherry) {
      c.fillStyle='#ffe5b9';
      c.font='bold 32px Georgia';
      c.fillText(frame.footerLabel,w/2,h-38,w-60);
      c.font='22px Georgia';
      c.textAlign='right';
      c.fillText(note,w-32,h-95,380);
    } else {
      c.save();
      c.translate(174,end+100);
      c.rotate(-.062);
      c.fillStyle='white';
      c.shadowColor='rgba(32,22,10,.28)';
      c.shadowBlur=10*scale;
      c.shadowOffsetY=4*scale;
      c.fillRect(-144,-98,288,196);
      c.shadowColor='transparent';
      c.drawImage(still,0,41,715,465,-134,-88,268,176);
      c.restore();
      c.fillStyle='#17362f';
      c.font='italic 600 109px "Bodoni Moda", Georgia';
      c.fillText('love.',w*.67,end+86);
      c.font='27px Georgia';
      c.fillText('0.1 flaws and all.',w*.67,end+159);
      c.font='700 26px Caveat';
      c.fillText(note,w*.67,end+206,490);
    }
  }
  c.restore();
}
