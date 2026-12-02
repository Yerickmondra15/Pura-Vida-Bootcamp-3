import { requestAccess, getNetworkDetails, signTransaction, getAddress } from '@stellar/freighter-api';
import { Networks, StrKey } from '@stellar/stellar-sdk';

export async function connectWallet() {
  const access = await requestAccess();
  if (access.error || !StrKey.isValidEd25519PublicKey(access.address ?? '')) {
    throw new Error('No se pudo conectar. Instalá Freighter/Varial, desbloqueala y autorizá el sitio.');
  }
  await assertWallet(access.address);
  return access.address;
}
export async function assertWallet(address) {
  const network = await getNetworkDetails();
  if (network.error || network.networkPassphrase !== Networks.TESTNET) {
    throw new Error('Cambiá la red de tu wallet a Testnet y volvé a intentar.');
  }
  const current = await getAddress();
  if (current.error || current.address !== address) throw new Error('La cuenta cambió. Conectá la wallet nuevamente.');
}
export async function sign(xdr, address) {
  await assertWallet(address);
  const result = await signTransaction(xdr, { networkPassphrase: Networks.TESTNET, address });
  if (result.error || !result.signedTxXdr) throw new Error('La firma se canceló o no pudo completarse.');
  return result.signedTxXdr;
}
