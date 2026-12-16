// Iconos propios (contorno grueso marrón oscuro, como el estilo de Scuffy).
const S = (inner: string, vb = '0 0 48 48') =>
  `<svg viewBox="${vb}" aria-hidden="true" focusable="false"><g fill="none" stroke="#291D19" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

export const ICON = {
  food: S('<path d="M14 6 v14 a5 5 0 0 0 10 0 V6 M19 6 v36"/><path d="M34 42 V6 c-6 4 -7 14 -1 18"/>'),
  bath: S('<path d="M6 24 h36 v4 a12 12 0 0 1 -12 12 h-12 a12 12 0 0 1 -12 -12z" fill="#CFEAF7"/><circle cx="16" cy="14" r="4"/><circle cx="27" cy="10" r="3"/><circle cx="34" cy="17" r="2.5"/>'),
  energy: S('<path d="M27 4 L12 27 h11 l-3 17 16 -24 h-11z" fill="#FFE07A"/>'),
  games: S('<path d="M10 16 h28 a8 8 0 0 1 8 8 l1 8 a6 6 0 0 1 -10 4 l-4 -4 h-18 l-4 4 a6 6 0 0 1 -10 -4 l1 -8 a8 8 0 0 1 8 -8z" fill="#fff"/><path d="M14 22 v8 M10 26 h8"/><circle cx="31" cy="24" r="1.5" fill="#291D19"/><circle cx="35" cy="28" r="1.5" fill="#291D19"/>'),
  cart: S('<path d="M4 8 h6 l5 22 h22 l5 -16 h-29"/><circle cx="18" cy="38" r="3"/><circle cx="33" cy="38" r="3"/>'),
  heal: S('<rect x="8" y="8" width="32" height="32" rx="8" fill="#fff"/><path d="M24 15 v18 M15 24 h18" stroke-width="6"/>'),
  coin: S('<circle cx="24" cy="24" r="17" fill="#FFD95A"/><circle cx="24" cy="24" r="11"/><path d="M24 18 v12"/>'),
  trophy: S('<path d="M15 8 h18 v10 a9 9 0 0 1 -18 0z" fill="#FFD95A"/><path d="M15 11 h-6 a6 6 0 0 0 7 9 M33 11 h6 a6 6 0 0 1 -7 9 M24 27 v7 M16 40 h16 l-2 -6 h-12z"/>'),
  ball: S('<circle cx="24" cy="24" r="17" fill="#fff"/><path d="M24 7 a17 17 0 0 1 0 34 a9 17 0 0 1 0 -34z" fill="#E85A4F"/><path d="M7.5 20 q16.5 5 33 0"/>'),
  gear: S('<circle cx="24" cy="24" r="7"/><path d="M24 4 v7 M24 37 v7 M4 24 h7 M37 24 h7 M10 10 l5 5 M33 33 l5 5 M38 10 l-5 5 M15 33 l-5 5"/>'),
  pencil: S('<path d="M10 38 l2 -9 20 -20 7 7 -20 20z" fill="#FFE07A"/><path d="M28 13 l7 7"/>'),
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
  sponge: S('<rect x="8" y="14" width="32" height="22" rx="7" fill="#FFD95A"/><circle cx="17" cy="22" r="2"/><circle cx="29" cy="28" r="2"/><circle cx="31" cy="20" r="1.5"/>'),
  shower: S('<path d="M10 40 V14 a8 8 0 0 1 16 0"/><path d="M18 18 h16 l-2 6 h-12z" fill="#CFEAF7"/><path d="M22 30 v3 M27 30 v5 M32 30 v3"/>'),
};

const F = (inner: string) =>
  `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g stroke="#291D19" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

export const FOOD_ICON: Record<string, string> = {
  'food-manzana': F('<path d="M24 14 c-10 -6 -18 2 -16 12 c2 10 10 16 16 13 c6 3 14 -3 16 -13 c2 -10 -6 -18 -16 -12z" fill="#E85A4F"/><path d="M24 14 q0 -6 4 -9" fill="none"/><path d="M25 12 q6 -6 11 -2 q-5 5 -11 2z" fill="#6BBF59"/>'),
  'food-zanahoria': F('<path d="M14 18 l20 -4 -18 28z" fill="#F08A24"/><path d="M31 14 q2 -8 8 -9 M33 15 q8 -4 11 0 M32 15 q2 -6 -2 -10" fill="none" stroke="#4E9A3F"/>'),
  'food-leche': F('<path d="M16 16 l4 -8 h8 l4 8 v26 h-16z" fill="#fff"/><path d="M16 26 h16 v10 h-16z" fill="#6EC1F0"/>'),
  'food-bocadillo': F('<path d="M6 22 q18 -14 36 0 v4 h-36z" fill="#E9B872"/><path d="M6 26 h36 l-2 4 h-32z" fill="#6BBF59"/><path d="M8 30 h32 v4 h-32z" fill="#E85A4F"/><path d="M6 34 h36 q-2 8 -18 8 q-16 0 -18 -8z" fill="#E9B872"/>'),
  'food-helado': F('<path d="M16 24 h16 l-8 20z" fill="#E9B872"/><circle cx="20" cy="18" r="8" fill="#F27FA7"/><circle cx="28" cy="18" r="8" fill="#FFF1DC"/><circle cx="24" cy="10" r="7" fill="#8E5BD0"/>'),
  'food-pescado': F('<path d="M6 24 q12 -14 28 0 q-16 14 -28 0z" fill="#6EC1F0"/><path d="M34 24 l9 -8 v16z" fill="#6EC1F0"/><circle cx="14" cy="22" r="1.8" fill="#291D19"/>'),
  'food-pizza': F('<path d="M6 12 q18 -8 36 0 l-18 32z" fill="#FFD95A"/><path d="M6 12 q18 -8 36 0" fill="none" stroke-width="6" stroke="#E9B872"/><circle cx="20" cy="18" r="3.5" fill="#E85A4F"/><circle cx="29" cy="21" r="3" fill="#E85A4F"/><circle cx="24" cy="30" r="3" fill="#E85A4F"/>'),
  'food-tarta': F('<path d="M8 24 h32 v16 h-32z" fill="#F7D6E0"/><path d="M8 24 q4 6 8 0 q4 6 8 0 q4 6 8 0 q4 6 8 0" fill="#fff"/><path d="M24 24 v-10" fill="none"/><path d="M24 14 q-3 -4 0 -8 q3 4 0 8" fill="#FFD95A"/>'),
  'food-medicina': F('<rect x="8" y="16" width="32" height="16" rx="8" fill="#fff"/><path d="M24 16 h8 a8 8 0 0 1 0 16 h-8z" fill="#E85A4F"/>'),
};
