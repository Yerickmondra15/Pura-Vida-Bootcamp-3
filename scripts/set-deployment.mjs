import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const address = process.argv[2];
if (!/^C[A-Z2-7]{55}$/.test(address ?? '')) throw new Error('Provide a Testnet contract address (C...)');
const config = new URL('../frontend/src/deployment.json', import.meta.url);
const data = JSON.parse(readFileSync(config, 'utf8'));
data.contractId = address;
writeFileSync(config, JSON.stringify(data, null, 2) + '\n');
const readme = new URL('../README.md', import.meta.url);
let text = readFileSync(readme, 'utf8').replace(/^\*\*Contrato Testnet:\*\*.*$/m, `**Contrato Testnet:** \`${address}\``);
const page = process.argv[3];
if (page) {
  const url = new URL(page);
  if (url.protocol !== 'https:') throw new Error('Frontend must use HTTPS');
  text = text.replace(/^\*\*Frontend publicado:\*\*.*$/m, `**Frontend publicado:** ${url.href}`);
}
writeFileSync(readme, text);
console.log(`Configured ${address} in ${fileURLToPath(config)} and README.`);
