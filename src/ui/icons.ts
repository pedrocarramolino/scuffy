// Iconos propios (contorno grueso marrón oscuro, como el estilo de Scuffy).
const S = (inner: string, vb = '0 0 48 48') =>
  `<svg viewBox="${vb}" aria-hidden="true" focusable="false"><g fill="none" stroke="#291D19" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

export const ICON = {
  food: S('<path d="M14 6 v14 a5 5 0 0 0 10 0 V6 M19 6 v36"/><path d="M34 42 V6 c-6 4 -7 14 -1 18"/>'),
  bath: S('<path d="M6 24 h36 v4 a12 12 0 0 1 -12 12 h-12 a12 12 0 0 1 -12 -12z" fill="#CFEAF7"/><circle cx="16" cy="14" r="4"/><circle cx="27" cy="10" r="3"/><circle cx="34" cy="17" r="2.5"/>'),
  energy: S('<path d="M27 4 L12 27 h11 l-3 17 16 -24 h-11z" fill="#FFE07A"/>'),
  games: S('<path d="M10 16 h28 a8 8 0 0 1 8 8 l1 8 a6 6 0 0 1 -10 4 l-4 -4 h-18 l-4 4 a6 6 0 0 1 -10 -4 l1 -8 a8 8 0 0 1 8 -8z" fill="#fff"/><path d="M14 22 v8 M10 26 h8"/><circle cx="31" cy="24" r="1.5" fill="#291D19"/><circle cx="35" cy="28" r="1.5" fill="#291D19"/>'),
  cart: S('<path d="M4 8 h6 l5 22 h22 l5 -16 h-29"/><circle cx="18" cy="38" r="3"/><circle cx="33" cy="38" r="3"/>'),
  fridge: S('<rect x="11" y="4" width="26" height="40" rx="5"/><path d="M11 18 h26 M16 10 v4 M16 23 v8"/>'),
  heal: S('<rect x="8" y="8" width="32" height="32" rx="8" fill="#fff"/><path d="M24 15 v18 M15 24 h18" stroke-width="6"/>'),
  coin: S('<circle cx="24" cy="24" r="17" fill="#FFD95A"/><circle cx="24" cy="24" r="11"/><path d="M24 18 v12"/>'),
  trophy: S('<path d="M15 8 h18 v10 a9 9 0 0 1 -18 0z" fill="#FFD95A"/><path d="M15 11 h-6 a6 6 0 0 0 7 9 M33 11 h6 a6 6 0 0 1 -7 9 M24 27 v7 M16 40 h16 l-2 -6 h-12z"/>'),
  ball: S('<circle cx="24" cy="24" r="17" fill="#fff"/><path d="M24 7 a17 17 0 0 1 0 34 a9 17 0 0 1 0 -34z" fill="#E85A4F"/><path d="M7.5 20 q16.5 5 33 0"/>'),
  gear: S('<circle cx="24" cy="24" r="7"/><path d="M24 4 v7 M24 37 v7 M4 24 h7 M37 24 h7 M10 10 l5 5 M33 33 l5 5 M38 10 l-5 5 M15 33 l-5 5"/>'),
  pencil: S('<path d="M10 38 l2 -9 20 -20 7 7 -20 20z" fill="#FFE07A"/><path d="M28 13 l7 7"/>'),
  door: S('<path d="M12 42 V8 a3 3 0 0 1 3 -3 h18 a3 3 0 0 1 3 3 V42" fill="#B9E3A8"/><path d="M6 42 h36"/><circle cx="29" cy="25" r="2" fill="#291D19"/><path d="M18 12 h12 v8 h-12z" fill="#CDEEFB"/>'),
  lock: S('<rect x="11" y="21" width="26" height="20" rx="5" fill="#E9E2DA"/><path d="M16 21 v-6 a8 8 0 0 1 16 0 v6"/>'),
  left: S('<path d="M30 10 L16 24 30 38"/>'),
  right: S('<path d="M18 10 L32 24 18 38"/>'),
  close: S('<path d="M14 14 L34 34 M34 14 L14 34"/>'),
  pause: S('<path d="M18 12 v24 M30 12 v24" stroke-width="5"/>'),
  star: S('<path d="M24 6 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="#FFD95A"/>'),
  shirt: S('<path d="M16 6 l-10 6 4 9 5 -2 v21 h18 v-21 l5 2 4 -9 -10 -6 q-8 6 -16 0z" fill="#F27FA7"/>'),
  lamp: S('<path d="M14 26 l6 -18 h8 l6 18z" fill="#FFE07A"/><path d="M24 26 v12 M16 40 h16"/>'),
  soap: S('<rect x="7" y="15" width="34" height="22" rx="9" fill="#F7B8CF"/><path d="M13 21 q6 -3 12 0" stroke="#fff" stroke-width="2.5"/><circle cx="36" cy="10" r="4" fill="#fff"/><circle cx="29" cy="7" r="2.5" fill="#fff"/>'),
  showerHand: '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 4 V18" stroke="#291D19" stroke-width="10" stroke-linecap="round"/><path d="M40 4 V18" stroke="#C9D3DA" stroke-width="5" stroke-linecap="round"/><path d="M14 32 Q14 16 40 16 Q66 16 66 32 Z" fill="#E7EEF2" stroke="#291D19" stroke-width="4" stroke-linejoin="round"/><rect x="12" y="31" width="56" height="9" rx="4.5" fill="#B9C7D0" stroke="#291D19" stroke-width="4"/><g fill="#5AAFD9"><circle cx="24" cy="36" r="1.8"/><circle cx="33" cy="36" r="1.8"/><circle cx="42" cy="36" r="1.8"/><circle cx="51" cy="36" r="1.8"/><circle cx="58" cy="36" r="1.5"/></g></svg>',
  hat: S('<path d="M8 32 h32 c0 4 -32 4 -32 0z" fill="#E85A4F"/><path d="M13 31 c0 -14 22 -14 22 0" fill="#E85A4F"/>'),
  glasses: S('<circle cx="15" cy="26" r="8" fill="#fff"/><circle cx="33" cy="26" r="8" fill="#fff"/><path d="M23 25 q1 -2 2 0 M7 24 l-3 -3 M41 24 l3 -3"/>'),
  bowtie: S('<path d="M6 15 l14 7 v4 l-14 7z M42 15 l-14 7 v4 l14 7z" fill="#8E5BD0"/><rect x="20" y="20" width="8" height="8" rx="2" fill="#8E5BD0"/>'),
  balloon: S('<ellipse cx="24" cy="18" rx="11" ry="13" fill="#E85A4F"/><path d="M24 31 l-2 3 h4z M24 34 q-4 6 2 10"/>'),
  picture: S('<rect x="6" y="10" width="36" height="28" rx="6" fill="#BDE8F7"/><path d="M6 32 l10 -10 8 8 6 -6 12 12" fill="#8FC9A3"/><circle cx="33" cy="18" r="3.5" fill="#FFD95A"/>'),
  apple: S('<path d="M24 15 c-9 -6 -17 1 -15 11 c2 10 9 15 15 12 c6 3 13 -2 15 -12 c2 -10 -6 -17 -15 -11z" fill="#E85A4F"/><path d="M24 15 q0 -5 4 -8"/>'),
  heart: S('<path d="M24 40 C10 30 6 22 8 15 c2 -6 11 -8 16 -1 c5 -7 14 -5 16 1 c2 7 -2 15 -16 25z" fill="#E85A4F"/>'),
  smile: S('<circle cx="24" cy="24" r="17" fill="#FFD95A"/><circle cx="18" cy="21" r="1.5" fill="#291D19"/><circle cx="30" cy="21" r="1.5" fill="#291D19"/><path d="M17 28 q7 6 14 0"/>'),
  music: S('<path d="M18 34 V12 l20 -4 v22"/><circle cx="14" cy="34" r="5" fill="#8E5BD0"/><circle cx="34" cy="30" r="5" fill="#8E5BD0"/>'),
  sun: S('<circle cx="24" cy="24" r="8" fill="#FFD95A"/><path d="M24 6 v5 M24 37 v5 M6 24 h5 M37 24 h5 M11 11 l3.5 3.5 M33.5 33.5 l3.5 3.5 M37 11 l-3.5 3.5 M14.5 33.5 l-3.5 3.5"/>'),
  save: S('<path d="M10 8 h22 l6 6 v26 h-28z" fill="#6EC1F0"/><rect x="16" y="8" width="13" height="9" fill="#fff"/><rect x="15" y="26" width="18" height="14" rx="2" fill="#fff"/>'),
  dots: S('<circle cx="12" cy="24" r="3" fill="#291D19"/><circle cx="24" cy="24" r="3" fill="#291D19"/><circle cx="36" cy="24" r="3" fill="#291D19"/>'),
  check: S('<path d="M12 25 l8 8 16 -18" stroke-width="5"/>'),
  sponge: S('<rect x="8" y="14" width="32" height="22" rx="7" fill="#FFD95A"/><circle cx="17" cy="22" r="2"/><circle cx="29" cy="28" r="2"/><circle cx="31" cy="20" r="1.5"/>'),
  shower: S('<path d="M10 40 V14 a8 8 0 0 1 16 0"/><path d="M18 18 h16 l-2 6 h-12z" fill="#CFEAF7"/><path d="M22 30 v3 M27 30 v5 M32 30 v3"/>'),
};

// Comida: contorno marrón, color plano + sombra suave + brillo, como Scuffy.
const F = (inner: string) =>
  `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g stroke="#291D19" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
