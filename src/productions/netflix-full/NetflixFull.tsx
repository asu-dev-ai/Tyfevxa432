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
import {Ch13} from './chapters/Ch13';
import {Ch14} from './chapters/Ch14';

// One composition per chapter (registered in Root.tsx as NFCh01..NFCh14) so
// chapters render and verify independently, then join. Frame counts are
// cumulative-round differences of the measured VO boundaries, so every
// chapter seam lands within half a frame of the locked VO. Audio is NOT in
// the compositions: silent renders are muxed with the locked VO + V6 SFX mix.
const wrap = (chKey: string, Scene: React.FC): React.FC => {
  const C0: React.FC = () => (
    <ChapterShell chKey={chKey}>
      <Scene />
    </ChapterShell>
  );
  return C0;
};

export const NFCh01 = wrap('ch01', Ch01);
export const NFCh02 = wrap('ch02', Ch02);
export const NFCh03 = wrap('ch03', Ch03);
export const NFCh04 = wrap('ch04', Ch04);
export const NFCh05 = wrap('ch05', Ch05);
export const NFCh06 = wrap('ch06', Ch06);
export const NFCh07 = wrap('ch07', Ch07);
export const NFCh08 = wrap('ch08', Ch08);
export const NFCh09 = wrap('ch09', Ch09);
export const NFCh10 = wrap('ch10', Ch10);
export const NFCh11 = wrap('ch11', Ch11);
export const NFCh12 = wrap('ch12', Ch12);
export const NFCh13 = wrap('ch13', Ch13);
export const NFCh14 = wrap('ch14', Ch14);
