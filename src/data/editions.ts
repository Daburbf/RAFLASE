import type { FrameGenre, FrameLayout, FrameTemplate, LayoutSpec } from '../types/booth';

type Edition = [
  genre: Exclude<FrameGenre, 'meme'>, layout: FrameLayout, title: string, imprint: string,
  paper: string, ink: string, accent: string, description: string,
];

const editions: Edition[] = [
  ['cute', 'strip-3', 'Cherry Picnic', 'sweet cherries', '#fff5df', '#971d39', '#ed8990', 'Sepasang ceri di atas kain gingham merah muda.'],
  ['music-band', 'strip-4', 'Side B', '33 ⅓ RPM', '#183990', '#ffefca', '#ff7044', 'Label piringan hitam biru kobalt dengan alur vinil.'],
  ['movie', 'grid-2x2', 'Midnight Cinema', 'ADMIT TWO', '#841c25', '#ffdf9c', '#f89653', 'Tiket bioskop merah dengan lampu marquise dan garis sobek.'],
  ['animals', 'strip-2', 'Neko Club', 'meow!', '#ffce66', '#35251e', '#fff5d9', 'Kucing hitam mengintip dari sudut foto.'],
  ['art', 'grid-5', 'Jardin Bleu', 'atelier de fleurs', '#f9efd9', '#2044a0', '#ee642c', 'Bunga potong kertas biru dengan putik jingga.'],
  ['retro', 'grid-6', 'Super Color', 'ISO 400', '#221f20', '#fff3cf', '#ffa335', 'Negatif film enam jepretan dengan penanda warna analog.'],
  ['anime', 'strip-4', 'Hana Matsuri', '花まつり', '#fbe3ee', '#621d46', '#d95b85', 'Kelopak sakura dan pola ombak seigaiha.'],
  ['disney', 'strip-3', 'Once Upon a Time', 'a wish at midnight', '#152855', '#ffe3a0', '#95bafa', 'Siluet istana dongeng di bawah gugus bintang.'],
  ['playful', 'grid-6', 'Checkmate!', 'your move', '#c8b8fc', '#342376', '#d5f65f', 'Papan catur ungu dan pion hijau limau.'],
  ['vintage', 'grid-2x2', 'Posta Roma', 'POSTE ITALIANE', '#f5e6c7', '#244c44', '#bd4432', 'Amplop pos udara dan cap bundar dari Roma.'],
  ['fun', 'grid-5', 'Disco Fever', 'dance all night', '#50225f', '#ffdfed', '#ff87bd', 'Bola disko merah muda dengan kilatan cahaya.'],
  ['minimal', 'strip-2', 'Still Life', 'RAFLASE', '#f4f1eb', '#262622', '#b64524', 'Paspartu putih tulang dengan nomor cetak dan tanda registrasi.'],
];

