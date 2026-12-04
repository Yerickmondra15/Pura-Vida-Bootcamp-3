# Don't Forget Me

> Todo lo que queda son recuerdos.

Una pequeña criatura en Stellar está perdiendo su historia. Ayudala a recuperarla antes de que sus recuerdos desaparezcan. Juego creado para Pura Vida Arcade; sin apuestas ni dinero real.

**Contrato Testnet:** `CBMHS24AMBRBG3MMLPJSLESUHTTZZGQ7ZVXAQTDHHOD7XCXBUWDVQSW4`

**Frontend publicado:** https://yerickmondra15.github.io/Pura-Vida-Bootcamp-3/

## Jugar

[Abrir Don't Forget Me](https://yerickmondra15.github.io/Pura-Vida-Bootcamp-3/) · [Ver el contrato en Stellar Expert](https://stellar.expert/explorer/testnet/contract/CBMHS24AMBRBG3MMLPJSLESUHTTZZGQ7ZVXAQTDHHOD7XCXBUWDVQSW4)

La meta es sencilla: ayudá a Eco a reconstruir su historia conservando tres de los seis recuerdos posibles. Cada recuerdo desbloquea una evolución visual, y al llegar a Guardián completás el juego. La combinación de recuerdos que elegís define su color y sus auras. Podés seguir recuperando fragmentos fugaces después de completar la historia.

## Cómo jugar

1. Conectá Freighter o una wallet compatible con su API en Testnet y adoptá tu criatura.
2. Buscá un recuerdo y memorizá cuatro símbolos. Ingresalos **en orden inverso** y confirmá la transacción.
3. El contrato verifica el desafío y la respuesta. Si acertás, recuperás uno de los seis fragmentos de su historia durante 15 minutos.
4. Elegí los tres recuerdos que conservarás. Cada recuerdo permanente cambia el aura de la criatura y el número de recuerdos guardados determina su evolución: Eco, Chispa, Compañero y Guardián.

## Cómo usamos el TTL

El desafío y cada recuerdo recuperado son entradas `Temporary` independientes. Los desafíos vencen lógicamente en 180 segundos y los recuerdos en 900; el TTL físico de red apunta a 720 y 2160 ledgers respectivamente, sujeto a límites de red. El perfil, estadísticas y archivo de tres recuerdos viven en `Persistent`; los cambios autorizados extienden su TTL y el de la instancia/código con objetivo de 30 días (umbral 7 días, aproximado). Leer el perfil no renueva recuerdos. Un recuerdo conservado elimina su entrada temporal y añade su identidad al archivo persistente.

Los tiempos lógicos usan el timestamp del ledger, no el reloj del navegador. El TTL físico no equivale a segundos exactos; los datos persistentes pueden archivarse y necesitar restauración. Más detalles en [docs/ttl.md](docs/ttl.md).

## Qué pasa en Stellar

Cada wallet tiene su propia criatura. Adoptar, iniciar un desafío, resolverlo y conservar un recuerdo son acciones autorizadas por el dueño y verificadas por el contrato. El frontend solo muestra sus resultados. Las caricias, el paisaje y las animaciones no necesitan una transacción.

Se verificó el despliegue con pruebas de Rust y transacciones reales de dos cuentas Testnet. La prueba manual de la wallet confirmó que se pueden recuperar y conservar recuerdos. No hay claves privadas en el frontend.

## Publicar cambios

El contrato ya está desplegado. GitHub Actions publica los cambios del frontend en main. Para un nuevo despliegue del contrato, usá el workflow Deploy Testnet and publish; el contrato actual no necesita volver a desplegarse por cambios visuales.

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

Ver [guía de despliegue](docs/deployment.md) para publicar la aplicación. El proyecto se desarrolló con asistencia de IA; el historial no sustituye los commits personales requeridos por el bootcamp.

Yerick M. · Pura Vida Arcade

### Acertijos de los recuerdos

El espejo, el alfabeto perdido y el recuerdo en pedazos presentan la misma secuencia del contrato mediante distintas pistas. La dificultad visual sube al conservar recuerdos (6,5; 5,5; 4,5 y 3,5 segundos de revelación). El contrato desplegado sigue validando la secuencia original de cuatro símbolos en orden inverso; los cifrados son una capa de presentación y no cambian el TTL ni el progreso existente.
