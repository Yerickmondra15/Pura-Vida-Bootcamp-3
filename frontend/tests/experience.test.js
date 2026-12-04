import test from 'node:test';
import assert from 'node:assert/strict';
import { journey, interfaceHTML } from '../src/experience.js';
import { normalize } from '../src/presentation.js';

test('la evolución depende de recuerdos conservados, no de aciertos locales', () => {
  assert.equal(journey(0).name, 'Eco');
  assert.equal(journey(1 << 4).name, 'Chispa');
  assert.equal(journey((1 << 4) | (1 << 2)).name, 'Compañero');
  const guardian = journey((1 << 4) | (1 << 2) | 1);
  assert.equal(guardian.name, 'Guardián');
  assert.equal(guardian.next, null);
});

test('cualquier combinación válida de tres recuerdos completa la historia', () => {
  for(let mask=0;mask<64;mask++) {
    const count = mask.toString(2).split('1').length-1;
    if(count===3) assert.equal(journey(mask).name,'Guardián');
  }
});

test('los perfiles opcionales de Soroban mantienen su estado', () => {
  const pet={archived:5,solved:3,attempts:4};
  const c={id:3,symbols:[0,1,2,3],expires_at:100};
  assert.deepEqual(normalize({pet:[pet],challenge:[c],memories:[],now:50}),{pet,challenge:c,memories:[],now:50});
  assert.equal(normalize({pet:[],challenge:[],now:50}).pet,null);
});

test('la interfaz incluye ayuda, misión y acceso a la transacción', () => {
  for(const id of ['connect','help','instructions','pet','journey','goal','challenge','status','tx','memories','refresh','contract-link']) {
    assert.equal(interfaceHTML.split('id="'+id+'"').length,2, id);
  }
});
