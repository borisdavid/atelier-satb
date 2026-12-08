// =============================================================================
// notes.ts : lire et écrire des noms de notes
// =============================================================================
//
// Ce fichier transforme du texte comme "sol3" ou "G4" en un nombre MIDI,
// et fait l'inverse pour l'affichage.
//
// Pourquoi un nombre ? Parce qu'avec des nombres, tout devient de l'arithmétique :
// un intervalle, c'est une soustraction ; « monter », c'est « le nombre grandit ».
// En MIDI, chaque demi-ton vaut 1. Le do central vaut 60.
//
//   do3 (français) = C4 (anglais) = 60     <- le do central
//   ré3            = D4           = 62
//   do4            = C5           = 72     <- une octave plus haut = +12
//
// CONVENTION D'OCTAVE (important) : en France, le do central s'appelle do3.
// Dans les logiciels anglo-saxons (MuseScore en anglais, etc.), il s'appelle C4.
// Ce fichier accepte les deux écritures, et sait les distinguer :
//   - un nom en syllabe (do, ré, mi...) suit la convention française ;
//   - une lettre (C, D, E...) suit la convention anglaise.
//
// -----------------------------------------------------------------------------
// TypeScript, premier contact
// -----------------------------------------------------------------------------
// TypeScript = JavaScript + des types vérifiés AVANT l'exécution, par le
// compilateur `tsc`. Le navigateur, lui, ne comprend que JavaScript : `tsc`
// enlève les types et produit des fichiers .js (dans le dossier dist/).
// C'est un peu comme Python avec des annotations de type et mypy, sauf que
// la vérification est obligatoire pour construire le projet. Comme en Go,
// une erreur de type empêche la compilation.
// Une liste constante des voix, de la plus aiguë à la plus grave.
// `readonly Voix[]` : un tableau de Voix qu'on n'a pas le droit de modifier.
// `as const` fige les valeurs. On s'en sert pour parcourir les voix dans l'ordre.
export const VOIX = ["S", "A", "T", "B"];
// Position de chaque note dans l'octave, en demi-tons à partir de do.
// `Record<string, number>` = un dictionnaire dont les clés sont des chaînes et
// les valeurs des nombres (comme `map[string]int` en Go ou `dict[str, int]`).
const SYLLABES = {
    do: 0, re: 2, "ré": 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11,
};
const LETTRES = {
    c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11,
};
// Altérations acceptées et leur effet en demi-tons.
const ALTERATIONS = {
    "": 0, "#": 1, "♯": 1, b: -1, "♭": -1,
};
// Expressions régulières (comme le module `re` de Python ou `regexp` de Go).
// Elles s'écrivent entre deux barres obliques. Le `i` final = insensible à la casse.
//   ^             début du mot
//   (do|re|...)   le nom de la note (groupe 1)
//   (#|♯|b|♭)?    une altération facultative (groupe 2)
//   (-?\d)        l'octave, éventuellement négative (groupe 3)
//   $             fin du mot
const RE_SYLLABE = /^(do|ré|re|mi|fa|sol|la|si)(#|♯|b|♭)?(-?\d)$/i;
const RE_LETTRE = /^([a-g])(#|♯|b|♭)?(-?\d)$/i;
// Une fonction exportée. La syntaxe est `function nom(param: Type): TypeRetour`.
// En Go ce serait `func LireNote(mot string) Lecture`.
export function lireNote(mot) {
    // `const` déclare une variable qu'on ne réaffectera pas (préférez-le).
    // `let` déclare une variable qu'on pourra réaffecter. N'utilisez jamais `var`.
    const propre = mot.trim();
    // `===` compare sans conversion automatique. En JS, `==` fait des
    // conversions surprenantes (0 == "" est vrai !). Utilisez toujours `===`.
    if (propre === "-" || propre === "_") {
        return { genre: "silence" };
    }
    // Essai 1 : syllabe française. `.exec` renvoie le tableau des groupes,
    // ou `null` si ça ne correspond pas.
    let m = RE_SYLLABE.exec(propre);
    if (m !== null) {
        // m[0] = le mot entier, m[1] = nom, m[2] = altération, m[3] = octave.
        // `?? ""` veut dire « si c'est undefined ou null, prendre "" à la place ».
        // C'est l'opérateur de « coalescence ». Ici, m[2] est undefined quand il
        // n'y a pas d'altération.
        const nom = m[1].toLowerCase();
        const alteration = ALTERATIONS[m[2] ?? ""];
        const octave = Number(m[3]); // conversion texte -> nombre, comme int() en Python
        // Convention française : do3 = 60, donc midi = (octave + 2) * 12 + position.
        const midi = (octave + 2) * 12 + SYLLABES[nom] + alteration;
        return { genre: "note", note: { midi, texte: propre } };
        // Remarque : `{ midi, texte: propre }` est un raccourci pour
        // `{ midi: midi, texte: propre }` (quand le nom du champ = nom de la variable).
    }
    // Essai 2 : lettre anglaise.
    m = RE_LETTRE.exec(propre);
    if (m !== null) {
        const lettre = m[1].toLowerCase();
        const alteration = ALTERATIONS[m[2] ?? ""];
        const octave = Number(m[3]);
        // Convention anglaise : C4 = 60, donc midi = (octave + 1) * 12 + position.
        const midi = (octave + 1) * 12 + LETTRES[lettre] + alteration;
        return { genre: "note", note: { midi, texte: propre } };
    }
    // Les « template strings » s'écrivent entre accents graves ` ` et
    // insèrent des valeurs avec ${...}. Comme les f-strings Python : f"...{x}...".
    return {
        genre: "erreur",
        message: `« ${propre} » n'est pas une note reconnue (exemples : sol3, fa#2, sib3, G4).`,
    };
}
// Noms affichés pour les 12 demi-tons, en deux versions : avec dièses (pour
// les tonalités à dièses comme sol ou ré majeur) et avec bémols (pour fa
// majeur, qui a un si bémol). C'est la tonalité qui décide : voir harmonie.ts.
const NOMS_DIESES = [
    "do", "do#", "ré", "ré#", "mi", "fa", "fa#", "sol", "sol#", "la", "la#", "si",
];
const NOMS_BEMOLS = [
    "do", "réb", "ré", "mib", "mi", "fa", "solb", "sol", "lab", "la", "sib", "si",
];
// Nom d'une classe de hauteur (0 à 11) sans octave : 10 -> "la#" ou "sib".
// `bemols = false` : paramètre avec valeur par défaut, comme en Python.
// Si on appelle nomDeClasse(10), bemols vaut false.
export function nomDeClasse(classe, bemols = false) {
    const position = ((classe % 12) + 12) % 12;
    return (bemols ? NOMS_BEMOLS : NOMS_DIESES)[position];
}
// Nombre MIDI -> nom français, convention do3 = do central.
export function nomFrancais(midi, bemols = false) {
    // `%` en JS peut donner un résultat négatif (comme en Go, contrairement à
    // Python). nomDeClasse s'occupe de ramener entre 0 et 11.
    const octave = Math.floor(midi / 12) - 2;
    return `${nomDeClasse(midi, bemols)}${octave}`;
}
// Découpe une ligne de saisie en mots, en acceptant espaces, virgules et
// barres de mesure "|" comme séparateurs. Les "|" sont simplement ignorés :
// ils aident l'œil de l'utilisateur, pas le programme.
//
// `string[]` = un tableau de chaînes (`[]string` en Go, `list[str]` en Python).
// `.split(/[\s,|]+/)` coupe sur une expression régulière.
// `.filter(...)` garde les éléments pour lesquels la fonction renvoie vrai.
// `(mot) => mot !== ""` est une « fonction fléchée » : une petite fonction
// anonyme, comme `lambda mot: mot != ""` en Python.
export function decouper(ligne) {
    return ligne.split(/[\s,|]+/).filter((mot) => mot !== "");
}
//# sourceMappingURL=notes.js.map