import type { FrameSticker } from '../types/booth';

// Cut lines in the original artwork's pixel coordinates. Only the silhouettes
// cross the photo borders. The raster sources stay intact.
const contours: Record<string,string> = {
  'char-disney-stitch.jpg': 'M150 514 Q154 463 205 410 L216 366 L199 351 C102 338 26 268 38 154 Q48 146 69 141 Q69 126 51 115 Q70 75 98 73 Q127 82 133 174 L181 263 Q190 195 229 175 Q247 137 268 156 Q306 143 380 161 L387 98 Q361 3 400 11 C482 34 503 145 441 227 Q455 256 454 301 Q435 333 366 357 L389 413 Q429 475 424 514 Q280 465 150 514Z',
  'char-disney-elsa.jpg': 'M50 494 Q58 415 86 405 C93 366 65 307 88 222 C110 98 142 75 212 65 Q253 10 320 55 Q355 88 383 164 L366 280 Q351 293 347 310 L322 390 Q405 395 410 494 Q225 549 50 494Z',
  'char-disney-buzz.jpg': 'M61 428 L73 305 L69 216 Q75 186 112 159 L135 132 L196 124 Q195 6 260 18 Q305 18 303 107 L384 99 L434 125 L437 187 Q478 211 465 281 L470 375 L455 398 L480 404 L442 482 Q294 510 146 450 L160 402 L148 368 L122 391 L84 445 Z',
  'char-disney-judy.jpg': 'M119 482 L135 445 Q107 422 147 390 L88 335 L177 272 Q72 250 124 205 C8 28 142 -57 155 75 L152 155 L191 149 Q180 -13 221 16 Q250 52 228 157 L262 210 Q270 241 222 260 L227 277 L287 321 L258 392 L274 436 L255 453 Q186 501 119 482 Z M123 339 L167 326 L181 375 L151 362Z M249 330 L265 334 L246 360Z',
  'char-disney-nick.jpg': 'M91 456 L75 348 L64 339 L101 255 L121 218 L113 179 Q64 144 100 108 L123 69 L152 53 Q166 -38 187 52 L225 70 Q393 -12 265 138 Q269 179 236 176 L207 216 L211 247 L231 277 L260 359 L250 369 L246 453 Q168 511 91 456Z',
  'char-disney-pooh.png': 'M51 467 L64 422 L98 356 L85 311 L113 296 Q53 198 82 130 C14 56 109 -2 120 76 Q171 46 234 66 C241 -22 323 66 277 98 L308 129 L296 174 C296 191 360 188 329 261 L345 271 L345 301 L406 340 Q482 411 506 485 Q237 551 51 467Z',
  'char-aot-eren.png': 'M20 512 L78 441 C120 355 31 187 112 70 C183 -43 389 -22 405 158 Q423 301 381 411 L510 457 L510 519Z',
  'char-aot-levi.png': 'M11 314 L78 222 L47 162 Q27 74 93 22 Q156 -26 257 31 Q339 89 300 179 L263 210 Q235 286 194 302 L168 303 L165 327Z',
  'char-aot-mikasa.png': 'M3 398 L22 335 L76 292 L58 276 L68 149 L90 114 Q101 11 204 3 C322 5 347 174 271 259 L288 302 Q311 311 322 398Z',
  'char-ghibli-totoro.png': 'M24 381 Q-4 323 73 160 L116 92 L106 67 L113 12 L136 70 L132 84 L229 90 L249 18 L255 68 L245 90 L282 135 C424 437 309 503 161 503 Q18 507 24 381Z',
  'char-ghibli-noface.png': 'M101 184 L109 111 L137 41 Q157 -10 192 36 L203 94 L208 185 Q154 197 101 184Z',
  'movie-dune-poster.jpg': 'M120 139 L132 139 Q118 84 163 54 Q247 39 242 111 L229 134 L207 175 L200 181 L174 211 L153 183 L128 175Z',
  'movie-interstellar-real.jpg': 'M94 61 L96 42 Q113 26 121 55 L127 66 L144 83 L150 142 L141 148 L132 112 L137 165 L135 212 L124 215 L111 151 L106 218 L90 223 L95 115 L82 149 L73 141 L80 86 Z',
  'movie-lalaland-real.jpg': 'M22 254 L46 275 L51 274 Q55 257 63 274 L58 283 L66 284 L76 276 L73 263 L82 262 L87 273 L106 263 L113 256 L124 256 L112 261 L92 283 L90 303 L80 328 L84 350 L66 350 L75 346 L69 328 L63 330 L59 347 L68 352 L54 352 L54 329 L40 326 L44 302 L46 282 Z M58 297 L71 284 L80 295 L69 301 L63 307 Z M58 294 L59 286 L65 290 Z',
};

const prepared = new Map<string, HTMLCanvasElement>();
export function characterCutout(st:FrameSticker, image:HTMLImageElement) {
  const name = st.src.split('/').pop()!;
  if (!name.startsWith('char-') && !contours[name]) return null;
  const cached = prepared.get(name);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = image.naturalWidth;
  c.height = image.naturalHeight;
  const ctx = c.getContext('2d')!;
  if (contours[name]) ctx.clip(new Path2D(contours[name]), 'evenodd');
  if (/stitch|totoro|lalaland/.test(name)) ctx.filter='brightness(1.38) saturate(1.22)';
  ctx.drawImage(image,0,0);
  const pixels = ctx.getImageData(0,0,c.width,c.height).data;
  let left=c.width, top=c.height, right=0, bottom=0;
  for (let y=0;y<c.height;y++) for(let x=0;x<c.width;x++){
    if(pixels[(y*c.width+x)*4+3]<50) continue;
    left=Math.min(left,x); top=Math.min(top,y); right=Math.max(right,x); bottom=Math.max(bottom,y);
  }
  const out=document.createElement('canvas');
  const pad=Math.ceil((bottom-top)*.019);
  out.width=right-left+1+pad*2;
  out.height=bottom-top+1+pad*2;
  const brush=out.getContext('2d')!;
  for(let n=0;n<16;n++){
    const angle=n*Math.PI/8;
    brush.drawImage(c,pad-left+Math.cos(angle)*pad,pad-top+Math.sin(angle)*pad);
  }
  brush.globalCompositeOperation='source-in';
  brush.fillStyle='#fffdf4';
  brush.fillRect(0,0,out.width,out.height);
  brush.globalCompositeOperation='source-over';
  brush.drawImage(c,pad-left,pad-top);
  prepared.set(name,out);
  return out;
}
