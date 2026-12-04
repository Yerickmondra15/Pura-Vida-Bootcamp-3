// These are presentation ciphers, not alternate contract rules.
// Every solution is still the original reversed sequence checked by Soroban.
export function puzzleFor(symbols, archivedCount, id) {
  const original = Array.from(symbols, Number);
  const level = Math.min(3, Math.max(0, Number(archivedCount) || 0));
  const modes = level === 0 ? ['mirror'] : level === 1 ? ['mirror','cipher'] : ['mirror','cipher','pairs'];
  const mode = modes[(Math.max(1, Number(id) || 1) - 1) % modes.length];
  const revealMs = [6500,5500,4500,3500][level];
  if (mode === 'cipher') {
    return {mode, title:'Alfabeto perdido', hint:'Descifrá cada símbolo con la clave y leé el resultado al revés.', visible:original.map(v=>(v+1)%4), revealMs};
  }
  if (mode === 'pairs') {
    const visible=original.slice();
    for(let i=0;i+1<visible.length;i+=2) [visible[i],visible[i+1]]=[visible[i+1],visible[i]];
    return {mode, title:'Recuerdo en pedazos', hint:'Intercambiá los símbolos de cada pareja y después leé todo al revés.', visible,revealMs};
  }
  return {mode, title:'El espejo', hint:'Leé los símbolos desde el último hasta el primero.', visible:original,revealMs};
}
