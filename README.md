# Don't Forget Me

> Todo lo que queda son recuerdos.

Una pequeña criatura en Stellar está perdiendo su historia. Ayudala a recuperarla antes de que sus recuerdos desaparezcan. Juego creado para Pura Vida Arcade; sin apuestas ni dinero real.

**Contrato Testnet:** pendiente de despliegue.

**Frontend publicado:** pendiente.

## Cómo jugar

1. Conectá Freighter en Testnet y adoptá tu criatura.
2. Buscá un recuerdo y memorizá cuatro símbolos. Ingresalos **en orden inverso** y confirmá la transacción.
3. El contrato verifica el desafío y la respuesta. Si acertás, recuperás uno de los seis fragmentos de su historia durante 15 minutos.
4. Elegí los tres recuerdos que conservarás. Cada recuerdo permanente cambia el aura de la criatura y el número de recuerdos guardados determina su evolución: Eco, Chispa, Compañero y Guardián.

## Cómo usamos el TTL

El desafío y cada recuerdo recuperado son entradas `Temporary` independientes. Los desafíos vencen lógicamente en 180 segundos y los recuerdos en 900; el TTL físico de red apunta a 720 y 2160 ledgers respectivamente, sujeto a límites de red. El perfil, estadísticas y archivo de tres recuerdos viven en `Persistent`; los cambios autorizados extienden su TTL y el de la instancia/código con objetivo de 30 días (umbral 7 días, aproximado). Leer el perfil no renueva recuerdos. Un recuerdo conservado elimina su entrada temporal y añade su identidad al archivo persistente.

Los tiempos lógicos usan el timestamp del ledger, no el reloj del navegador. El TTL físico no equivale a segundos exactos; los datos persistentes pueden archivarse y necesitar restauración. Más detalles en [docs/ttl.md](docs/ttl.md).

## Arquitectura

- `contract/`: Rust / Soroban; reglas, autorización, almacenamiento y pruebas.
- `frontend/`: Vite, SDK de Stellar y Freighter; interfaz responsive, animaciones y confirmaciones.
- `scripts/`: despliegue en Testnet y configuración de dirección.
- `docs/`: diseño, TTL y pasos para publicar.

Las reglas, la selección de recuerdos, las respuestas válidas y los plazos se resuelven en el contrato. Los símbolos son públicos (no es un juego resistente a bots), y el frontend no inventa partidas ni resultados. No hay apuestas, NFT ni premios económicos. Solo se requiere XLM de prueba para las comisiones.

## Desarrollo

```sh
cd contract
cargo test
stellar contract build
cd ../frontend
npm install
npm test
npm run dev
```

Ver [guía de despliegue](docs/deployment.md) para publicar la aplicación. El repositorio local contiene un historial de desarrollo asistido por IA; no sustituye los commits personales requeridos por el bootcamp.

Yerick M. · Pura Vida Arcade
