# Scuffy

Juego web de mascota virtual. Cuida de Scuffy (dale de comer, báñala, llévala a dormir), juega a 27 minijuegos para ganar monedas y gástalas en aspectos, accesorios y fondos.

La mascota está basada en un peluche propio. La hoja de referencia está en `docs/referencia-scuffy.webp`.

## Ejecutar

```bash
npm install
npm run dev        # servidor de desarrollo
npm test           # tests unitarios (monedas y guardado)
npm run build      # versión de producción en dist/
```

- `index.html`: el juego.
- `demo.html`: las 12 expresiones y las 10 animaciones de `PetCharacter`.
- Añade `?debug=1` a la URL para ver en Ajustes los botones de depuración (+1 nivel, +500 monedas…).
- Añade `?hora=21:30` para ver el cielo a cualquier hora (por defecto usa la hora real).
- `npm test` incluye una prueba que juega los 27 minijuegos con toques al azar y comprueba que terminan.

## Qué tiene

- **Cielo real**: las ventanas y la luz de las habitaciones siguen el sol de donde estés (amanecer, atardecer, noche con luna y estrellas). Por defecto usa la zona horaria; en Ajustes puedes usar tu ubicación (se guarda redondeada).
- **Noche tranquila**: de 23:00 a 8:00 las necesidades bajan mucho más despacio.
- **Cuidados**: comida solo arrastrándola hasta la mascota, caricias, cosquillas frotando la barriga, pelota en la sala de juegos, ducha y dormir.
- **Accesorios** para cabeza, cara, cuello y manos (globo, libro Constitucional, trompeta…). Al tocar a la mascota con la trompeta toca una fanfarria; con el libro, lee un artículo.
- **Premio diario** con racha de 7 días, **18 logros**, tutorial la primera vez.
- **Música** generativa (más suave de noche) y volumen de música y efectos.
- **Copia de seguridad**: código para guardar o recuperar la partida en otro dispositivo.
- **Instalable** (PWA): icono propio y funciona sin conexión. En iPhone: Safari → Compartir → *Añadir a pantalla de inicio*.

## Estructura

| Carpeta / archivo | Qué hay |
|---|---|
| `src/pet/` | `PetCharacter` (SVG por partes: `mood`, `animation`, aspectos y accesorios) |
| `src/state.ts` | Estado, guardado en localStorage con versión de esquema, necesidades y niveles |
| `src/economy.ts` | Niveles de dificultad y reparto de monedas |
| `src/catalog.ts` | Artículos de la tienda |
| `src/games/` | Marco común (`framework.ts`) y los 27 minijuegos (`g01`–`g27`, carga diferida) |
| `src/ui/` | Pantalla de minijuego, tienda, armario, sala de juegos, hojas y avisos |
| `src/main.ts` | Pantalla principal: habitaciones, barras de necesidades y gestos |
| `tests/` | Tests con Vitest |

Todo el arte está hecho en SVG o Canvas para este proyecto, y los sonidos se sintetizan con Web Audio.
