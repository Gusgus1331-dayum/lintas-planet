// Senja Biru: matahari Mars yang tenggelam biru. Memakai tanah Gerbang Debu, langitnya diganti.
import type { Suasana } from '../../tempat.ts';
import { dasar } from './dasar.ts';

export const SUASANA: Partial<Suasana> = { surya: [-0.1, 0.07, -0.99], suryaWarna: 0xbfe0ff, langit: { ...dasar.langit, atas: 0x2a3a5a, ufuk: 0x9fd0ff }, raksasa: undefined };
