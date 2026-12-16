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
