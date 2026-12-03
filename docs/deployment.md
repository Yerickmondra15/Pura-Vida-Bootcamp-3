# Despliegue desde GitHub (opción recomendada)

Crea un repositorio público vacío y sube el historial local de `main`. Habilita GitHub Actions como fuente de Pages y ejecuta **Deploy Testnet and publish**. El flujo manual despliega solamente si no existe una dirección configurada, ejecuta el smoke test con dos cuentas y publica el frontend. Si falla después del despliegue, recupera la dirección del resumen para reintentar sin crear otro contrato. Ver los pasos del README.

El smoke test comprueba adopción, aislamiento de perfiles, respuesta incorrecta, respuesta correcta y conservación en Testnet. Los tests de Rust comprueban vencimientos. La extensión de wallet requiere una verificación humana adicional desde la página publicada. El contrato de prueba no se actualiza automáticamente cuando cambia el WASM: si hay cambios en el contrato, despliega una nueva instancia explícitamente y configura su dirección. Las cuentas de prueba no contienen fondos reales.

---

# Despliegue en Windows

Requisitos: Git, Node 22+, Rust estable, Stellar CLI y wallet Freighter en Testnet con XLM de prueba. Nunca compartas la clave secreta.

1. En GitHub, crea un repositorio **nuevo** vacío (sin README), `dont-forget-me`, público. Desde esta carpeta con `.git`, ejecuta `git remote add origin https://github.com/TU_USUARIO/dont-forget-me.git` y `git push -u origin main`. Los commits de esta base son asistidos por IA; realiza tus propios cambios reales y verifica las reglas de autoría del bootcamp.
2. Instala el target `rustup target add wasm32v1-none`. Configura la CLI: `stellar keys generate dfm-deployer --network testnet --fund`. Si ya existe esa identidad, reutilízala; no la sobrescribas. Comprueba que `stellar network ls` incluya testnet.
3. `powershell -ExecutionPolicy Bypass -File scripts/deploy-testnet.ps1` ejecuta las pruebas, compila y despliega. Si falla, revisa el error antes de volver a desplegar. Si el contrato ya existe, usa `node scripts/set-deployment.mjs C...` con la dirección real.
4. En `frontend`: `npm install`, `npm test`, `npm run build`, `npm run dev`. Conecta Freighter en Testnet, adopta, recupera un recuerdo y consérvalo. Repite con otra wallet; verifica que los perfiles sean independientes. Comprueba vencimiento y rechazo de respuesta incorrecta. Sube los cambios del contrato/configuración/lockfiles.
5. En el repositorio, Settings → Pages → Build and deployment → Source: GitHub Actions. Ejecuta el workflow Publish Dont Forget Me. Copia la URL que muestre el deployment a README. Abre la URL en una ventana privada y confirma que se puede jugar.

No se han ejecutado todavía estos pasos de red. Los archivos `deployment.json` y README tienen el contrato vacío hasta el despliegue. No introduzcas datos de mainnet ni secretos en el repo. Si una transacción queda incierta, consulta su hash antes de repetir; `profile` permite reconciliar el estado.
