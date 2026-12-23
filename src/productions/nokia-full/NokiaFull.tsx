import React from 'react';
import {ChapterShell} from './ChapterShell';
import {Ch01} from './chapters/Ch01';
import {Ch02} from './chapters/Ch02';
import {Ch03} from './chapters/Ch03';
import {Ch04} from './chapters/Ch04';
import {Ch05} from './chapters/Ch05';
import {Ch06} from './chapters/Ch06';
import {Ch07} from './chapters/Ch07';
import {Ch08} from './chapters/Ch08';
import {Ch09} from './chapters/Ch09';
import {Ch10} from './chapters/Ch10';
import {Ch11} from './chapters/Ch11';
import {Ch12} from './chapters/Ch12';

// One composition per chapter (registered in Root.tsx as NKCh01..NKCh12) so
// chapters render and verify independently, then join. Frame counts are
// cumulative-round differences of the measured VO boundaries, so every
// chapter seam lands within half a frame of the locked VO. Audio is NOT in
// the compositions: silent renders are muxed with the locked VO + V3 SFX mix.
const wrap = (chKey: string, Scene: React.FC): React.FC => {
  const C0: React.FC = () => (
    <ChapterShell chKey={chKey}>
      <Scene />
    </ChapterShell>
  );
  return C0;
};

export const NKCh01 = wrap('ch01', Ch01);
export const NKCh02 = wrap('ch02', Ch02);
export const NKCh03 = wrap('ch03', Ch03);
export const NKCh04 = wrap('ch04', Ch04);
export const NKCh05 = wrap('ch05', Ch05);
export const NKCh06 = wrap('ch06', Ch06);
export const NKCh07 = wrap('ch07', Ch07);
export const NKCh08 = wrap('ch08', Ch08);
export const NKCh09 = wrap('ch09', Ch09);
export const NKCh10 = wrap('ch10', Ch10);
export const NKCh11 = wrap('ch11', Ch11);
export const NKCh12 = wrap('ch12', Ch12);
