import { kept } from './presentation.js';

export const journey = mask => {
  const count = kept(mask).length;
  return [
    { name:'Eco', line:'No recuerdo de dónde vengo… ¿me ayudás?', goal:'Conservá tu primer recuerdo.', next:'Chispa' },
    { name:'Chispa', line:'Creo que empiezo a recordar algo.', goal:'Conservá un segundo recuerdo.', next:'Compañero' },
    { name:'Compañero', line:'Ya casi sé quién soy.', goal:'Encontrá el último recuerdo de su historia.', next:'Guardián' },
    { name:'Guardián', line:'Gracias por no olvidarme.', goal:'Su historia está completa. Podés seguir buscando recuerdos fugaces.', next:null }
  ][Math.min(3,count)];
};

const landscape = `<svg class="landscape" viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#192d3c"/><stop offset="1" stop-color="#695b78"/></linearGradient><linearGradient id="hill" x2="0" y2="1"><stop stop-color="#354a55"/><stop offset="1" stop-color="#20333a"/></linearGradient><radialGradient id="moonGlow"><stop stop-color="#fff0bd" stop-opacity=".45"/><stop offset="1" stop-color="#fff0bd" stop-opacity="0"/></radialGradient></defs>
<rect width="640" height="440" fill="url(#sky)"/><circle cx="477" cy="92" r="100" fill="url(#moonGlow)"/><circle cx="477" cy="92" r="33" fill="#f9e6bd"/>
<g fill="#e7e4cb" opacity=".8"><circle cx="74" cy="56" r="2"/><circle cx="144" cy="107" r="1.5"/><circle cx="230" cy="39" r="2"/><circle cx="302" cy="92" r="1"/><circle cx="558" cy="48" r="2"/><path d="M381 56v12m-6-6h12" stroke="#e7e4cb"/></g>
<path d="M0 247L89 141 165 218 248 127 336 238 443 155 532 234 640 170V440H0Z" fill="#455461" opacity=".7"/>
<path d="M0 276Q112 201 220 271T433 262T640 251V440H0Z" fill="url(#hill)"/>
<path d="M0 330Q144 262 320 317T640 310V440H0Z" fill="#263b3e"/>
<path d="M0 375Q180 319 335 366T640 347V440H0Z" fill="#192e33"/>
<g fill="#12282d"><path d="M0 335L25 257 10 263 37 206 65 263 50 257 78 335Z"/><path d="M540 343L573 250 558 255 586 187 615 255 600 250 633 343Z"/><path d="M585 375L617 302 606 307 636 245 665 307 653 302 690 375Z"/></g>
<ellipse cx="320" cy="368" rx="150" ry="31" fill="#11282a" opacity=".65"/>
<g stroke="#9ab6a0" stroke-linecap="round" opacity=".6"><path d="M105 381l-7-20m7 20 8-14M517 385l-4-21m4 21 8-13M174 396l-3-17m3 17 8-10"/><path d="M459 397l-6-18m6 18 7-13"/></g>
</svg>`;

const creature = `<svg viewBox="0 0 240 240" class="creature" aria-hidden="true">
<defs><linearGradient id="bodyShade" x1="0" x2=".6" y1="0" y2="1"><stop stop-color="#fff8e9"/><stop offset=".3" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".78"/></linearGradient></defs>
<g class="guardian-halo" fill="none" stroke="#f9e6b4" stroke-width="2"><ellipse cx="120" cy="33" rx="29" ry="9"/><path d="M120 8v8m-42 16h8m68 0h8"/></g>
<g class="wings" fill="#e9e3ba" opacity=".9"><path d="M60 125Q9 87 19 135Q24 163 56 160Z"/><path d="M180 125Q231 87 221 135Q216 163 184 160Z"/></g>
<g class="pet-body"><path d="M52 145C32 117 42 74 74 64Q68 37 91 43Q109 49 112 64Q143 56 161 74Q186 79 192 116Q199 144 180 162Q191 179 172 187Q157 194 142 184Q120 200 98 184Q76 196 62 184Q45 177 52 145Z" fill="url(#bodyShade)" stroke="#fff7e9" stroke-opacity=".38" stroke-width="2"/>
<path class="crest" d="M114 69Q102 47 115 29Q139 39 133 62Q148 42 164 51Q157 71 139 77Z" fill="#ffdf9d"/>
<g class="eyes" fill="#25323b"><ellipse cx="91" cy="126" rx="6" ry="10"/><ellipse cx="149" cy="126" rx="6" ry="10"/></g>
<g fill="#f2a9a3" opacity=".7"><ellipse cx="76" cy="142" rx="10" ry="5"/><ellipse cx="164" cy="142" rx="10" ry="5"/></g><path class="mouth" d="M113 140Q120 147 127 140" fill="none" stroke="#25323b" stroke-width="3" stroke-linecap="round"/>
<path d="M66 101Q71 87 83 83" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round" fill="none"/></g></svg>`;

