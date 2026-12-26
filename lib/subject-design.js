// Every subject has its own colours; its picture is in components/subject-icon.js.
// words: what a parent may type, in English or German. The first match counts.
// tile: colours behind the picture. edge: the coloured line of a box or sheet.
const DESIGNS = [
  { kind: "sport", words: /sport|physical education|^pe$/i, tile: "bg-orange-100 text-orange-700", edge: "bg-orange-400" },
  { kind: "math", words: /math/i, tile: "bg-sky-100 text-sky-700", edge: "bg-sky-500" },
  { kind: "german", words: /german|deutsch/i, tile: "bg-yellow-100 text-yellow-800", edge: "bg-yellow-400" },
  { kind: "english", words: /engli/i, tile: "bg-blue-100 text-blue-800", edge: "bg-blue-800" },
  { kind: "french", words: /french|franz/i, tile: "bg-indigo-100 text-indigo-700", edge: "bg-indigo-400" },
  { kind: "spanish", words: /spani/i, tile: "bg-red-100 text-red-700", edge: "bg-red-500" },
  { kind: "italian", words: /itali/i, tile: "bg-green-100 text-green-700", edge: "bg-green-700" },
  { kind: "latin", words: /latin|latein/i, tile: "bg-stone-200 text-stone-700", edge: "bg-stone-500" },
  { kind: "biology", words: /biolog/i, tile: "bg-emerald-100 text-emerald-700", edge: "bg-emerald-500" },
  { kind: "chemistry", words: /chem/i, tile: "bg-purple-100 text-purple-700", edge: "bg-purple-500" },
  { kind: "physics", words: /physi[ck]/i, tile: "bg-rose-100 text-rose-700", edge: "bg-rose-400" },
  { kind: "geography", words: /geogra|erdkunde/i, tile: "bg-teal-100 text-teal-700", edge: "bg-teal-500" },
  { kind: "history", words: /histor|geschichte/i, tile: "bg-amber-200 text-amber-900", edge: "bg-amber-800" },
  { kind: "science", words: /science|sachunterricht/i, tile: "bg-lime-100 text-lime-800", edge: "bg-lime-500" },
  { kind: "music", words: /musi[ck]/i, tile: "bg-pink-100 text-pink-700", edge: "bg-pink-400" },
  { kind: "art", words: /^arts?$|kunst/i, tile: "bg-fuchsia-100 text-fuchsia-700", edge: "bg-fuchsia-500" },
];
const OTHER = { kind: "other", tile: "bg-slate-100 text-slate-700", edge: "bg-slate-400" };

export const SUBJECT_KINDS = [...DESIGNS, OTHER].map(({ kind }) => kind);

export function subjectDesign(subject) {
  return DESIGNS.find(({ words }) => words.test(subject)) ?? OTHER;
}
