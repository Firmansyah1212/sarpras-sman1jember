import { cardThemes, type CardTheme } from "../cardThemes";

const ORDER: CardTheme[] = ["blue", "violet", "emerald", "amber", "rose", "cyan", "indigo", "teal"];

// Setiap ruangan selalu mendapat warna yang sama, supaya mudah dikenali sekilas
export function roomTheme(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return cardThemes[ORDER[h % ORDER.length]];
}
