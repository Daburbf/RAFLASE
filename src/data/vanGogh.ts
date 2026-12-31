import type { FrameLayout, FrameTemplate } from '../types/booth';

const works: [string,string,FrameLayout,string][] = [
  ['terrace', 'Café Terrace at Night', 'strip-3', '#123755'],
  ['sunflowers', 'Sunflowers', 'strip-2', '#dfac38'],
  ['crows', 'Wheatfield with Crows', 'grid-2x2', '#244682'],
  ['irises', 'Irises', 'strip-3', '#465884'],
  ['rhone', 'Starry Night Over the Rhône', 'grid-2x2', '#123252'],
  ['three', 'Three Sunflowers', 'strip-3', '#67b7ad'],
  ['bedroom', 'The Bedroom', 'strip-2', '#7e9171'],
  ['vineyard', 'The Red Vineyard', 'grid-2x2', '#a53617'],
  ['night-cafe', 'The Night Café', 'strip-3', '#943129'],
  ['snow', 'Landscape with Snow', 'strip-2', '#898377'],
  ['storm', 'Wheatfield Under Thunderclouds', 'grid-2x2', '#45597f'],
  ['cut', 'Two Cut Sunflowers', 'strip-2', '#ae703b'],
];

export const VAN_GOGH_FRAMES: FrameTemplate[] = works.map(([slug,title,layout,color]) => ({
  id:'vg-'+slug, name:'Van Gogh: '+title, genre:'art', layout,
  description:title+' karya Vincent van Gogh.', paintingUrl:'/gallery/vg-'+slug+'.jpg',
  pattern:'art-museum', headerTitle:'Vincent van Gogh', footerLabel:title,
  backgroundColor:color, accentColor:'#ffe9ab', textColor:'#fff8e5',
}));
