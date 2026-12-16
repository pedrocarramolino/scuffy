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

## App de iPhone (xtool)

La carpeta `ios/` es un proyecto de [xtool](https://github.com/xtool-org/xtool) que mete el juego en una app nativa: una vista web (`WKWebView`) carga los archivos del juego, que van dentro de la app, así que funciona sin conexión y la partida se guarda en el iPhone.

Requisitos: un Mac o un Linux con xtool instalado (en Linux también hacen falta Docker y el SDK de Swift), un iPhone conectado por USB y una cuenta de Apple (vale la gratuita).

```bash
xtool setup        # solo la primera vez
xtool auth         # inicia sesión con tu Apple ID
npm install
npm run build:ios  # compila el juego dentro de ios/Web
cd ios && xtool dev
```

`xtool dev` compila, firma e instala Scuffy en el iPhone conectado. La primera vez, en el iPhone ve a *Ajustes → General → VPN y gestión de dispositivos*, confía en tu perfil de desarrollador y activa el *Modo desarrollador*. Con una cuenta gratuita la app caduca a los 7 días: vuelve a ejecutar `xtool dev` para renovarla.

| Archivo | Qué es |
| --- | --- |
| `ios/Package.swift` | Paquete SwiftPM (un único producto `Scuffy`) |
| `ios/xtool.yml` | Bundle ID, icono, Info.plist y recursos (`Web/`) |
| `ios/Sources/Scuffy/` | App SwiftUI y vista web con un esquema propio `scuffy://` que sirve los archivos del juego |
| `ios/Icon.png` | Icono de la app (1024×1024) |
