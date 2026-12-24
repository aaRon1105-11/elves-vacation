// The four travellers. They picked new names for the holiday.
export type ElfName = 'laddoo' | 'jalebi' | 'ilaichi' | 'kishmish';

export interface ElfLook {
  name: string;
  skin: string;
  cap: string;
  trim: string;
  shirt: string;
  legs: string;
  shoe: string;
  face: 'smile' | 'shades' | 'moustache' | 'grin';
}

export const ELVES: Record<ElfName, ElfLook> = {
  laddoo: { name: 'Laddoo', skin: '#a5633a', cap: '#f28c0f', trim: '#ffffff', shirt: '#ffffff', legs: '#9ccbe6', shoe: '#d8321f', face: 'smile' },
  jalebi: { name: 'Jalebi', skin: '#c98a58', cap: '#e2557a', trim: '#ffc40c', shirt: '#1d8f8a', legs: '#ffffff', shoe: '#f28c0f', face: 'shades' },
  ilaichi: { name: 'Ilaichi', skin: '#8a4b2a', cap: '#12a07a', trim: '#ffffff', shirt: '#ffc40c', legs: '#1f56a5', shoe: '#d8321f', face: 'grin' },
  kishmish: { name: 'Kishmish', skin: '#b87446', cap: '#1f56a5', trim: '#ffc40c', shirt: '#d8321f', legs: '#ffffff', shoe: '#16204a', face: 'moustache' },
};

export const ELF_NAMES = Object.keys(ELVES) as ElfName[];
