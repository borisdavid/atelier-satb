// =============================================================================
// melodies.ts : les mélodies d'entraînement
// =============================================================================
//
// Des airs connus, du domaine public, du plus simple au plus riche.
// Les notes sont écrites en notation française (do3 = do central), au
// registre du soprano. Le lien vers un arrangement commenté (s'il existe)
// permet de comparer son travail à un modèle après l'exercice.
import { decouper, lireNote } from "./notes.js";
export const MELODIES = [
    {
        id: "cadence",
        titre: "Première cadence (4 notes)",
        tonalite: "do",
        notes: "mi4 fa4 ré4 do4",
        niveau: "Pour commencer",
        conseil: "Quatre notes, quatre accords : I, IV, V, I. C'est l'enchaînement de base de la musique tonale. Faites-le une fois en suivant les conseils, puis une seconde fois seul.",
    },
    {
        id: "clair-de-lune",
        titre: "Au clair de la lune",
        tonalite: "do",
        notes: "do4 do4 do4 ré4 mi4 ré4 do4 mi4 ré4 ré4 do4",
        niveau: "Deux accords suffisent",
        conseil: "Toute cette mélodie peut s'harmoniser avec I et V. Essayez d'abord ainsi, puis cherchez où placer un IV ou un VI pour varier.",
        arrangement: "clair-de-lune",
    },
    {
        id: "frere-jacques",
        titre: "Frère Jacques (début)",
        tonalite: "fa",
        notes: "fa3 sol3 la3 fa3 fa3 sol3 la3 fa3 la3 sib3 do4 la3 sib3 do4",
        niveau: "I, IV et V",
        conseil: "La mélodie monte par degrés : un bon exercice pour garder les notes communes dans les voix intérieures.",
    },
    {
        id: "ah-vous-dirai-je",
        titre: "Ah ! vous dirai-je, maman",
        tonalite: "fa",
        notes: "fa3 fa3 do4 do4 ré4 ré4 do4 sib3 sib3 la3 la3 sol3 sol3 fa3",
        niveau: "Avec II et VI",
        conseil: "Les notes répétées sont l'occasion de changer d'accord sous une même note. Essayez II avant V pour la cadence finale.",
        arrangement: "ah-vous-dirai-je",
    },
    {
        id: "ode-joie",
        titre: "Ode à la joie (Beethoven), 2e phrase",
        tonalite: "sol",
        notes: "si3 si3 do4 ré4 ré4 do4 si3 la3 sol3 sol3 la3 si3 la3 sol3 sol3",
        niveau: "Une phrase complète",
        conseil: "Repérez d'abord la cadence finale (la3 – sol3 : V puis I), puis remplissez le reste.",
        arrangement: "ode-joie",
    },
];
// Transforme le texte d'une mélodie en nombres MIDI. Renvoie null si un mot
// n'est pas une note (les silences ne sont pas acceptés dans l'exercice).
export function notesMidi(texte) {
    const resultat = [];
    for (const mot of decouper(texte)) {
        const r = lireNote(mot);
        if (r.genre !== "note")
            return null;
        resultat.push(r.note.midi);
    }
    return resultat;
}
//# sourceMappingURL=melodies.js.map