const repeat = (count: number, draw: (index: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('');

function artwork([genre, , title, imprint, paper, ink, accent]: Edition, spec: LayoutSpec) {
  const { width: w, height: h, slots } = spec;
  const bottom = Math.round(Math.max(...slots.map(s => s.y + s.h)) * h);
  const mid = w / 2;
  const labelY = bottom + (h - bottom) * .33;
  const g = (x: number, y: number, body: string, angle = 0, scale = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
  const circle = (x: number, y: number, r: number, color: string) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const path = (d: string, fill: string, stroke = 'none', size = 4) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${size}"/>`;
  const line = (d: string, color = ink, size = 4) => path(d, 'none', color, size);
  const type = (x: number, y: number, value: string, size: number, style = 'bold', family = 'Georgia') =>
    `<text x="${x}" y="${y}" fill="${ink}" font-family="${family}" font-size="${size}" font-weight="${style.includes('bold') ? 700 : 400}" font-style="${style.includes('italic') ? 'italic' : 'normal'}" text-anchor="middle">${value}</text>`;
  const spark = path('M0 -36 Q3 -3 28 0 Q3 3 0 36 Q-3 3 -28 0 Q-3 -3 0 -36', ink);
  const sides = (draw: (x: number) => string) => draw(35) + draw(w - 35);
  const rows = [...new Set(slots.map(s => Math.round(s.y * h)))];
  const corners = (motif: string) => rows.map((y,i) =>
    g(i % 2 ? w - 76 : 76, y, motif, i % 2 ? 14 : -14)).join('');
  let trim = '';
  let heading = type(mid, labelY + 28, title, w * .085, 'bold italic');
  let masthead = type(mid, 57, imprint, 34, 'italic');

  switch (genre) {
    case 'cute': {
      const cherry = line('M-33 24 Q0 0 6 -48 Q2 -10 32 37', '#385328', 6)
        + path('M6 -45 Q-25 -81 -58 -33 Q-14 -26 6 -45', '#385328')
        + circle(-33, 27, 31, ink) + circle(32, 37, 30, ink)
        + circle(-43, 15, 6, paper) + circle(23, 26, 6, paper);
      trim = sides(x => g(x, 0, `<rect x="-34" width="68" height="${h}" fill="url(#check)"/>`))
        + corners(cherry) + g(w - 103, bottom + 15, cherry, 18);
      break;
    }
    case 'music-band': {
      const record = circle(0,0,102,'#141820')
        + repeat(7,i => `<circle r="${43+i*9}" stroke="#525058" stroke-width="2" fill="none"/>`)
        + circle(0,0,37,accent) + circle(0,0,7,paper);
      trim = g(126, bottom + 102, record) + g(w - 90, rows[2], record, 0, .82)
        + sides(x => repeat(6,i => line(`M${x-20+i*8} 0v${bottom-40}`,ink,2)));
      heading = type(mid, labelY + 39, title, 116, 'bold italic', 'Arial Black')
        + repeat(19,i => line(`M${w-218+i*8} ${bottom+54}v76`, ink, i%3+2));
      masthead = type(mid, 60, imprint, 36, 'bold', 'Courier New');
      break;
    }
    case 'movie':
      trim = sides(x => repeat(32,i => circle(x, 30+i*48, 11, ink)))
        + `<path d="M0 ${bottom+28}h${w}" stroke="${accent}" stroke-width="5" stroke-dasharray="16 10"/>`
        + sides(x => g(x, labelY+28, spark, 0, 1.4));
      heading = type(mid,labelY+52,title,98);
      masthead += sides(x => line(`M${x===35 ? 87 : w-417} 42h330m-330 10h330`,ink,3));
      break;
    case 'animals': {
      const cat = path('M-58 0 L-56 -65 -19 -39 Q0 -44 19 -39 L56 -65 58 0 C68 77 -68 77 -58 0',ink)
        + [-23,23].map(x => circle(x,0,10,accent)+circle(x,0,5,ink)).join('')
        + path('M-7 13h14l-7 7z',paper) + line('M-41 16l-38 -9m38 19l-36 4M41 16l38 -9m-38 19l36 4',ink,4);
      trim = corners(cat) + g(95,bottom+16,cat,8)
        + g(w-92,bottom+64,line('M0 85q-55 -51 9 -100t-9 -80',ink,26));
      break;
    }
    case 'art':
    case 'anime': {
      const hana = genre === 'anime';
      const flower = repeat(hana ? 5 : 8,i => g(0,0,path(hana
        ? 'M0 0 Q-57 -54 -10 -84 L0 -70 10 -84 Q57 -54 0 0'
        : 'M0 0 C-68 -102 40 -99 0 0',hana ? accent : ink),i*(hana ? 72 : 45)))
        + circle(0,0,18,hana ? paper : accent);
      trim = corners(flower) + g(w-100,bottom+12,flower,20,hana ? .87 : 1.2)
        + g(96,bottom+45,flower,30,.68);
      if (hana) heading = type(mid,labelY+25,title,65,"bold italic");
      if (hana) trim += sides(x => repeat(47,i => g(x,140+i*49,
        repeat(3,j=>line(`M${-28+j*8} 0a${28-j*8} ${28-j*8} 0 0 1 ${56-j*16} 0`,accent,3)))));
      else trim += sides(x => repeat(12,i => g(x,200+i*138,path('M0 0Q-52 -26 8 -86Q39 -38 0 0',ink))));
      break;
    }
    case 'retro':
      trim = sides(x => repeat(43,i => `<rect x="${x-17}" y="${18+i*55}" width="34" height="30" rx="6" fill="${ink}"/>`))
        + ['#e23d27',accent,'#74ab76','#659fc8'].map((color,i) => line(`M${mid-128+i*64} ${bottom+169}h64`,color,12)).join('');
      heading = type(mid,labelY+35,title,106,'bold italic','Arial Black');
      masthead = type(mid,62,imprint,37,'bold','Courier New');
      break;
    case 'disney': {
      const tower = path('M-14 0v-54h-6l20 -52 20 52h-6V0',ink)+line('M0 -107v-16l17 6 -17 4',ink,3);
      trim = sides(x => repeat(18,i => g(x,70+i*115,spark,0,i%3 ? .33 : .83)))
        + g(mid,90,tower+g(-30,0,tower,0,.66)+g(30,0,tower,0,.66),0,.69)
        + g(mid-72,37,spark,0,.42) + g(mid+79,44,spark,0,.62)
        + line('M300 76Q450 -30 600 76',accent,3)
        + corners(spark+g(41,-33,spark,0,.47)+g(-27,48,spark,0,.4));
      masthead = '';
      heading = type(mid,labelY+26,title,74,'italic');
      break;
    }
    case 'playful': {
      const pawn = path('M-54 58Q-56 38 -37 36L-16 -11H16L37 36Q56 38 54 58Z',accent,ink,7)
        + circle(0,-36,35,ink)+circle(0,-36,28,accent)+line('M-32 -6h64',ink,9);
      trim = sides(x => repeat(60,i => path(`M${x-(i%2?32:0)} ${40*i}h32v40h-32z`,ink)))
        + corners(pawn);
      heading = type(mid,labelY+35,title,108,'bold','Arial Black');
      break;
    }
    case 'vintage':
      trim = sides(x => repeat(36,i => line(`M${x-15} ${i*51+21}l30 -16`,i%2 ? ink : accent,21)))
        + g(w-195,bottom+103, `<circle r="80" fill="none" stroke="${ink}" stroke-width="4"/>`
          + type(0,8,'ROMA',32,'bold','Courier New') + line('M-64 -22h128M-64 22h128'),-16);
      heading = type(mid,labelY+29,title,92,'italic');
      break;
    case 'fun': {
      const ball = circle(0,0,83,accent)+repeat(7,i=>{
        const a = i*20-60, b = Math.sqrt(83**2-a**2);
        return line(`M${a} ${-b}Q${a*1.54} 0 ${a} ${b} M${-b} ${a}Q0 ${a*1.54} ${b} ${a}`,paper,4);
      }) + g(42,-48,spark,0,1.45);
      trim = g(109,110,ball) + g(w-108,bottom+32,ball)
        + sides(x=>repeat(13,i=>g(x,232+i*127,spark,0,i % 2 ? .42 : .8)));
      heading = type(mid,labelY+35,title,105,'bold italic','Arial Black');
      break;
    }
    case 'minimal':
      trim = rows.map((y,i)=>type(37,y+25,`0${i+1}`,23,'normal','Courier New')
        + line(`M${w-36} ${y-13}v26m-13 -13h26`,accent,3)).join('');
      heading = type(mid,labelY+27,title,76,'normal');
      masthead = type(mid,54,imprint,24,'bold','Arial');
  }

  // Motifs live in the gutters so they survive cropping and never cross a face.
  const dividers = rows.slice(1).map((row,i) => {
    const above = slots.find(s => Math.round(s.y*h) === rows[i])!;
    const y = (row+(above.y+above.h)*h)/2;
    switch (genre) {
      case 'music-band':
        return g(mid,y,repeat(55,j=>line(`M${j*10-270} ${-4-12*Math.sin(j*.41)**2}V${4+12*Math.sin(j*.41)**2}`,j%5?ink:accent,5)));
      case 'cute':
        return g(mid,y,repeat(17,j=>g(j*31-248,0,path('M0 11C-28 -6 -7 -18 0 -7C7 -18 28 -6 0 11',j%2?accent:ink),0,.78)));
      case 'animals':
        return repeat(7,j=>g(mid+(j-3)*69,y,circle(0,5,10,ink)+circle(-11,-5,4,ink)+circle(0,-10,5,ink)+circle(11,-5,4,ink),j%2?15:-15));
      case 'movie':
      case 'retro':
        return slots.filter(s=>Math.round(s.y*h)===rows[i]).map((s,j)=>
          type((s.x+s.w/2)*w,y+9,(genre==='movie'?'SCENE ':'FRAME ')+String(i*2+j+1).padStart(2,'0'),24,'bold','Courier New')).join('');
      case 'vintage':
        return g(mid,y,repeat(3,j=>line(`M-235 ${j*10-10}q58 -12 117 0t117 0t117 0t117 0`,ink,2)));
      case 'art':
      case 'anime':
        return repeat(15,j=>g(mid+(j-7)*36,y,path('M-15 0Q0 -15 15 0Q0 15 -15 0',j%2?ink:accent),j%2?25:-25));
      case 'playful':
        return repeat(11,j=>g(mid+(j-5)*44,y,path('M-12 -12h24v24h-24z',j%2?ink:accent),45));
      case 'minimal':
        return line(`M${mid-55} ${y}h110`,accent,3);
      default:
        return repeat(13,j=>g(mid+(j-6)*42,y,spark,0,j%2 ? .19 : .45));
    }
  }).join('');

  const holes = slots.map(s => {
    const x = Math.round(s.x*w), y = Math.round(s.y*h);
    const dx = Math.round(s.w*w), dy = Math.round(s.h*h);
    const r = Math.round(Math.min(dx,dy) * ({
      cute:.15, animals:.2, anime:.11, disney:.22, art:.24, fun:.18, vintage:.09, movie:.07,
      'music-band':.075, playful:.12, retro:.024, minimal:.05,
    }[genre]));
    return `M${x+r} ${y}h${dx-2*r}q${r} 0 ${r} ${r}v${dy-2*r}q0 ${r} ${-r} ${r}h${2*r-dx}q${-r} 0 ${-r} ${-r}v${2*r-dy}q0 ${-r} ${r} ${-r}Z`;
  }).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs><pattern id="check" width="68" height="68" patternUnits="userSpaceOnUse">
      <path fill="${accent}" opacity=".58" d="M0 0h34v68H0z"/><path fill="${accent}" opacity=".58" d="M0 0h68v34H0z"/>
    </pattern></defs>
    <path id="paper" fill="${paper}" fill-rule="evenodd" d="M0 0H${w}V${h}H0Z ${holes}"/>
    <path d="${holes}" fill="none" stroke="${ink}" stroke-width="5" opacity=".72"/>
    <g id="dividers">${dividers}</g>
    <g id="illustration">${trim}</g>
    <g id="lettering">${masthead}${heading}</g>
  </svg>`;
}

export function createEditions(layouts: Record<FrameLayout, LayoutSpec>): FrameTemplate[] {
  return editions.map((edition, index) => {
    const [genre, layout, name, , backgroundColor, textColor, accentColor, description] = edition;
    return {
      id: `edition-${genre}`, name, genre, layout, backgroundColor, textColor, accentColor,
      description: `Seri Studio. ${description}`, pattern: 'solid', footerLabel: '',
      isFeatured: index < 3,
      overlayUrl: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(artwork(edition, layouts[layout])),
    };
  });
}
