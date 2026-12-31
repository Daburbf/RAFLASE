import type { FrameTemplate } from '../types/booth';

const strips: Pick<FrameTemplate,'id'|'name'|'backgroundColor'|'accentColor'|'memes'>[] = [
  { id:'meme-duo', name:'Copy My Pose', backgroundColor:'#ffe5ee', accentColor:'#d63367', memes:['/memes/055.jpeg', '/memes/027.png', '/memes/030.jpeg', '/memes/049.webp'] },
  { id:'meme-selfie', name:'Selfie Meng', backgroundColor:'#ffe7ba', accentColor:'#b94412', memes:['/memes/140.jpeg', '/memes/143.jpeg', '/memes/145.jpeg', '/memes/148.jpeg'] },
  { id:'meme-kai', name:'Kai & Speed', backgroundColor:'#d8f6e8', accentColor:'#14634e', memes:['/memes/189.jpeg', '/memes/194.jpeg', '/memes/192.jpeg', '/memes/196.png'] },
  { id:'meme-spongebob', name:'Bikini Bottom', backgroundColor:'#ffef9f', accentColor:'#135fa4', memes:['/memes/129.png', '/memes/130.png', '/memes/133.jpeg', '/memes/138.webp'] },
  { id:'meme-slap', name:'Plak!', backgroundColor:'#ffdcc6', accentColor:'#b42a15', memes:['/memes/223.jpeg', '/memes/224.webp', '/memes/228.jpeg', '/memes/231.jpeg'] },
  { id:'meme-tom', name:'Tom & Jerry', backgroundColor:'#d3e5ff', accentColor:'#2f438f', memes:['/memes/205.jpeg', '/memes/202.jpeg', '/memes/208.jpeg', '/memes/206.jpeg'] },
  { id:'meme-dog', name:'Senyum Lebar', backgroundColor:'#fff0c9', accentColor:'#8d4018', memes:['/memes/114.jpeg', '/memes/117.jpeg', '/memes/110.jpeg', '/memes/113.png'] },
  { id:'meme-paws', name:'Golden & Black Cat', backgroundColor:'#f5deb4', accentColor:'#49342a', memes:['/memes/049.webp', '/memes/045.jpeg', '/memes/051.png', '/memes/050.jpeg'] },
  { id:'meme-monkey', name:'Selfie Monyet', backgroundColor:'#d6ebbd', accentColor:'#305e27', memes:['/memes/087.jpeg', '/memes/091.jpeg', '/memes/094.jpeg', '/memes/089.jpeg'] },
  { id:'meme-kiss', name:'Cium Dulu', backgroundColor:'#ffdfea', accentColor:'#a8204e', memes:['/memes/006.jpeg', '/memes/100.jpeg', '/memes/101.jpeg', '/memes/107.jpeg'] },
  { id:'meme-wolves', name:'Awooo!', backgroundColor:'#cddbea', accentColor:'#253e58', memes:['/memes/032.webp', '/memes/031.jpeg', '/memes/033.jpeg', '/memes/037.jpeg'] },
  { id:'meme-banana', name:'Minions', backgroundColor:'#fff4ab', accentColor:'#235d98', memes:['/memes/234.png', '/memes/235.jpeg', '/memes/237.png', '/memes/245.jpeg'] },
  { id:'meme-laugh', name:'Tahan Ketawa', backgroundColor:'#d7d3ff', accentColor:'#4629ab', memes:['/memes/155.jpeg', '/memes/060.jpeg', '/memes/197.jpeg', '/memes/113.png'] },
  { id:'meme-yin', name:'Yin & Yang', backgroundColor:'#eee7db', accentColor:'#383537', memes:['/memes/161.jpeg', '/memes/164.jpeg', '/memes/165.jpeg', '/memes/167.jpeg'] },
  { id:'meme-snow', name:'Jalan Bareng', backgroundColor:'#dff3ff', accentColor:'#1e5383', memes:['/memes/147.jpeg', '/memes/139.jpeg', '/memes/150.jpeg', '/memes/141.jpeg'] },
  { id:'meme-point', name:'Siapa Tuh?', backgroundColor:'#ffdbce', accentColor:'#9e202f', memes:['/memes/151.jpeg', '/memes/177.jpeg', '/memes/156.jpeg', '/memes/176.png'] },
  { id:'meme-fight', name:'Senggol Dikit', backgroundColor:'#ffd4da', accentColor:'#902341', memes:['/memes/012.jpeg', '/memes/021.jpeg', '/memes/011.jpeg', '/memes/013.jpeg'] },
  { id:'meme-hug', name:'Peluk Sini', backgroundColor:'#e7dbff', accentColor:'#6f339f', memes:['/memes/005.jpeg', '/memes/098.jpeg', '/memes/044.png', '/memes/166.jpeg'] },
  { id:'meme-tiny', name:'Tiny Besties', backgroundColor:'#fce7d9', accentColor:'#c24b39', memes:['/memes/078.jpeg', '/memes/124.jpeg', '/memes/142.jpeg', '/memes/027.png'] },
  { id:'meme-drama', name:'Musuh Jadi Bestie', backgroundColor:'#fce0f2', accentColor:'#822579', memes:['/memes/030.jpeg', '/memes/228.jpeg', '/memes/027.png', '/memes/110.jpeg'] },
];

export const MEME_FRAMES: FrameTemplate[] = strips.map(strip => ({
  ...strip, genre:'meme', layout:'meme-4', pattern:'solid',
  textColor:strip.accentColor, footerLabel:strip.name,
  description:'Tirukan empat pose bersama teman. Foto kalian di kiri, meme di kanan.',
}));