const motes = Array.from({length:18},(_,i)=>'<i style="--x:'+((i*37+13)%96)+'%;--y:'+((i*23+17)%92)+'%;--delay:-'+(i%9)+'s;--size:'+(2+i%4)+'px"></i>').join('');

export const interfaceHTML = `<header><a class="brand" href="./"><span class="brand-mark">✳</span> don't forget me<span class="brand-dot">.</span></a><div class="header-tools"><span class="network"><i></i> Testnet</span><button id="help" class="icon-button" aria-label="Cómo jugar">?</button><button id="connect">Conectar wallet</button></div></header>
<main><div class="intro"><div><p class="eyebrow">UN PEQUEÑO JUEGO DE MEMORIA</p><h1>Que no se apague su luz<span>.</span></h1></div><p>Ayudá a una criatura a recuperar su historia. Tres recuerdos pueden cambiarlo todo.</p></div>
<div class="layout"><section class="room" aria-label="Refugio de tu criatura">${landscape}<div class="motes" aria-hidden="true">${motes}</div><div class="room-top"><span>EL REFUGIO</span><span id="stage" class="stage-chip">Eco</span></div><div class="speech" id="speech">Hola…</div><button id="pet" class="pet" aria-label="Acariciar criatura" title="Acariciar criatura">${creature}</button><div id="auras" class="auras"></div><div id="burst" aria-hidden="true"></div><div class="room-label"><span id="petline">Todavía no recuerda nada.</span><small>Tocá a tu criatura para saludarla.</small></div></section>
<section class="panel"><div class="quest-header"><span class="eyebrow">TU MISIÓN</span><span id="count" class="count">0 / 3</span></div><h2 id="title">Encontraste un pequeño eco.</h2><p id="description">Conectá tu wallet para comenzar.</p><div id="journey" class="journey" aria-label="Progreso de evolución"></div><p id="goal" class="goal"></p><div id="stats" class="stats"></div><div id="actions"></div><div id="challenge"></div><div id="status" role="status" aria-live="polite"></div><div class="tech"><div id="tx"></div><button id="refresh" class="quiet" hidden>Actualizar progreso</button></div></section></div>
<section class="collection"><div class="collection-head"><div><p class="eyebrow">ÁLBUM DE RECUERDOS</p><h2>Fragmentos de su historia</h2></div><p>Guardá hasta tres antes de que se desvanezcan.</p></div><div id="memories" class="memory-grid"></div></section>
<footer><span>Don't Forget Me · Yerick M.</span><span>Hecho para Pura Vida Arcade · <a id="contract-link" target="_blank" rel="noopener noreferrer">Contrato en Stellar</a></span></footer></main>
<dialog id="instructions"><button id="close-help" class="icon-button close" aria-label="Cerrar">×</button><p class="eyebrow">CÓMO JUGAR</p><h2>Una historia en tres recuerdos.</h2><ol><li><strong>Adoptá</strong> a tu criatura con una wallet de Testnet.</li><li><strong>Descifrá</strong> los símbolos siguiendo la pista. Conforme Eco evoluciona, aparecen nuevos acertijos y tenés menos tiempo para mirar la clave.</li><li><strong>Conservá</strong> tres fragmentos antes de que caduquen. Así se convierte en Guardián.</li></ol><p>Stellar valida cada partida y guarda tu progreso. Los recuerdos fugaces duran 15 minutos; los conservados permanecen en tu perfil. Firmar usa XLM de prueba, no dinero real.</p><button id="help-done">Entendido</button></dialog>`;

export function updateJourney(root, mask) {
  const count = kept(mask).length;
  root.replaceChildren();
  ['Eco','Chispa','Compañero','Guardián'].forEach((name,index)=>{
    const node=document.createElement('div');
    node.className='milestone'+(index<=count?' unlocked':'')+(index===count?' current':'');
    node.innerHTML='<span aria-hidden="true">'+(index<count?'✓':['·','✦','✧','✳'][index])+'</span><small>'+name+'</small>';
    if(index===count)node.setAttribute('aria-current','step');
    root.append(node);
  });
}

export function celebrate(root, type) {
  root.replaceChildren();
  if(type==='lose')return;
  for(let i=0;i<14;i++){
    const s=document.createElement('i');
    const a=i*Math.PI*2/14;
    s.style.setProperty('--dx',Math.round(Math.cos(a)*(70+i%3*20))+'px');
    s.style.setProperty('--dy',Math.round(Math.sin(a)*(60+i%4*15))+'px');
    s.style.setProperty('--delay',(i%3)*40+'ms');
    s.textContent=i%2?'✦':'·';root.append(s);
  }
}
