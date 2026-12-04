export const memories = [
  {name:'El primer amanecer', detail:'Una luz que le enseñó a mirar el mundo.', icon:'☀', trait:'luz', color:'#ffce83'},
  {name:'La noche tranquila', detail:'El cielo le regaló un lugar donde soñar.', icon:'☾', trait:'luna', color:'#b5a9fc'},
  {name:'El bosque', detail:'Un pequeño refugio entre las hojas.', icon:'❧', trait:'hojas', color:'#a2d8b1'},
  {name:'La lluvia', detail:'El sonido de gotas sobre una ventana.', icon:'◇', trait:'lluvia', color:'#82d5ee'},
  {name:'Una amistad', detail:'Alguien decidió quedarse a su lado.', icon:'♡', trait:'corazón', color:'#f2a8bb'},
  {name:'La primera aventura', detail:'El valor de dar un paso hacia lo desconocido.', icon:'✦', trait:'estrellas', color:'#f3df9c'}
];
export const glyphs=['✦','☾','◇','♡'];
export const has = (mask,kind) => Boolean(Number(mask)&(1<<kind));
export const kept = mask => memories.filter((_,i)=>has(mask,i));
export const stage = mask => ['Eco','Chispa','Compañero','Guardián'][kept(mask).length] ?? 'Guardián';
export function remaining(deadline, now) { return Math.max(0, Number(deadline)-Number(now)); }
export function formatTime(seconds) {const n=Math.max(0,Math.ceil(seconds));return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}
const optional = value => Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
export function normalize(raw) {return {pet:optional(raw.pet), memories:raw.memories??[], challenge:optional(raw.challenge), now:Number(raw.now)};}
