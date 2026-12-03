import { Address, BASE_FEE, Contract, Networks, StrKey, TransactionBuilder, nativeToScVal, scValToNative, rpc, xdr } from '@stellar/stellar-sdk';
import deployment from './deployment.json';
import { sign } from './wallet.js';

export const configured = StrKey.isValidContract(deployment.contractId || '');
export const contractId = deployment.contractId;
const server = new rpc.Server(deployment.rpcUrl);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function transaction(address, method, args = []) {
  if (!configured) throw new Error('El contrato aún no está configurado. Revisá la guía de despliegue.');
  let account;
  try { account = await server.getAccount(address); }
  catch { throw new Error('No se pudo consultar tu cuenta. Verificá la conexión y que tenga XLM de prueba.'); }
  return new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
    .addOperation(new Contract(contractId).call(method, new Address(address).toScVal(), ...args))
    .setTimeout(60).build();
}
export async function profile(address) {
  const simulation = await server.simulateTransaction(await transaction(address, 'profile'));
  if (!rpc.Api.isSimulationSuccess(simulation) || !simulation.result) throw new Error('No se pudo leer el perfil.');
  return scValToNative(simulation.result.retval);
}
export async function checkTransaction(hash) {
  const tx = await server.getTransaction(hash);
  return tx.status;
}
export const u32 = value => nativeToScVal(value, { type: 'u32' });
export const sequence = values => xdr.ScVal.scvVec(values.map(u32));
export async function mutate(address, method, args, progress) {
  const tx = await transaction(address, method, args);
  progress('Preparando la partida…');
  const prepared = await server.prepareTransaction(tx);
  progress('Confirmá la firma en tu wallet…');
  const signed = TransactionBuilder.fromXDR(await sign(prepared.toXDR(), address), Networks.TESTNET);
  const hash = signed.hash().toString('hex');
  // Once submitted, never blindly repeat a move with uncertain status.
  const deadline = Number(prepared.timeBounds?.maxTime);
  progress('Enviando a Stellar…', hash, deadline);
  const sent = await server.sendTransaction(signed);
  if (sent.status === 'ERROR') { const error=new Error('Stellar rechazó la transacción.'); error.definitive=true; throw error; }
  progress('Esperando confirmación de Stellar…', hash, deadline);
  for (let i = 0; i < 45; i++) {
    const confirmed = await server.getTransaction(hash);
    if (confirmed.status === 'SUCCESS') {
      if (!confirmed.returnValue) throw new Error('Confirmada, pero falta el resultado. Actualizá el perfil.');
      return { result: scValToNative(confirmed.returnValue), hash };
    }
    if (confirmed.status === 'FAILED') { const error=new Error('La transacción falló en la red.'); error.definitive=true; throw error; }
    await pause(2000);
  }
  throw new Error('Confirmación pendiente. Revisá el explorador y actualizá el perfil antes de volver a jugar.');
}
