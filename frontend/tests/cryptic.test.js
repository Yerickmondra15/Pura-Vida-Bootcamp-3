import test from 'node:test';
import assert from 'node:assert/strict';
import { puzzleFor } from '../src/cryptic.js';

test('los acertijos mantienen la respuesta que valida el contrato', () => {
  for(let n=0;n<256;n++) {
    const original=Array.from({length:4},(_,i)=>(n>>(2*i))&3);
    for(let level=0;level<=3;level++) for(let id=1;id<=6;id++) {
      const p=puzzleFor(original,level,id);
      const decoded=p.visible.slice();
      if(p.mode==='cipher') for(let i=0;i<decoded.length;i++) decoded[i]=(decoded[i]+3)%4;
      if(p.mode==='pairs') for(let i=0;i+1<decoded.length;i+=2) [decoded[i],decoded[i+1]]=[decoded[i+1],decoded[i]];
      assert.deepEqual(decoded.reverse(),original.slice().reverse());
      assert.equal(p.visible.length,4);
    }
  }
});
test('la dificultad aumenta sin alterar el TTL ni el resultado',()=>{
  assert.deepEqual([0,1,2,3].map(n=>puzzleFor([0,1,2,3],n,1).revealMs),[6500,5500,4500,3500]);
  assert.equal(puzzleFor([0,1,2,3],0,2).mode,'mirror');
  assert.equal(puzzleFor([0,1,2,3],1,2).mode,'cipher');
  assert.equal(puzzleFor([0,1,2,3],2,3).mode,'pairs');
});
