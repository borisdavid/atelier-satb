// =============================================================================
// harmonie.ts : tonalités, accords, et l'art de placer les quatre voix
// =============================================================================
//
// C'est le « cerveau musical » de l'application. Il sait :
//   1. quels accords existent dans une tonalité (I, II, IV, V, VI...) ;
//   2. quels accords contiennent une note de mélodie donnée ;
//   3. quels enchaînements d'accords sonnent naturellement ;
//   4. comment répartir un accord entre soprano, alto, ténor et basse
//      (une « disposition »), et laquelle est la meilleure après l'accord
//      précédent ;
//   5. trouver le meilleur arrangement complet d'une mélodie.
//
// Le point 4 est exactement ce que fait un arrangeur : pour chaque accord, il
// essaie les placements possibles et garde celui qui bouge le moins et ne
// commet pas de faute. Ici, on attribue un « coût » (des points de pénalité)
// à chaque placement : plus il est bas, meilleur est le placement.
//
// [CHOIX À REVOIR] Seules les tonalités MAJEURES sont gérées pour l'instant,
// et seulement les accords de trois sons (pas de septièmes).
import { VOIX, nomDeClasse, nomFrancais } from "./notes.js";
import { TESSITURES, zoneDeLaNote } from "./tessitures.js";
import { analyser } from "./analyse.js";
export const TONALITES = {
    do: { id: "do", nom: "do majeur", tonique: 0, bemols: false },
    sol: { id: "sol", nom: "sol majeur", tonique: 7, bemols: false },
    re: { id: "re", nom: "ré majeur", tonique: 2, bemols: false },
    fa: { id: "fa", nom: "fa majeur", tonique: 5, bemols: true },
};
// Écarts en demi-tons de chaque degré de la gamme majeure par rapport à la
// tonique : do ré mi fa sol la si = 0 2 4 5 7 9 11.
const GAMME_MAJEURE = [0, 2, 4, 5, 7, 9, 11];
// Chiffres romains, la notation universelle des accords par degré.
// Les accords mineurs s'écrivent parfois en minuscules (ii, vi) ; on garde
// les majuscules, plus courantes en France.
export const CHIFFRES = {
    1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII",
};
// Le nom traditionnel (la « fonction ») de chaque degré.
export const FONCTIONS = {
    1: "tonique",
    2: "sus-tonique",
    3: "médiante",
    4: "sous-dominante",
    5: "dominante",
    6: "sus-dominante",
    7: "sensible",
};
// Les accords proposés aux débutants, dans l'ordre d'importance.
// `readonly Degre[]` : un tableau qu'on ne peut pas modifier par erreur.
export const DEGRES_USUELS = [1, 4, 5, 6, 2];
// Classe de hauteur (0 à 11) d'un degré dans une tonalité.
export function classeDuDegre(t, d) {
    // `d` peut dépasser 7 (on empile des tierces : 5 + 4 = 9 -> degré 2).
    // On ramène donc à 1..7 avec un modulo.
    const indice = (((d - 1) % 7) + 7) % 7;
    return (t.tonique + GAMME_MAJEURE[indice]) % 12;
}
// La note sensible : le 7e degré, un demi-ton sous la tonique.
// Elle « veut » monter vers la tonique ; on ne la double jamais.
export function sensible(t) {
    return classeDuDegre(t, 7);
}
// Construit l'accord de trois sons sur un degré : on empile deux tierces
// en sautant une note de la gamme à chaque fois (degrés d, d+2, d+4).
export function accordSur(t, d) {
    return {
        degre: d,
        fondamentale: classeDuDegre(t, d),
        tierce: classeDuDegre(t, d + 2),
        quinte: classeDuDegre(t, d + 4),
    };
}
// Nom lisible : "fa majeur", "ré mineur", "mi diminué".
export function nomAccord(t, d) {
    const a = accordSur(t, d);
    const tierce = (a.tierce - a.fondamentale + 12) % 12; // 4 = majeure, 3 = mineure
    const quinte = (a.quinte - a.fondamentale + 12) % 12; // 7 = juste, 6 = diminuée
    const qualite = quinte === 6 ? "diminué" : tierce === 4 ? "majeur" : "mineur";
    return `${nomDeClasse(a.fondamentale, t.bemols)} ${qualite}`;
}
// Les trois notes de l'accord, en texte : "fa – la – do".
export function notesAccord(t, d) {
    const a = accordSur(t, d);
    return [a.fondamentale, a.tierce, a.quinte].map((c) => nomDeClasse(c, t.bemols)).join(" – ");
}
// Quel rôle joue la classe de hauteur `c` dans l'accord ? null si absente.
export function roleDans(a, c) {
    const x = ((c % 12) + 12) % 12;
    if (x === a.fondamentale)
        return "fondamentale";
    if (x === a.tierce)
        return "tierce";
    if (x === a.quinte)
        return "quinte";
    return null;
}
// Tous les accords (parmi `degres`) qui contiennent la note de mélodie.
// C'est LA question qu'on se pose devant chaque note : « quels accords
// sont possibles ici ? ».
export function accordsContenant(t, midi, degres = DEGRES_USUELS) {
    const resultat = [];
    for (const d of degres) {
        const role = roleDans(accordSur(t, d), midi);
        if (role !== null)
            resultat.push({ degre: d, role });
    }
    return resultat;
}
// -----------------------------------------------------------------------------
// 3. Enchaînements d'accords
// -----------------------------------------------------------------------------
// Après chaque accord, certains accords « coulent » naturellement. Ce tableau
// résume l'usage classique (et de la plupart des chansons) : la musique tend
// vers la dominante (V), qui tend vers la tonique (I).
export const SUITES_NATURELLES = {
    1: [4, 5, 6, 2, 1],
    2: [5, 7],
    3: [6, 4],
    4: [5, 1, 2, 4],
    5: [1, 6, 5],
    6: [2, 4, 5],
    7: [1],
};
export function placeDans(i, longueur) {
    if (i === 0)
        return "debut";
    if (i === longueur - 1)
        return "derniere";
    if (i === longueur - 2)
        return "avant-derniere";
    return "milieu";
}
// Juge le choix de l'accord `d`, sachant l'accord précédent et la place.
// `precedent: Degre | null` : null quand c'est le premier accord.
export function conseilAccord(precedent, d, place) {
    const c = CHIFFRES;
    if (place === "derniere") {
        return d === 1
            ? { qualite: "bon", texte: "Finir sur I donne une vraie conclusion : on est « rentré à la maison »." }
            : { qualite: "faible", texte: `Finir sur ${c[d]} laisse la phrase en suspens. Pour conclure, on finit presque toujours sur I.` };
    }
    if (place === "debut" && precedent === null) {
        return d === 1
            ? { qualite: "bon", texte: "Commencer sur I installe la tonalité dès le départ." }
            : { qualite: "possible", texte: `Commencer sur ${c[d]} est possible, mais I installe mieux la tonalité.` };
    }
    if (place === "avant-derniere" && d === 5) {
        return { qualite: "bon", texte: "V juste avant la fin prépare la cadence parfaite V → I, la plus conclusive." };
    }
    if (precedent === null)
        return { qualite: "possible", texte: "" };
    if (precedent === d) {
        return { qualite: "possible", texte: `Garder ${c[d]} : simple et stable, mais l'harmonie n'avance pas. À utiliser quand la mélodie répète une note ou au début.` };
    }
    if (precedent === 5 && d === 4) {
        return { qualite: "faible", texte: "V → IV est un enchaînement « à reculons » : la dominante veut aller vers I (ou VI), pas revenir à IV." };
    }
    if (SUITES_NATURELLES[precedent].includes(d)) {
        return { qualite: "bon", texte: `${c[precedent]} → ${c[d]} est un enchaînement naturel.` };
    }
    return { qualite: "possible", texte: `${c[precedent]} → ${c[d]} est moins habituel. Ce n'est pas faux, mais vérifiez à l'écoute.` };
}
// Toutes les notes MIDI d'une voix qui appartiennent à l'accord, dans les
// limites de sa tessiture.
function notesPossibles(v, a) {
    const t = TESSITURES[v];
    const notes = [];
    for (let m = t.min; m <= t.max; m++) {
        if (roleDans(a, m) !== null)
            notes.push(m);
    }
    return notes;
}
// Les notes de basse possibles pour un accord, de la plus grave à la plus aiguë.
export function bassesPossibles(a, renversements = false) {
    return notesPossibles("B", a).filter((m) => {
        const r = roleDans(a, m);
        return r === "fondamentale" || (renversements && r === "tierce");
    });
}
// Énumère TOUTES les dispositions correctes d'un accord sous une note de
// soprano donnée. Règles strictes (une disposition qui les viole est exclue) :
//   - chaque voix dans sa tessiture, chaque note dans l'accord ;
//   - S > A > T > B (pas de croisement ni d'unisson) ;
//   - pas plus d'une octave entre S et A, ni entre A et T ;
//   - la fondamentale et la tierce sont présentes ;
//   - si la quinte manque, la fondamentale est triplée ;
//   - la sensible n'est jamais doublée.
export function dispositions(t, a, soprano, opt = {}) {
    if (roleDans(a, soprano) === null)
        return [];
    const resultat = [];
    const basses = opt.basse !== undefined ? [opt.basse] : bassesPossibles(a, opt.renversements ?? false);
    for (const B of basses) {
        for (const T of notesPossibles("T", a)) {
            if (T <= B)
                continue;
            for (const A of notesPossibles("A", a)) {
                if (A <= T || A >= soprano)
                    continue;
                if (soprano - A > 12 || A - T > 12)
                    continue;
                const d = { S: soprano, A, T, B };
                if (estComplete(t, a, d))
                    resultat.push(d);
            }
        }
    }
    return resultat;
}
// Compte combien de voix chantent chaque rôle de l'accord.
export function compterRoles(a, d) {
    const compte = { fondamentale: 0, tierce: 0, quinte: 0 };
    for (const v of VOIX) {
        const r = roleDans(a, d[v]);
        if (r !== null)
            compte[r]++;
    }
    return compte;
}
function estComplete(t, a, d) {
    const n = compterRoles(a, d);
    if (n.fondamentale === 0 || n.tierce === 0)
        return false;
    if (n.quinte === 0 && n.fondamentale < 3)
        return false;
    const nbSensibles = VOIX.filter((v) => d[v] % 12 === sensible(t)).length;
    return nbSensibles <= 1;
}
// Transforme une suite de dispositions en grille (le format d'analyse.ts).
export function grilleDe(suite) {
    return {
        S: suite.map((d) => d.S),
        A: suite.map((d) => d.A),
        T: suite.map((d) => d.T),
        B: suite.map((d) => d.B),
    };
}
// Évalue une disposition, seule (prec === null) ou après la précédente.
export function evaluer(t, a, d, prec) {
    const pour = [];
    const contre = [];
    let cout = 0;
    const nom = (m) => nomFrancais(m, t.bemols);
    // --- Qualités de l'accord lui-même ---
    const n = compterRoles(a, d);
    if (n.fondamentale >= 2 && n.quinte >= 1)
        pour.push("fondamentale doublée : l'accord sonne plein et stable");
    if (n.tierce >= 2) {
        cout += 6;
        contre.push("tierce doublée : l'accord sonne moins équilibré");
    }
    if (n.quinte === 0) {
        cout += 3;
        contre.push("quinte omise (fondamentale triplée)");
    }
    if (roleDans(a, d.B) !== "fondamentale") {
        cout += 2;
        contre.push("basse sur la tierce (premier renversement) : plus léger, moins stable");
    }
    for (const v of ["A", "T", "B"]) {
        // `as const` ici fige le tableau en ["A", "T", "B"] avec des types
        // littéraux, pour que `v` soit bien du type Voix et pas juste string.
        if (zoneDeLaNote(v, d[v]) !== "confort") {
            cout += 3;
            contre.push(`${TESSITURES[v].nom.toLowerCase()} hors de sa zone de confort (${nom(d[v])})`);
        }
    }
    let problemes = [];
    if (prec !== null) {
        const p = prec.disposition;
        // --- Fautes d'enchaînement, détectées par analyse.ts ---
        problemes = analyser(grilleDe([p, d]), t.bemols).filter((x) => x.accords.length === 2);
        for (const x of problemes) {
            cout += x.gravite === "erreur" ? 100 : 20;
            contre.push(`${x.regle.toLowerCase()} (${x.voix.join("/")})`);
        }
        // --- Notes communes et mouvement des voix intérieures ---
        for (const v of ["A", "T"]) {
            const ecart = Math.abs(d[v] - p[v]);
            if (ecart === 0)
                pour.push(`${TESSITURES[v].nom.toLowerCase()} garde ${nom(d[v])} (note commune)`);
            else if (ecart <= 2)
                pour.push(`${TESSITURES[v].nom.toLowerCase()} avance par degré conjoint`);
            cout += ecart;
            if (ecart > 4) {
                cout += (ecart - 4) * 2;
                contre.push(`${TESSITURES[v].nom.toLowerCase()} saute de ${ecart} demi-tons`);
            }
        }
        cout += Math.abs(d.B - p.B) * 0.25;
        for (const v of ["A", "T", "B"]) {
            if (Math.abs(d[v] - p[v]) === 6) {
                cout += 12;
                contre.push(`${TESSITURES[v].nom.toLowerCase()} : saut de triton, difficile à chanter`);
            }
        }
        // --- La sensible doit monter à la tonique (V → I ou V → VI) ---
        const dominante = prec.accord.degre === 5 || prec.accord.degre === 7;
        if (dominante && (a.degre === 1 || a.degre === 6)) {
            for (const v of ["A", "T"]) {
                if (p[v] % 12 === sensible(t) && d[v] !== p[v] + 1) {
                    cout += 4;
                    contre.push(`la sensible (${TESSITURES[v].nom.toLowerCase()}) ne monte pas vers la tonique`);
                }
                if (p[v] % 12 === sensible(t) && d[v] === p[v] + 1) {
                    pour.push(`la sensible monte vers la tonique (${TESSITURES[v].nom.toLowerCase()})`);
                }
            }
        }
    }
    return { disposition: d, cout, pour, contre, problemes };
}
// Classe toutes les dispositions possibles, de la meilleure à la pire.
export function classerDispositions(t, a, soprano, prec, opt = {}) {
    return dispositions(t, a, soprano, opt)
        .map((d) => evaluer(t, a, d, prec))
        .sort((x, y) => x.cout - y.cout);
}
// -----------------------------------------------------------------------------
// 5. Le meilleur arrangement complet d'une mélodie
// -----------------------------------------------------------------------------
// On pourrait choisir, accord après accord, la meilleure solution locale.
// Mais un bon choix maintenant peut forcer un mauvais choix plus tard. On
// utilise donc la « programmation dynamique » (algorithme de Viterbi) :
// pour chaque note de la mélodie et chaque candidat possible (un accord ET
// une disposition), on retient le meilleur chemin qui y mène depuis le début.
// À la fin, on remonte le meilleur chemin. C'est la même idée que le calcul
// d'un plus court chemin sur une carte.
// Points de pénalité selon le jugement porté sur le choix d'accord.
const COUT_CONSEIL = { bon: 0, possible: 6, faible: 25 };
// `degresImposes` : pour chaque note, un degré imposé, ou null pour laisser
// l'algorithme choisir. Sans ce paramètre, il choisit tout.
export function meilleurArrangement(t, melodie, degresImposes = [], opt = {}) {
    const etapes = [];
    for (let i = 0; i < melodie.length; i++) {
        const impose = degresImposes[i] ?? null;
        const degres = impose !== null ? [impose] : accordsContenant(t, melodie[i]).map((x) => x.degre);
        // `flatMap` : comme `map`, puis aplatit d'un niveau. Pour chaque degré on
        // obtient une liste de dispositions ; on veut une seule liste de candidats.
        const candidats = degres.flatMap((d) => dispositions(t, accordSur(t, d), melodie[i], opt).map((disposition) => ({ degre: d, disposition })));
        if (candidats.length === 0)
            return null; // impossible avec ces accords
        const place = placeDans(i, melodie.length);
        const total = [];
        const origine = [];
        for (const c of candidats) {
            const a = accordSur(t, c.degre);
            if (i === 0) {
                const conseil = conseilAccord(null, c.degre, place);
                total.push(evaluer(t, a, c.disposition, null).cout + COUT_CONSEIL[conseil.qualite]);
                origine.push(-1);
                continue;
            }
            const precedente = etapes[i - 1];
            let meilleur = Infinity; // `Infinity` : un nombre plus grand que tous les autres
            let indice = -1;
            precedente.candidats.forEach((p, k) => {
                const conseil = conseilAccord(p.degre, c.degre, place);
                const prec = { accord: accordSur(t, p.degre), disposition: p.disposition };
                const cout = precedente.total[k] + COUT_CONSEIL[conseil.qualite] + evaluer(t, a, c.disposition, prec).cout;
                if (cout < meilleur) {
                    meilleur = cout;
                    indice = k;
                }
            });
            total.push(meilleur);
            origine.push(indice);
        }
        etapes.push({ candidats, total, origine });
    }
    // Remonter le chemin depuis le meilleur candidat final.
    const derniere = etapes[etapes.length - 1];
    let k = derniere.total.indexOf(Math.min(...derniere.total));
    const chemin = [];
    for (let i = etapes.length - 1; i >= 0; i--) {
        chemin.unshift(etapes[i].candidats[k]); // `unshift` ajoute au DÉBUT du tableau
        k = etapes[i].origine[k];
    }
    return chemin;
}
//# sourceMappingURL=harmonie.js.map