// =============================================================================
// tessitures.ts : les étendues de chaque voix et leur vérification
// =============================================================================
//
// Pour chaque voix, deux zones :
//   - la zone de CONFORT : là où un choriste amateur chante sans effort ;
//   - les LIMITES : on peut y aller ponctuellement, mais pas y rester.
// En dehors des limites, la note est considérée comme hors tessiture.
//
// [CHOIX À REVOIR] Ces valeurs sont des estimations prudentes pour un chœur
// amateur, inspirées des manuels d'harmonie courants. Elles varient d'un chœur
// à l'autre : ajustez-les à votre pupitre. Toutes les notes sont en hauteur
// RÉELLE (le ténor, écrit en clé de sol octaviée, sonne une octave plus bas
// que ce qui est écrit : ici on parle de ce qui sonne).

// `import` récupère ce qu'un autre fichier a exporté.
// Notez le ".js" : on importe le fichier tel qu'il existera APRÈS compilation,
// car c'est le navigateur qui suivra ce chemin. C'est une particularité un peu
// déroutante de TypeScript quand on vise directement le navigateur.
// `type` devant le nom indique qu'on importe seulement un type (effacé à la
// compilation), pas une valeur.
import { type Voix } from "./notes.js";

export interface Tessiture {
  nom: string; // nom affiché, ex. "Soprano"
  min: number; // limite basse (MIDI)
  max: number; // limite haute (MIDI)
  confortMin: number;
  confortMax: number;
}

// `Record<Voix, Tessiture>` : un objet qui a OBLIGATOIREMENT une entrée pour
// chacune des quatre voix. Si on oublie "T", le compilateur proteste.
// Rappel : 60 = do3 (do central). Commentaires en notation française.
export const TESSITURES: Record<Voix, Tessiture> = {
  S: { nom: "Soprano", min: 60, max: 81, confortMin: 64, confortMax: 77 }, // do3–la4, confort mi3–fa4
  A: { nom: "Alto", min: 53, max: 74, confortMin: 57, confortMax: 72 }, //    fa2–ré4, confort la2–do4
  T: { nom: "Ténor", min: 48, max: 69, confortMin: 50, confortMax: 65 }, //   do2–la3, confort ré2–fa3
  B: { nom: "Basse", min: 40, max: 62, confortMin: 43, confortMax: 60 }, //   mi1–ré3, confort sol1–do3
};

// Les trois verdicts possibles pour une note.
export type Zone = "confort" | "limite" | "hors";

export function zoneDeLaNote(voix: Voix, midi: number): Zone {
  // On lit l'objet `TESSITURES` avec la clé `voix`, comme un dictionnaire.
  const t = TESSITURES[voix];
  if (midi < t.min || midi > t.max) return "hors"; // `||` = `or` en Python
  if (midi < t.confortMin || midi > t.confortMax) return "limite";
  return "confort";
}