/** Brillo blanco sin contorno. */
const HL = (d: string, o = 0.75) => `<path d="${d}" fill="#fff" stroke="none" opacity="${o}"/>`;
/** Sombra sin contorno. */
const SH = (d: string, c: string, o = 1) => `<path d="${d}" fill="${c}" stroke="none" opacity="${o}"/>`;

export const FOOD_ICON: Record<string, string> = {
  'food-manzana': F(
    `<path d="M24 15 C14 9 6 16 7.5 27 C9 37 16 44 24 41 C32 44 39 37 40.5 27 C42 16 34 9 24 15Z" fill="#E8483F"/>` +
      SH('M40 27 C38.6 36.5 32 42.6 24.6 40 C30.5 39 36 33.5 37.4 25 Z', '#B92F2A') +
      HL('M12.5 21 C13.5 17.5 17 16 19.5 17 C16.5 18.5 14.5 21 14 24.5 C13 24.5 12.3 22.8 12.5 21Z') +
      `<path d="M24 15 C24 11 25.5 7.5 28.5 5.5" fill="none"/><path d="M26 11 C29 6 35 5.5 38 8 C35 12.5 29.5 13.5 26 11Z" fill="#6BBF59"/>`,
  ),
  'food-platano': F(
    // Plátano rechoncho tumbado: gordito en el centro, tallo a la derecha y puntita oscura.
    `<path d="M7.5 18 C5.5 32 20 43.5 33 37.5 C40.5 34 43.5 24.5 41.5 13 C39 22.5 32 30 22.5 29.5 C15 29 10 24.5 7.5 18 Z" fill="#FFD447"/>` +
      SH('M10 29 C14 36.5 23.5 41 33 37.3 C38.6 34.8 41.6 30 42.2 24.5 C37.5 35 24 39.5 10 29 Z', '#EBB12F') +
      HL('M12.5 23.6 C17 28.4 24.5 30.4 31.5 27.6 C25 29.4 17.5 28.4 12.5 23.6 Z', 0.85) +
      `<path d="M12 26.5 C17 33 27 35.5 37 30" fill="none" stroke="#E2A82C" stroke-width="1.5"/>` +
      `<path d="M40 14.5 L40.8 6.4 Q43 5.4 44.8 6.6 L43.6 14.8 Z" fill="#9A7240"/>` +
      `<path d="M7.6 18.2 Q6.2 16.4 6.6 15.2 Q8.8 15.8 9.2 17.8 Z" fill="#5B3B1A" stroke-width="1.6"/>`,
  ),
  'food-fresas': F(
    `<path d="M24 16 C33 14 41 19 39.5 27 C38 35 30 43 24 43 C18 43 10 35 8.5 27 C7 19 15 14 24 16Z" fill="#EF4B5C"/>` +
      SH('M39.4 27.5 C38 35 30.5 42.6 24.4 43 C30 39 35.5 33 37 25Z', '#C02E43') +
      `<g fill="#FFE7A8" stroke="none"><ellipse cx="17" cy="24" rx="1.2" ry="1.7"/><ellipse cx="24" cy="23" rx="1.2" ry="1.7"/><ellipse cx="31" cy="24" rx="1.2" ry="1.7"/><ellipse cx="20" cy="31" rx="1.2" ry="1.7"/><ellipse cx="28" cy="31" rx="1.2" ry="1.7"/><ellipse cx="24" cy="37.5" rx="1.2" ry="1.7"/></g>` +
      `<path d="M13 16 L18 13 L20 7.5 L24 12 L28 7.5 L30 13 L35 16 L27.5 18.5 L24 16.5 L20.5 18.5Z" fill="#5CB257"/>`,
  ),
  'food-uvas': F(
    `<g fill="#8E5BD0"><circle cx="17" cy="18" r="6"/><circle cx="29" cy="18" r="6"/><circle cx="23" cy="25" r="6"/><circle cx="12" cy="27" r="5.5"/><circle cx="34" cy="27" r="5.5"/><circle cx="18" cy="33" r="6"/><circle cx="29" cy="33" r="6"/><circle cx="23.5" cy="40" r="5.5"/></g>` +
      `<g fill="#fff" stroke="none" opacity=".6"><circle cx="15" cy="16" r="1.6"/><circle cx="27" cy="16" r="1.6"/><circle cx="21" cy="23" r="1.6"/><circle cx="16" cy="31" r="1.6"/><circle cx="27" cy="31" r="1.6"/></g>` +
      `<path d="M23 12 V6 Q27 4 30 6" fill="none"/><path d="M24 8 C27 3 34 3 36 6 C33 10 27 10 24 8Z" fill="#6BBF59"/>`,
  ),
  'food-sandia': F(
    `<path d="M4 18 H44 A20 20 0 0 1 4 18Z" fill="#5CB257"/><path d="M7.5 18 H40.5 A16.5 16.5 0 0 1 7.5 18Z" fill="#F4F0D9" stroke="none"/><path d="M9.5 18 H38.5 A14.5 14.5 0 0 1 9.5 18Z" fill="#F0525A" stroke="none"/>` +
      `<g fill="#291D19" stroke="none"><ellipse cx="17" cy="23" rx="1.2" ry="1.9"/><ellipse cx="24" cy="27" rx="1.2" ry="1.9"/><ellipse cx="31" cy="23" rx="1.2" ry="1.9"/><ellipse cx="20" cy="30" rx="1.2" ry="1.9"/><ellipse cx="28" cy="30" rx="1.2" ry="1.9"/></g>` +
      HL('M12 19.5 H22 C19 21 15.5 22 12.6 21.5Z', 0.5) +
      `<path d="M4 18 H44 A20 20 0 0 1 4 18Z" fill="none"/>`,
  ),
  'food-zanahoria': F(
    `<path d="M33 13 C37 16 37 20 34 23 L12 43 C9.5 44.5 7.5 42.5 9 40 L27 15 C29 12.5 31 12 33 13Z" fill="#F28A2E"/>` +
      SH('M35.4 20 C35 21.2 34.4 22.2 34 23 L12 43 C10.5 44 9.4 43.6 9 42.6 Z', '#D0661A') +
      `<path d="M20 27 L23 29 M16 33 L19 35 M25 21 L27.5 23" fill="none" stroke="#C2591A" stroke-width="2"/>` +
      `<path d="M33 13 C33 7 36 4 40 4 C39 8 37 11 33 13Z M34.5 15 C38.5 12 43 12 45 14.5 C42 17 38 17 34.5 15Z" fill="#6BBF59"/>`,
  ),
  'food-brocoli': F(
    `<path d="M20 28 L18 43 H30 L28 28Z" fill="#A8D46F"/>` +
      `<g fill="#4E9A3F"><circle cx="15" cy="21" r="8"/><circle cx="33" cy="21" r="8"/><circle cx="24" cy="15" r="9"/><circle cx="24" cy="25" r="7"/></g>` +
      `<g fill="#6BBF59" stroke="none"><circle cx="13" cy="19" r="3"/><circle cx="22" cy="12" r="3.5"/><circle cx="31" cy="18" r="3"/></g>`,
  ),
  'food-ensalada': F(
    `<path d="M10 22 C9 15 14 11 18 14 C19 8 27 7 29 12 C33 9 39 13 38 19 C41 20 41 23 40 24 H8 C7 23 7.5 21 10 22Z" fill="#6BBF59"/>` +
      `<circle cx="18" cy="19" r="3.5" fill="#EF4B5C"/><circle cx="30" cy="18" r="3" fill="#EF4B5C"/><circle cx="25" cy="21" r="2.5" fill="#FFD447"/>` +
      `<path d="M5 24 H43 C42 35 34 42 24 42 C14 42 6 35 5 24Z" fill="#fff"/>` +
      SH('M43 24 C42 35 34 42 24 42 C31 39 37 33 38.5 24Z', '#D9E6EE') +
      `<path d="M10 29 H38" stroke="#6EC1F0" stroke-width="2.4"/>`,
  ),
  'food-leche': F(
    `<path d="M15 16 L19 7 H29 L33 16 V41 C33 42.5 32 43.5 30.5 43.5 H17.5 C16 43.5 15 42.5 15 41Z" fill="#fff"/>` +
      SH('M33 16 V41 C33 42.5 32 43.5 30.5 43.5 H27 V16Z', '#E3EEF5') +
      `<path d="M15 23 H33 V35 H15Z" fill="#6EC1F0"/><path d="M15 16 H33" fill="none"/>` +
      `<path d="M21 29 C21 27 23 26 24 27.5 C25 26 27 27 27 29 C27 31 24 32.5 24 32.5 C24 32.5 21 31 21 29Z" fill="#fff" stroke="none"/>`,
  ),
  'food-huevo': F(
    `<path d="M8 25 C6 15 16 9 24 12 C30 7 42 12 40 22 C43 30 36 39 26 37 C18 41 9 35 8 25Z" fill="#fff"/>` +
      SH('M40 22 C43 30 36 39 26 37 C33 34 38 29 38 21Z', '#E9E4DA') +
      `<circle cx="23" cy="24" r="7.5" fill="#FFC23A"/>` + HL('M19.5 21.5 C20.5 19.5 23 18.8 24.5 19.6 C22.5 20 21 21.4 20.5 23.4 C19.8 23.2 19.3 22.4 19.5 21.5Z', 0.8),
  ),
  'food-sopa': F(
    `<path d="M20 12 C18 9 22 7 20 4 M27 12 C25 9 29 7 27 4" fill="none" stroke="#C9B8AE"/>` +
      `<ellipse cx="24" cy="21" rx="19" ry="5" fill="#F2B35B"/>` +
      `<circle cx="17" cy="21" r="1.8" fill="#F28A2E" stroke="none"/><circle cx="29" cy="20" r="1.8" fill="#6BBF59" stroke="none"/><circle cx="24" cy="22.5" r="1.6" fill="#F28A2E" stroke="none"/>` +
      `<path d="M5 21 C5 33 13 42 24 42 C35 42 43 33 43 21 C43 24 35 26 24 26 C13 26 5 24 5 21Z" fill="#6EC1F0"/>` +
      SH('M43 21 C43 33 35 42 24 42 C32 39 38 32 39 24.5 C41.5 23.8 43 22.5 43 21Z', '#3F9DD1'),
  ),
  'food-pescado': F(
    `<path d="M5 24 C11 13 26 11 34 22 L43 14 C41 19 41 29 43 34 L34 26 C26 37 11 35 5 24Z" fill="#6EC1F0"/>` +
      SH('M34 26 C26 37 11 35 5 24 C12 30 24 31 32 24.5Z', '#3F9DD1') +
      `<path d="M23 16 C26 20 26 28 23 32" fill="none" stroke-width="2"/><circle cx="13" cy="22" r="2" fill="#291D19" stroke="none"/>` +
      HL('M11 17.5 C15 15 20 14.5 24 15.5 C19 16.5 15 18 12.5 20Z', 0.6),
  ),
  'food-sushi': F(
    `<ellipse cx="24" cy="31" rx="18" ry="9" fill="#fff"/>` + SH('M42 31 C42 36 34 40 24 40 C32 38 38 35 39.5 30Z', '#E3E3E3') +
      `<path d="M8 28 C10 20 18 17 26 18 C34 19 40 22 40 27 C34 30 14 31 8 28Z" fill="#FF8A5B"/>` +
      `<path d="M14 21.5 L19 27 M21 19.2 L25.5 27.5 M28 19.2 L31.5 27 M34 20.8 L36.5 26.5" fill="none" stroke="#FFD0BD" stroke-width="2"/>` +
      `<path d="M21 27 H27 V40 H21Z" fill="#2F4A3A"/>`,
  ),
  'food-bocadillo': F(
    `<g transform="rotate(-15 24 24)">` +
      `<path d="M4 30 C4 36 10 38 24 38 C38 38 44 36 44 30Z" fill="#E9B05F"/>` +
      `<path d="M5 26.5 H43 V30 H5Z" fill="#EF6F6C"/>` +
      `<path d="M3 23 C6 21 8 26.5 11 24.5 C14 22.5 16 27.5 19 25.5 C22 23.5 24 28.5 27 26.5 C30 24.5 32 29.5 35 27.5 C38 25.5 41 28.5 45 23Z" fill="#6BBF59"/>` +
      `<path d="M3 22 C3 13 10 10 24 10 C38 10 45 13 45 22Z" fill="#E9B05F"/>` +
      `<path d="M13 13 L16 17 M22 11.5 L25 16 M31 12 L34 16.5" fill="none" stroke="#C98A3E" stroke-width="2"/>` +
      HL('M8 17 C10 14 14 12.6 18 12.3 C14 14 11.5 16 10 18.5Z', 0.5) + `</g>`,
  ),
  'food-espaguetis': F(
    `<path d="M9 22 C9 14 17 10 24 10 C31 10 39 14 39 22Z" fill="#F5D27A"/>` +
      `<path d="M13 20 C15 14 20 13 22 17 C24 13 30 13 32 18 M17 21 C18 17 22 16 24 19 M27 20 C28 17 32 16 35 20" fill="none" stroke="#D9A93B" stroke-width="2"/>` +
      `<circle cx="18" cy="16" r="3.5" fill="#B5543A"/><circle cx="29" cy="15" r="3.5" fill="#B5543A"/><path d="M14 19 C18 22 30 22 35 19" fill="#E8483F" stroke="none" opacity=".85"/>` +
      `<path d="M5 22 H43 C42 33 34 40 24 40 C14 40 6 33 5 22Z" fill="#fff"/>` + SH('M43 22 C42 33 34 40 24 40 C31 37 37 31 38.5 22Z', '#E3E3E3') +
      `<path d="M38 8 L30 20" fill="none" stroke="#9AA7B0" stroke-width="3"/>`,
  ),
  'food-galleta': F(
    `<circle cx="24" cy="24" r="17" fill="#D99A55"/>` + SH('M41 24 A17 17 0 0 1 24 41 C32 37.5 37.5 31.5 38.5 22Z', '#B97A3A') +
      `<g fill="#5A3826" stroke="none"><circle cx="17" cy="18" r="2.6"/><circle cx="28" cy="15" r="2.2"/><circle cx="31" cy="26" r="2.8"/><circle cx="19" cy="29" r="2.4"/><circle cx="25" cy="34" r="2"/></g>` +
      HL('M12 19 C13 14.5 17 11 21 10.5 C17.5 13 15 16 14 20Z', 0.45),
  ),
  'food-chuches': F(
    `<path d="M14 18 L6 12 L7 24 L14 22Z M34 18 L42 12 L41 24 L34 22Z" fill="#F27FA7"/>` +
      `<rect x="13" y="13" width="22" height="14" rx="7" fill="#F27FA7"/>` +
      `<path d="M17 13.5 L22 26.5 M25 13.5 L30 26.5" stroke="#fff" stroke-width="2.6"/>` +
      `<path d="M10 33 C10 29.7 12.7 28 15.5 29 C17 26.5 21 26.5 22 29.5 C24 31 23.5 35 21 36.5 C19.5 39.5 15 39.5 13.5 37 C10.5 37 9.5 35 10 33Z" fill="#6BBF59"/>` +
      `<path d="M27 31 C27 27.5 31 26 33.5 28 C36 26 40 27.5 40 31 C40 35 34 39 33.5 39.5 C33 39 27 35 27 31Z" fill="#EF4B5C"/>` +
      HL('M15 16.5 H20 C18 17.5 16.5 19 16 21Z', 0.6),
  ),
  'food-donut': F(
    `<circle cx="24" cy="25" r="18" fill="#E9B05F"/>` +
      `<path d="M7 23 C7 13 15 7 24 7 C33 7 41 13 41 23 C41 26 38 27 36 25.5 C34 28 31 28 29.5 26 C27 29 21 29 18.5 26 C17 28 13.5 28 12 25.5 C10 27 7 26 7 23Z" fill="#F27FA7"/>` +
      `<circle cx="24" cy="24" r="5.5" fill="#FBF5EE"/>` +
      `<g stroke-width="2.2"><path d="M14 16 L16 14.5" stroke="#FFD447"/><path d="M31 13 L33.5 14" stroke="#6EC1F0"/><path d="M20 11 L22 12.5" stroke="#6BBF59"/><path d="M33 20 L35 21.5" stroke="#FFF"/><path d="M12 21 L13.5 22.5" stroke="#6EC1F0"/></g>`,
  ),
  'food-palomitas': F(
    `<g fill="#FFF6DF"><circle cx="15" cy="16" r="5.5"/><circle cx="24" cy="12" r="6"/><circle cx="33" cy="16" r="5.5"/><circle cx="19" cy="20" r="5"/><circle cx="29" cy="20" r="5"/></g>` +
      `<path d="M10 20 H38 L34.5 44 H13.5Z" fill="#fff"/>` +
      `<path d="M15.5 20 L17.5 44 H13.5 L10 20Z M22 20 H26 L25.5 44 H22.5Z M32.5 20 H38 L34.5 44 H30.5Z" fill="#EF4B5C"/>` +
      `<path d="M10 20 H38 L34.5 44 H13.5Z" fill="none"/>`,
  ),
  'food-refresco': F(
    `<path d="M14 14 H34 L31.5 43 H16.5Z" fill="#EF4B5C"/>` + SH('M34 14 L31.5 43 H27 L29.4 14Z', '#C02E43') +
      `<path d="M15.2 24 H32.8 L32 32 H16Z" fill="#fff"/>` +
      `<path d="M12 10 H36 V14 H12Z" fill="#fff"/><path d="M27 10 L30 3 L34 4" fill="none" stroke="#6EC1F0" stroke-width="3"/>`,
  ),
  'food-helado': F(
    `<path d="M15 25 H33 L24 45Z" fill="#E9B05F"/><path d="M19 28 L28 38 M27 28 L20.5 35" fill="none" stroke="#C98A3E" stroke-width="2"/>` +
      `<circle cx="18.5" cy="21" r="7" fill="#F27FA7"/><circle cx="29.5" cy="21" r="7" fill="#FFF1DC"/><circle cx="24" cy="12" r="7.5" fill="#8B5A3C"/>` +
      `<circle cx="24" cy="4.5" r="2.6" fill="#E8483F"/>` + HL('M20 10 C21 8 23 7 25 7.5 C23 8.5 22 9.5 21.5 11.5Z', 0.55),
  ),
  'food-patatas': F(
    `<g fill="#FFD447"><path d="M14 22 L12 6 L16.5 6 L18 22Z"/><path d="M19 22 L19.5 3 H24 L23.5 22Z"/><path d="M25 22 L27 5 L31.5 5.5 L29.5 22Z"/><path d="M30 22 L34 8 L38 9 L34 22Z"/><path d="M11 22 L7 10 L11 9 L15 22Z"/></g>` +
      `<path d="M9 20 H39 L36 44 H12Z" fill="#E8483F"/>` + SH('M39 20 L36 44 H31.5 L34.4 20Z', '#B92F2A') +
      `<path d="M19 28 C19 25 22 24.5 24 26.5 C26 24.5 29 25 29 28 C29 31.5 24 34 24 34 C24 34 19 31.5 19 28Z" fill="#FFD447" stroke="none"/>`,
  ),
  'food-perrito': F(
    `<path d="M5 26 C5 19 10 17 14 19 H34 C38 17 43 19 43 26 C43 33 38 35 34 33 H14 C10 35 5 33 5 26Z" fill="#E9B05F"/>` +
      `<path d="M3.5 24 C3.5 20 7 19 9 20.5 H39 C41 19 44.5 20 44.5 24 C44.5 28 41 29 39 27.5 H9 C7 29 3.5 28 3.5 24Z" fill="#C2553A"/>` +
      `<path d="M9 23.5 C12 21.5 14 25.5 17 23.5 C20 21.5 22 25.5 25 23.5 C28 21.5 30 25.5 33 23.5 C36 21.5 38 25.5 40 23.5" fill="none" stroke="#FFD447" stroke-width="2.4"/>` +
      `<path d="M8 32 C14 35 34 35 40 32" fill="none" stroke="#C98A3E" stroke-width="2"/>`,
  ),
  'food-pizza': F(
    `<path d="M24 44 L6 13 C17 6 31 6 42 13Z" fill="#FFD447"/>` + SH('M24 44 L42 13 C40.5 12.2 39 11.4 37.5 10.8 L22 41Z', '#E9B03A', 0.6) +
      `<path d="M4 12.5 C16 4.5 32 4.5 44 12.5 L42 16 C31 9.5 17 9.5 6 16Z" fill="#E9A85A"/>` +
      `<g fill="#E8483F"><circle cx="19" cy="19" r="3.4"/><circle cx="30" cy="20" r="3"/><circle cx="24" cy="30" r="3"/></g>` +
      `<path d="M16 26 L18 27.5 M28 26 L30 25 M22 37 L24 38" fill="none" stroke="#5CB257" stroke-width="2.2"/>`,
  ),
  'food-hamburguesa': F(
    `<path d="M6 21 C6 12 14 7 24 7 C34 7 42 12 42 21Z" fill="#E9A54E"/>` +
      `<g fill="#FFF6DF" stroke="none"><ellipse cx="17" cy="13" rx="1.3" ry=".8"/><ellipse cx="25" cy="11" rx="1.3" ry=".8"/><ellipse cx="31" cy="14" rx="1.3" ry=".8"/><ellipse cx="21" cy="16.5" rx="1.3" ry=".8"/></g>` +
      `<path d="M4 21 H44 C43 24 41 25 39 23.5 C37 25.5 34.5 25.5 33 23.5 C31 25.5 28.5 25.5 27 23.5 C25 25.5 22.5 25.5 21 23.5 C19 25.5 16.5 25.5 15 23.5 C13 25.5 10.5 25.5 9 23.5 C7 25 5 24 4 21Z" fill="#6BBF59"/>` +
      `<path d="M7 25 H41 L39 31 L34 27.5 L30 31 L26 27.5 L21 31 L17 27.5 L12 31 L9 27.5 Z" fill="#FFC23A"/>` +
      `<rect x="6" y="27" width="36" height="7" rx="3.5" fill="#7A4A30"/>` +
      `<path d="M6 34 H42 C42 39 37 41 24 41 C11 41 6 39 6 34Z" fill="#E9A54E"/>`,
  ),
  'food-tarta': F(
    `<path d="M6 24 L24 14 L42 24 V40 H6Z" fill="#FBE3EA"/>` + SH('M42 24 V40 H36 V27Z', '#EFC3D1') +
      `<path d="M6 24 L24 14 L42 24 C39 28 36 24 34 27 C31 30 28 25 25 28 C22 31 19 26 16 29 C13 31.5 10 26 6 28Z" fill="#F27FA7"/>` +
      `<path d="M6 33 H42" stroke="#F27FA7" stroke-width="3"/>` +
      `<path d="M24 14 V7" fill="none"/><path d="M24 7 C21.5 4.5 23 1.5 24 1 C25 1.5 26.5 4.5 24 7Z" fill="#FFC23A"/>` +
      `<circle cx="17" cy="21" r="2.4" fill="#E8483F"/><circle cx="31" cy="21" r="2.4" fill="#E8483F"/>`,
  ),
  'food-medicina': F(
    `<g transform="rotate(-35 24 24)"><rect x="7" y="16" width="34" height="16" rx="8" fill="#fff"/><path d="M24 16 H33 A8 8 0 0 1 33 32 H24Z" fill="#E8483F"/>` +
      HL('M11 20 H21 C18 21.5 14 22 11.5 23Z', 0.0) + `<path d="M12 21 H19" stroke="#fff" stroke-width="2" opacity=".0"/></g>` +
      `<path d="M36 6 V14 M32 10 H40" stroke="#6BBF59" stroke-width="3"/>`,
  ),
};
