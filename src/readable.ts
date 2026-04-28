import { getRandomBytes } from './random.js';

// Compact word lists — lazy-loaded via closure
const ADJECTIVES = [
  'blue','red','gold','dark','fast','slow','cold','warm','bold','calm',
  'deep','flat','free','grey','hard','holy','huge','keen','kind','late',
  'lean','lone','loud','mild','neat','pale','pink','pure','rich','safe',
  'slim','soft','tall','tame','thin','tidy','tiny','true','vast','wide',
  'wise','wild','worn','acid','aged','airy','bare','best','clean','crisp',
];

const NOUNS = [
  'fox','cat','dog','owl','elk','bee','ant','bat','cod','emu',
  'jay','ram','yak','cub','cub','lake','hill','rock','wave','sand',
  'leaf','tree','vine','moss','fog','snow','rain','wind','fire','ash',
  'iron','gold','coal','clay','gem','reef','cave','peak','vale','glen',
  'hawk','wolf','bear','crow','dove','swan','frog','newt','mole','wren',
];

export interface ReadableOptions {
  /** Custom adjectives list */
  adjectives?: string[];
  /** Custom nouns list */
  nouns?: string[];
  /** Max number suffix (default: 99) */
  maxNumber?: number;
  /** Separator (default: '-') */
  separator?: string;
}

export function readableId(options: ReadableOptions = {}): string {
  const adjs = options.adjectives ?? ADJECTIVES;
  const nouns = options.nouns ?? NOUNS;
  const max = options.maxNumber ?? 99;
  const sep = options.separator ?? '-';

  const bytes = getRandomBytes(3);
  const adj = adjs[bytes[0] % adjs.length];
  const noun = nouns[bytes[1] % nouns.length];
  const num = bytes[2] % (max + 1);

  return `${adj}${sep}${noun}${sep}${num}`;
}
