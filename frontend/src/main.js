import './style.css';
import { puzzleFor } from './cryptic.js';
import { connectWallet } from './wallet.js';
import { configured, contractId, profile, mutate, u32, sequence, checkTransaction } from './stellar.js';
import { canRetry } from './transaction-state.js';
import { memories, glyphs, has, kept, remaining, formatTime, normalize } from './presentation.js';
import { interfaceHTML, journey, updateJourney, celebrate } from './experience.js';

document.querySelector('#app').innerHTML = interfaceHTML;
const $ = id => document.getElementById(id);
let address = null, data = null, loadedAt = 0, busy = false, pending = null;
let answer = [], shownId = null, revealUntil = 0, reactionTimer, puzzle = null;
const now = () => data ? data.now + Math.floor((performance.now() - loadedAt) / 1000) : 0;

function setData(raw) {
  data = normalize(raw);
  loadedAt = performance.now();
}
function status(message, kind = '') {
  $('status').textContent = message;
  $('status').dataset.kind = kind;
}
function button(label, fn, cls = '') {
  const b = document.createElement('button');
  b.textContent = label;
  b.className = cls;
  b.disabled = busy || !!pending;
  b.addEventListener('click', fn);
  return b;
}
function hashLink(hash) {
  $('tx').replaceChildren();
  if (!hash) return;
  const a = document.createElement('a');
  a.href = 'https://stellar.expert/explorer/testnet/tx/' + hash;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = 'Ver transacción ↗';
  $('tx').append(a);
}
function react(kind, message) {
  clearTimeout(reactionTimer);
  const pet = $('pet');
  pet.dataset.reaction = '';
  // Restart a short reaction, without changing blockchain state.
  void pet.offsetWidth;
  pet.dataset.reaction = kind;
  $('speech').textContent = message;
  celebrate($('burst'), kind);
  reactionTimer = setTimeout(() => {
    pet.dataset.reaction = '';
    $('burst').replaceChildren();
    $('speech').textContent = journey(Number(data?.pet?.archived ?? 0)).line;
  }, 3200);
}

async function reload() {
  if (!address || busy) return;
  busy = true; render();
  try {
    if (pending) {
      const state = await checkTransaction(pending.hash);
      const current = await profile(address);
      if (!canRetry(state, pending.deadline, Number(current.now))) {
        status('La transacción sigue pendiente. Revisá su estado antes de repetir.', 'pending');
        return;
      }
      pending = null;
      setData(current);
    } else setData(await profile(address));
    status('Progreso actualizado.', 'success');
  } catch (e) { status(e.message, 'error'); }
  finally { busy = false; render(); }
}
async function connect() {
  if (busy || pending) return;
  busy = true; render();
  try {
    const next = await connectWallet();
    if (next !== address) { data = null; shownId = null; answer = []; hashLink(null); }
    address = next;
    if (configured) setData(await profile(address));
    status(configured ? '' : 'Falta configurar el contrato.');
  } catch (e) { address = null; data = null; status(e.message, 'error'); }
  finally { busy = false; render(); }
}
async function act(method, args = []) {
  if (!address || !configured || busy || pending) return;
  const oldCount = kept(Number(data?.pet?.archived ?? 0)).length;
  busy = true; render();
  try {
    const out = await mutate(address, method, args, (msg, hash, deadline) => {
      status(msg, 'pending');
      if (hash) { pending = {hash, deadline}; hashLink(hash); }
    });
    pending = null;
    setData(method === 'solve' ? out.result.profile : out.result);
    if (method === 'start') {
      answer = []; shownId = null;
      status('');
    } else if (method === 'solve') {
      if (out.result.correct) {
        status('¡Encontraste un fragmento! Tenés 15 minutos para conservarlo.', 'success');
        react('win', '¡Ahora recuerdo algo!');
      } else {
        status('La clave no coincidió. Podés volver a intentarlo.', 'error');
        react('lose', 'No pasa nada. Sigamos buscando.');
      }
    } else if (method === 'preserve') {
      const count = kept(Number(data.pet.archived)).length;
      status(count === 3 ? '¡Historia completa! Alcanzaste la evolución Guardián.' : 'Recuerdo conservado. Tu criatura evolucionó.', 'success');
      if (count > oldCount) react('evolve', journey(Number(data.pet.archived)).line);
    } else {
      status('');
      react('win', '¡Hola! Qué bueno que llegaste.');
    }
  } catch (e) {
    if (e.definitive) pending = null;
    status(e.message + (pending ? ' Actualizá el progreso antes de repetir.' : ''), 'error');
  } finally { busy = false; render(); }
}

