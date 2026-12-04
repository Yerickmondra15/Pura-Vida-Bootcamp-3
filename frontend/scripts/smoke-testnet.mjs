import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Address, BASE_FEE, Contract, Keypair, Networks, StrKey, TransactionBuilder, nativeToScVal, scValToNative, rpc, xdr } from '@stellar/stellar-sdk';
import { normalize } from '../src/presentation.js';
const deployment = JSON.parse(readFileSync(new URL('../src/deployment.json', import.meta.url)));
assert(StrKey.isValidContract(deployment.contractId), 'Missing deployed contract');
assert.equal(deployment.rpcUrl, 'https://soroban-testnet.stellar.org');
const server = new rpc.Server(deployment.rpcUrl);
const delay = ms => new Promise(r => setTimeout(r, ms));
const u32 = n => nativeToScVal(Number(n), {type:'u32'});
const sequence = a => xdr.ScVal.scvVec(a.map(u32));
async function funded() {
  const key = Keypair.random();
  const response = await fetch(`https://friendbot.stellar.org/?addr=${key.publicKey()}`, {signal:AbortSignal.timeout(60000)});
  if (!response.ok) throw Error(`Friendbot failed: ${response.status}`);
  for (let i=0;i<15;i++) { try { await server.getAccount(key.publicKey()); return key; } catch { await delay(2000); } }
  throw Error('Funded account not available');
}
async function call(key, method, args=[], write=true) {
  const owner = key.publicKey();
  const account = await server.getAccount(owner);
  const tx = new TransactionBuilder(account,{fee:BASE_FEE,networkPassphrase:Networks.TESTNET})
    .addOperation(new Contract(deployment.contractId).call(method,new Address(owner).toScVal(),...args)).setTimeout(90).build();
  if (!write) {
    const sim = await server.simulateTransaction(tx);
    assert(rpc.Api.isSimulationSuccess(sim) && sim.result, 'Profile simulation failed');
    return normalize(scValToNative(sim.result.retval));
  }
  const prepared = await server.prepareTransaction(tx);
  prepared.sign(key);
  const hash = prepared.hash().toString('hex');
  const sent = await server.sendTransaction(prepared);
  if (sent.status === 'ERROR') throw Error(`${method} rejected: ${hash}`);
  for(let i=0;i<60;i++) {
    const result = await server.getTransaction(hash);
    if(result.status==='FAILED') throw Error(`${method} failed: ${hash}`);
    if(result.status==='SUCCESS') {
      console.log(`${method}: https://stellar.expert/explorer/testnet/tx/${hash}`);
      assert(result.returnValue, 'Missing return value');
      const value = scValToNative(result.returnValue);
      return method === 'solve' ? {...value, profile:normalize(value.profile)} : normalize(value);
    }
    await delay(2000);
  }
  throw Error(`${method} not confirmed: ${hash}`);
}
const a = await funded();
const b = await funded();
assert(!(await call(a,'profile',[],false)).pet);
await call(a,'adopt');
assert(!(await call(b,'profile',[],false)).pet, 'Profiles not isolated');
await call(b,'adopt');
let q = (await call(a,'start')).challenge;
const wrong = [...q.symbols].reverse().map(Number); wrong[0]=(wrong[0]+1)%4;
let result = await call(a,'solve',[u32(q.id),sequence(wrong)]);
assert.equal(result.correct,false); assert.equal(result.profile.memories.length,0);
q = (await call(a,'start')).challenge;
result = await call(a,'solve',[u32(q.id),sequence([...q.symbols].reverse())]);
assert.equal(result.correct,true); assert.equal(result.profile.memories.length,1);
assert.equal(Number(result.profile.memories[0].kind),Number(q.kind));
const kept = await call(a,'preserve',[u32(q.kind)]);
assert(Number(kept.pet.archived)&(1<<Number(q.kind))); assert.equal(kept.memories.length,0);
assert.equal(Number((await call(b,'profile',[],false)).pet.solved),0);
console.log('Testnet smoke test passed: isolation, adoption, wrong answer, correct answer, preservation.');
