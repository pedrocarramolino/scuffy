// Aspectos: solo cambian los colores del pelaje. Ojos (turquesa), anatomía y
// proporciones no cambian nunca.

export interface SkinColors {
  fur: string;
  shade: string;
  mask: string;
  belly: string;
  earIn: string;
  stripe: string;
  fx?: 'galaxy' | 'gold' | 'diamond';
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
  'skin-menta': { fur: '#8CCFB4', shade: '#6AAF94', mask: '#2F6652', belly: '#EEFAF4', earIn: '#C9EDDD', stripe: '#EEFAF4' },
  'skin-cielo': { fur: '#8DBDE8', shade: '#6C9CCB', mask: '#2E4F78', belly: '#EEF6FD', earIn: '#C9E0F5', stripe: '#EEF6FD' },
  'skin-limon': { fur: '#EBD36A', shade: '#CDB24A', mask: '#6E5A16', belly: '#FFFBE6', earIn: '#F7EAAE', stripe: '#FFFBE6' },
  'skin-coral': { fur: '#EE8C78', shade: '#D06D5A', mask: '#7A3528', belly: '#FFF0EB', earIn: '#F9CFC4', stripe: '#FFF0EB' },
  'skin-lavanda': { fur: '#B6A2DE', shade: '#9682C0', mask: '#4E3E78', belly: '#F5F1FC', earIn: '#DDD2F2', stripe: '#F5F1FC' },
  'skin-nieve': { fur: '#ECE8E4', shade: '#CFC8C1', mask: '#8E847C', belly: '#FFFFFF', earIn: '#F7E3E3', stripe: '#FFFFFF' },
  'skin-carbon': { fur: '#4B4644', shade: '#363230', mask: '#151312', belly: '#BDB6B1', earIn: '#827A75', stripe: '#BDB6B1' },
  'skin-bosque': { fur: '#6F9A5B', shade: '#557D43', mask: '#2A4220', belly: '#EDF5E6', earIn: '#B8D3A8', stripe: '#EDF5E6' },
  'skin-chicle': { fur: '#F07BB8', shade: '#D15D9A', mask: '#7C2457', belly: '#FFEFF7', earIn: '#FBC6E1', stripe: '#FFEFF7' },
  'skin-cereza': { fur: '#C4454F', shade: '#A0313B', mask: '#521219', belly: '#FCE7E8', earIn: '#EBA7AC', stripe: '#FCE7E8' },
  'skin-oceano': { fur: '#2F8A9E', shade: '#216E80', mask: '#0D3640', belly: '#DDF2F5', earIn: '#86C6D2', stripe: '#DDF2F5' },
  'skin-melocoton': { fur: '#F3B98F', shade: '#D89B70', mask: '#7E4B2B', belly: '#FFF5EC', earIn: '#FADCC5', stripe: '#FFF5EC' },
  'skin-diamante': { fur: '#BFE7F5', shade: '#8FC6DD', mask: '#3D6F88', belly: '#F4FCFF', earIn: '#E2F5FC', stripe: '#F4FCFF', fx: 'diamond' },
  'skin-dorado': { fur: '#DDAE45', shade: '#B88A2A', mask: '#714D12', belly: '#FFF6DA', earIn: '#F5E1A6', stripe: '#FFF6DA', fx: 'gold' },
};

export function getSkin(id: string | null | undefined): SkinColors {
  return SKINS[id ?? ''] ?? SKINS['skin-original'];
}