function renderChallenge(c, active) {
  const zone = $('challenge');
  zone.replaceChildren();
  delete zone.dataset.revealing;
  if (!active) return;
  if (shownId !== Number(c.id)) {
    shownId = Number(c.id);
    answer = [];
    puzzle = puzzleFor(c.symbols, kept(Number(data?.pet?.archived ?? 0)).length, c.id);
    revealUntil = performance.now() + puzzle.revealMs;
  }
  const showing = performance.now() < revealUntil;
  zone.dataset.revealing = String(showing);
  const head = document.createElement('div');
  head.className = 'challenge-head';
  const hint = document.createElement('strong');
  hint.textContent = puzzle.title + (showing ? ' · memorizá' : ' · resolvé');
  const time = document.createElement('small');
  time.dataset.deadline = String(c.expires_at);
  time.textContent = formatTime(remaining(c.expires_at, now()));
  head.append(hint, time);
  zone.append(head);
  const clue = document.createElement('p');
  clue.className = 'goal';
  clue.textContent = puzzle.hint;
  zone.append(clue);
  if (puzzle.mode === 'cipher') {
    const key = document.createElement('p');
    key.className = 'stats';
    key.textContent = 'Clave (visto → real): ' + glyphs.map((g,i)=>g+' → '+glyphs[(i+3)%4]).join('   ·   ');
    zone.append(key);
  }
  const display = document.createElement('div');
  display.className = 'sequence' + (showing ? ' reveal' : '');
  for (let i = 0; i < puzzle.visible.length; i++) {
    const slot = document.createElement('span');
    slot.style.setProperty('--i', String(i));
    slot.textContent = showing ? glyphs[puzzle.visible[i]] : (answer[i] === undefined ? '·' : glyphs[answer[i]]);
    slot.className = !showing && answer[i] === undefined ? 'empty' : '';
    display.append(slot);
  }
  zone.append(display);
  if (showing) {
    const reveal = document.createElement('div');
    reveal.className = 'reveal-track';
    const fill = document.createElement('i');
    fill.style.animationDuration = Math.max(0, revealUntil-performance.now()) + 'ms';
    reveal.append(fill); zone.append(reveal);
    zone.append(button('Ya la memoricé', () => { revealUntil = 0; render(); }, 'quiet'));
    return;
  }
  const row = document.createElement('div');
  row.className = 'glyphs';
  glyphs.forEach((g,i) => {
    const b = button(g, () => { if (answer.length < puzzle.visible.length) { answer.push(i); render(); } });
    b.setAttribute('aria-label', ['Estrella','Luna','Diamante','Corazón'][i]);
    b.disabled ||= answer.length >= puzzle.visible.length;
    row.append(b);
  });
  zone.append(row);
  const controls = document.createElement('div');
  controls.className = 'challenge-controls';
  const undo = button('Borrar', () => { answer.pop(); render(); }, 'quiet');
  undo.disabled ||= !answer.length;
  const submit = button('Confirmar recuerdo', () => act('solve',[u32(Number(c.id)), sequence(answer)]));
  submit.disabled ||= answer.length !== puzzle.visible.length;
  controls.append(undo, submit);
  zone.append(controls);
}

function renderMemories(mask, saved) {
  const list = $('memories');
  list.replaceChildren();
  memories.forEach((m,i) => {
    const permanent = has(mask,i);
    const temp = data?.memories.find(x => Number(x.kind) === i && remaining(x.expires_at,now()) > 0);
    const card = document.createElement('article');
    card.className = 'memory ' + (permanent ? 'saved' : temp ? 'found' : 'lost');
    card.style.setProperty('--memory-color',m.color);
    const mark = document.createElement('div');
    mark.className = 'mark';
    mark.textContent = m.icon;
    const name = document.createElement('h3');
    name.textContent = m.name;
    const detail = document.createElement('p');
    detail.textContent = permanent || temp ? m.detail : 'Aún por descubrir.';
    const badge = document.createElement('small');
    badge.className = 'memory-state';
    badge.textContent = permanent ? 'Conservado' : temp ? 'Caduca en ' + formatTime(remaining(temp.expires_at,now())) : 'Olvidado';
    if (temp && !permanent) badge.dataset.deadline = String(temp.expires_at);
    card.append(mark,name,detail,badge);
    if (temp && !permanent && saved.length < 3) card.append(button('Conservar', () => act('preserve',[u32(i)])));
    if (temp && saved.length === 3 && !permanent) {
      const note = document.createElement('small'); note.textContent='Tu álbum permanente está lleno.'; card.append(note);
    }
    list.append(card);
  });
}

