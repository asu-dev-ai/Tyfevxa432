// GTA VI Complete — palettes per the user's visual script GLOBAL VISUAL STYLE:
// charcoal base; warm archival amber (early years), cool steel blue (corporate/
// legal), saturated neon cyan-magenta (Vice City), natural greens + humid sunset
// (Leonida). One palette per chapter, chosen in shots.ts.
export type Palette = {
  bg: string; ink: string; muted: string; card: string; card2: string; line: string;
  accent: string; accent2: string; good: string; bad: string; glow: string;
};

export const PALETTES: Record<string, Palette> = {
  charcoal: {
    bg: '#0A0C10', ink: '#F2F1EA', muted: '#9AA3B2', card: '#12161F', card2: '#0D1119',
    line: '#2A3852', accent: '#F5C518', accent2: '#8FB4FF', good: '#3ED598', bad: '#FF5B4A',
    glow: 'rgba(245,197,24,0.5)',
  },
  amber: {
    bg: '#0D0B08', ink: '#F5EFE2', muted: '#B3A58C', card: '#171310', card2: '#100D0A',
    line: '#3D3222', accent: '#FFC46B', accent2: '#E08E45', good: '#3ED598', bad: '#FF5B4A',
    glow: 'rgba(255,196,107,0.5)',
  },
  steel: {
    bg: '#090C11', ink: '#EDF1F6', muted: '#93A1B5', card: '#11161F', card2: '#0C1017',
    line: '#27374F', accent: '#7FB0FF', accent2: '#B8C9DE', good: '#3ED598', bad: '#FF5B4A',
    glow: 'rgba(127,176,255,0.45)',
  },
  neon: {
    bg: '#0B0714', ink: '#F7F2FF', muted: '#A79BC4', card: '#150D24', card2: '#0F0A1B',
    line: '#37255C', accent: '#FF4FD8', accent2: '#29E6FF', good: '#3ED598', bad: '#FF5B4A',
    glow: 'rgba(255,79,216,0.5)',
  },
  leonida: {
    bg: '#081009', ink: '#F0F5E9', muted: '#9DB894', card: '#101A10', card2: '#0B130B',
    line: '#2C4630', accent: '#FFB35C', accent2: '#57D9A3', good: '#3ED598', bad: '#FF5B4A',
    glow: 'rgba(255,179,92,0.5)',
  },
};

export const BEBAS = '"Bebas Neue", sans-serif';
export const INTER = 'Inter, sans-serif';
