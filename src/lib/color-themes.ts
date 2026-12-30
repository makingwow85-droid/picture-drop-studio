export type CelebrationTheme = { label: string; color: string; soft: string };

const themes: Record<string, CelebrationTheme> = {};
const add = (theme: CelebrationTheme, words: readonly string[]) => {
  for (const word of words) themes[normalizeColor(word)] = theme;
};

export function normalizeColor(value: string) {
  return value.trim().toLocaleLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/[\sـ_-]/g, "");
}

add({ label: "أحمر", color: "#fb7185", soft: "rgba(251,113,133,.18)" }, ["أحمر", "احمر", "red"]);
add({ label: "أزرق", color: "#63b9ff", soft: "rgba(99,185,255,.18)" }, ["أزرق", "ازرق", "blue"]);
add({ label: "أخضر", color: "#64d6a5", soft: "rgba(100,214,165,.18)" }, ["أخضر", "اخضر", "green"]);
add({ label: "بنفسجي", color: "#b59aff", soft: "rgba(181,154,255,.2)" }, ["بنفسجي", "موف", "mauve", "purple", "violet"]);
add({ label: "وردي", color: "#ff91c8", soft: "rgba(255,145,200,.2)" }, ["وردي", "بمبي", "pink"]);
add({ label: "برتقالي", color: "#ffad72", soft: "rgba(255,173,114,.2)" }, ["برتقالي", "orange"]);
add({ label: "أصفر", color: "#f2d477", soft: "rgba(242,212,119,.2)" }, ["أصفر", "اصفر", "yellow"]);
add({ label: "أسود", color: "#bbc7df", soft: "rgba(187,199,223,.2)" }, ["أسود", "اسود", "black"]);
add({ label: "أبيض", color: "#e9edf7", soft: "rgba(233,237,247,.2)" }, ["أبيض", "ابيض", "white"]);
add({ label: "سماوي", color: "#68e0ea", soft: "rgba(104,224,234,.2)" }, ["سماوي", "cyan", "lightblue"]);
add({ label: "ذهبي", color: "#efd07a", soft: "rgba(239,208,122,.2)" }, ["ذهبي", "gold", "golden"]);
add({ label: "كحلي", color: "#7892e7", soft: "rgba(120,146,231,.2)" }, ["كحلي", "navy"]);
add({ label: "فضي", color: "#ccd5e5", soft: "rgba(204,213,229,.2)" }, ["فضي", "silver"]);
add({ label: "تركواز", color: "#5ed8ca", soft: "rgba(94,216,202,.2)" }, ["تركواز", "turquoise", "teal"]);
add({ label: "رمادي", color: "#aab4c7", soft: "rgba(170,180,199,.2)" }, ["رمادي", "رصاصي", "gray", "grey"]);
add({ label: "نبيتي", color: "#d8789b", soft: "rgba(216,120,155,.2)" }, ["نبيتي", "burgundy", "maroon"]);
add({ label: "بني", color: "#c9936f", soft: "rgba(201,147,111,.2)" }, ["بني", "brown"]);
add({ label: "بيج", color: "#ddc9a2", soft: "rgba(221,201,162,.2)" }, ["بيج", "beige"]);

export function getThemeForColor(value: string): CelebrationTheme | null {
  return themes[normalizeColor(value)] ?? null;
}