function render() {
  const p = data?.pet, mask = Number(p?.archived ?? 0), saved = kept(mask);
  const c = data?.challenge, active = c && remaining(c.expires_at,now()) > 0;
  const step = journey(mask);
  const available = data?.memories.some(m => !has(mask,Number(m.kind)) && remaining(m.expires_at,now()) > 0);
  $('connect').textContent = address ? address.slice(0,5)+'…'+address.slice(-4) : 'Conectar wallet';
  $('connect').disabled = busy || !!pending;
  $('refresh').hidden = !address || !configured;
  $('refresh').disabled = busy;
  $('stage').textContent = step.name;
  $('petline').textContent = p ? (saved.length === 3 ? 'Una historia completa' : saved.length + ' de 3 recuerdos conservados') : 'Un pequeño eco sin historia';
  $('pet').style.color = saved.at(-1)?.color ?? '#b9d8c8';
  $('pet').dataset.stage = String(saved.length);
  $('pet').closest('.room').dataset.stage = String(saved.length);
  $('auras').textContent = saved.map(m=>m.icon).join('  ');
  if (!$('pet').dataset.reaction) $('speech').textContent = p ? step.line : '¿Me ayudás a recordar?';
  $('count').textContent = saved.length + ' / 3';
  updateJourney($('journey'),mask);
  $('title').textContent = !p ? 'Dale un hogar a Eco.' : saved.length === 3 ? '¡Lo lograste!' : 'Reconstruí su historia.';
  $('description').textContent = !configured ? 'El contrato aún no está configurado.' : !address ? 'Conectá tu wallet de Testnet.' : !p ? 'Adoptá a Eco para empezar a jugar.' : active ? 'Encontrá la secuencia perdida.' : saved.length === 3 ? 'Tu criatura se convirtió en Guardián.' : 'Cada recuerdo le devuelve una parte de sí.';
  $('goal').textContent = !p ? 'Meta: conservar tres recuerdos.' : active ? '' : available && saved.length < 3 ? 'Tenés un fragmento listo para conservar en el álbum.' : step.goal;
  $('stats').textContent = p ? p.solved+' aciertos · '+p.attempts+' intentos' : '';
  $('actions').replaceChildren();
  if (address && configured && data) {
    if (!p) $('actions').append(button('Adoptar a Eco',()=>act('adopt')));
    else if (!active && !pending) {
      if (available && saved.length < 3) $('actions').append(button('Ver recuerdo recuperado',()=>document.querySelector('.memory.found')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}),'quiet'));
      $('actions').append(button(saved.length === 3 ? 'Buscar otro fragmento' : 'Buscar un recuerdo',()=>act('start')));
    }
  }
  renderChallenge(c,active);
  renderMemories(mask,saved);
}

$('connect').addEventListener('click',connect);
$('refresh').addEventListener('click',reload);
$('pet').addEventListener('click',()=>react('pet',data?.pet ? 'Me alegra verte.' : 'Hola…'));
$('help').addEventListener('click',()=>$('instructions').showModal());
for(const id of ['close-help','help-done']) $(id).addEventListener('click',()=>$('instructions').close());
if(configured) $('contract-link').href='https://stellar.expert/explorer/testnet/contract/'+contractId;
render();
setInterval(()=>{
  if(!data || busy) return;
  if($('challenge').dataset.revealing==='true' && performance.now()>=revealUntil) { render(); return; }
  for(const timer of document.querySelectorAll('[data-deadline]')) {
    const seconds=remaining(timer.dataset.deadline,now());
    if(!seconds) { render(); return; }
    timer.textContent=(timer.closest('.memory')?'Caduca en ':'')+formatTime(seconds);
  }
},250);
