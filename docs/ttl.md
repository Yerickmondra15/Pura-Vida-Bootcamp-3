# TTL: el corazón de Don't Forget Me

Cada fragmento tiene su propia entrada temporal (`Memory(owner, kind)`). No se guarda un vector de recuerdos con un TTL común, así recuperar uno nunca prolonga los demás. El desafío activo es otra entrada temporal. La mascota y el bitmask de recuerdos permanentes son una entrada persistente por wallet.

| Dato | Vigencia jugable | TTL objetivo (ledgers) |
| --- | --- | --- |
| Desafío | 180 s | 720 (~1 h) |
| Recuerdo recuperado | 900 s | 2160 (~3 h) |
| Mascota + archivo | Sin caducidad jugable | 518400 (~30 días), umbral 120960 (~7 días) |
| Instancia + código | N/A | 518400 (~30 días), umbral 120960 |

Los tiempos de juego se verifican contra `env.ledger().timestamp()`. El TTL físico se mide en ledgers, se limita con `max_ttl()` y está sujeto al mínimo de la red; no promete borrado exactamente a los 180/900 segundos. Se deja margen para las confirmaciones y la variación de tiempos del ledger. Una entrada temporal expirada físicamente se elimina y no se restaura. Una persistente archivada por la red se puede restaurar, pero no permanece activa indefinidamente. Testnet puede reiniciarse. 

Se extiende el TTL de mascota, instancia y código con cambios autorizados. La lectura `profile` no extiende ningún dato. Solo una recuperación válida puede renovar el recuerdo específico. Preservar copia su identidad al archivo persistente y elimina la entrada temporal. Los intentos consumidos se eliminan inmediatamente. El estado está limitado a seis fragmentos y un desafío por jugador. No existe una función pública que permita prolongar indefinidamente un recuerdo perdido.

Referencias: https://developers.stellar.org/docs/build/guides/storage/use-temporary y https://developers.stellar.org/docs/build/guides/storage/use-persistent
