// Aspectos: solo cambian los colores del pelaje. Ojos (turquesa), anatomía y
// proporciones no cambian nunca.

export interface SkinColors {
  fur: string;
  shade: string;
  mask: string;
  belly: string;
  earIn: string;
  stripe: string;
  fx?: 'galaxy' | 'gold';
}

/** Iris azul petróleo (como en la referencia): oscuro arriba, más claro abajo. */
export const IRIS = '#1F6E96';
export const IRIS_TOP = '#0E3550';
export const IRIS_BOTTOM = '#3195C2';
export const OUTLINE = '#291D19';

export const SKINS: Record<string, SkinColors> = {
  'skin-original': { fur: '#A98778', shade: '#88695D', mask: '#49332D', belly: '#F4EDE5', earIn: '#E8D6C8', stripe: '#F4EDE5' },
  'skin-rosa': { fur: '#E4A3B4', shade: '#C47F94', mask: '#80455A', belly: '#FFF1F4', earIn: '#F9D6E0', stripe: '#FFF1F4' },
  'skin-medianoche': { fur: '#4A5679', shade: '#36405D', mask: '#1A2036', belly: '#D3DBEE', earIn: '#98A5C9', stripe: '#D3DBEE' },
  'skin-canela': { fur: '#C98650', shade: '#A6693B', mask: '#5B3319', belly: '#FBEAD6', earIn: '#F0D0AF', stripe: '#FBEAD6' },
  'skin-galaxia': { fur: '#5E4391', shade: '#45316F', mask: '#21143D', belly: '#DCD0F4', earIn: '#AE97DB', stripe: '#DCD0F4', fx: 'galaxy' },
  'skin-dorado': { fur: '#DDAE45', shade: '#B88A2A', mask: '#714D12', belly: '#FFF6DA', earIn: '#F5E1A6', stripe: '#FFF6DA', fx: 'gold' },
};

export function getSkin(id: string | null | undefined): SkinColors {
  return SKINS[id ?? ''] ?? SKINS['skin-original'];
}
