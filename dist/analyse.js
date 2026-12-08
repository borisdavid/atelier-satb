// =============================================================================
// analyse.ts : les règles d'écriture à quatre voix
// =============================================================================
//
// On reçoit une « grille » : pour chaque voix, la suite de ses notes, accord
// par accord. L'accord n°1 est formé de la 1re note de chaque voix, etc.
//
// [CHOIX À REVOIR] Cette première version ignore le rythme : elle suppose une
// écriture « note contre note » (homorythmique), comme dans les exercices
// d'harmonie et beaucoup de chorals. Pour des voix qui bougent indépendamment,
// il faudra connaître les durées ; ce sera l'étape d'après (fichiers MusicXML).
//
// Règles vérifiées (les classiques des manuels d'harmonie) :
//   1. tessiture de chaque note                       (tessitures.ts)
//   2. quintes et octaves parallèles, entre toutes les paires de voix
//   3. quintes et octaves par mouvement contraire     (avertissement)
//   4. quintes et octaves directes (« cachées ») entre soprano et basse
//   5. croisement de voix (l'alto passe sous le ténor, etc.)
//   6. écart de plus d'une octave entre S–A ou A–T    (avertissement)
//   7. saut de plus d'une octave dans une voix        (avertissement)
import { VOIX, nomFrancais } from "./notes.js";
import { TESSITURES, zoneDeLaNote } from "./tessitures.js";
// Nombre d'accords = longueur de la voix la plus longue.
// `Math.max(...tableau)` : les trois points « étalent » le tableau en
// arguments séparés, comme `max(*liste)` en Python.
// `.map(fn)` applique fn à chaque élément et renvoie un nouveau tableau,
// comme `[fn(x) for x in liste]`.
export function nombreAccords(g) {
    return Math.max(0, ...VOIX.map((v) => g[v].length));
}
// Lit une note de la grille sans planter si la case n'existe pas.
// `?? null` : si g[v][i] est undefined (case au-delà de la fin), on rend null.
function note(g, v, i) {
    return g[v][i] ?? null;
}
// Classe d'intervalle « réduite à l'octave » entre deux notes :
// 0 = unisson/octave, 7 = quinte juste. On prend toujours aiguë - grave.
function intervalleReduit(aigu, grave) {
    return (((aigu - grave) % 12) + 12) % 12;
}
// Renvoie "quinte", "octave" ou null selon l'intervalle.
// Le type de retour `"quinte" | "octave" | null` documente exactement les
// résultats possibles, sans commentaire à maintenir.
function consonanceParfaite(aigu, grave) {
    const r = intervalleReduit(aigu, grave);
    if (r === 7)
        return "quinte";
    if (r === 0)
        return "octave"; // l'unisson est compté comme une octave
    return null;
}
// Signe d'un mouvement : -1 descend, 0 reste, +1 monte. `Math.sign` fait ça.
function sens(avant, apres) {
    return Math.sign(apres - avant);
}
// -----------------------------------------------------------------------------
// La fonction principale : elle renvoie la liste de tous les problèmes trouvés.
// -----------------------------------------------------------------------------
// `bemols` : afficher les notes avec des bémols (sib) plutôt que des dièses (la#).
export function analyser(g, bemols = false) {
    // Un tableau vide typé. `push` ajoute à la fin (comme `append`).
    const problemes = [];
    const n = nombreAccords(g);
    // --- Longueurs différentes : sans doute un oubli de saisie -----------------
    const longueurs = VOIX.map((v) => g[v].length);
    // `new Set(...)` : un ensemble (valeurs uniques), comme `set()` en Python.
    if (new Set(longueurs).size > 1) {
        problemes.push({
            gravite: "attention",
            accords: [],
            voix: [],
            regle: "Nombre de notes différent",
            detail: "Les voix n'ont pas le même nombre de notes : " +
                VOIX.map((v) => `${v} ${g[v].length}`).join(", ") +
                ". Les accords incomplets sont ignorés pour les règles d'enchaînement.",
        });
    }
    // --- 1. Tessitures ---------------------------------------------------------
    // `for (const v of VOIX)` parcourt les valeurs du tableau,
    // comme `for v in VOIX:` en Python ou `for _, v := range VOIX` en Go.
    // Attention : `for (... in ...)` existe aussi mais parcourt les CLÉS. Préférez `of`.
    for (const v of VOIX) {
        for (let i = 0; i < g[v].length; i++) {
            const m = note(g, v, i);
            if (m === null)
                continue;
            const zone = zoneDeLaNote(v, m);
            if (zone === "confort")
                continue;
            const t = TESSITURES[v];
            problemes.push({
                gravite: zone === "hors" ? "erreur" : "attention",
                // ↑ l'opérateur ternaire `condition ? siVrai : siFaux`,
                //   comme `siVrai if condition else siFaux` en Python.
                accords: [i + 1],
                voix: [v],
                regle: zone === "hors" ? "Hors tessiture" : "Note extrême",
                detail: zone === "hors"
                    ? `${t.nom} : ${nomFrancais(m, bemols)} sort des limites (${nomFrancais(t.min, bemols)}–${nomFrancais(t.max, bemols)}).`
                    : `${t.nom} : ${nomFrancais(m, bemols)} est chantable mais hors de la zone de confort (${nomFrancais(t.confortMin, bemols)}–${nomFrancais(t.confortMax, bemols)}).`,
            });
        }
    }
    // --- 5 et 6. Règles à l'intérieur de chaque accord ------------------------
    for (let i = 0; i < n; i++) {
        // Voix adjacentes : S/A, A/T, T/B. On les forme en décalant le tableau.
        for (let k = 0; k < VOIX.length - 1; k++) {
            const haut = VOIX[k];
            const bas = VOIX[k + 1];
            const a = note(g, haut, i);
            const b = note(g, bas, i);
            if (a === null || b === null)
                continue;
            if (a < b) {
                problemes.push({
                    gravite: "erreur",
                    accords: [i + 1],
                    voix: [haut, bas],
                    regle: "Croisement de voix",
                    detail: `${TESSITURES[haut].nom} (${nomFrancais(a, bemols)}) passe sous ${TESSITURES[bas].nom} (${nomFrancais(b, bemols)}).`,
                });
            }
            // On tolère plus d'une octave entre ténor et basse, pas au-dessus.
            if (bas !== "B" && a - b > 12) {
                problemes.push({
                    gravite: "attention",
                    accords: [i + 1],
                    voix: [haut, bas],
                    regle: "Écart trop grand",
                    detail: `Plus d'une octave entre ${TESSITURES[haut].nom} et ${TESSITURES[bas].nom} : l'accord sonne creux.`,
                });
            }
        }
    }
    // --- 2, 3, 4 et 7. Règles d'enchaînement entre accord i et accord i+1 -----
    for (let i = 0; i + 1 < n; i++) {
        // 7. Grands sauts dans une même voix.
        for (const v of VOIX) {
            const x = note(g, v, i);
            const y = note(g, v, i + 1);
            if (x !== null && y !== null && Math.abs(y - x) > 12) {
                problemes.push({
                    gravite: "attention",
                    accords: [i + 1, i + 2],
                    voix: [v],
                    regle: "Saut de plus d'une octave",
                    detail: `${TESSITURES[v].nom} saute de ${nomFrancais(x, bemols)} à ${nomFrancais(y, bemols)} : difficile à chanter juste.`,
                });
            }
        }
        // 2 et 3. Pour CHAQUE paire de voix (pas seulement les voisines) :
        // S/A, S/T, S/B, A/T, A/B, T/B. Deux boucles imbriquées avec j > k.
        for (let k = 0; k < VOIX.length; k++) {
            for (let j = k + 1; j < VOIX.length; j++) {
                const haut = VOIX[k];
                const bas = VOIX[j];
                const a1 = note(g, haut, i);
                const b1 = note(g, bas, i);
                const a2 = note(g, haut, i + 1);
                const b2 = note(g, bas, i + 1);
                if (a1 === null || b1 === null || a2 === null || b2 === null)
                    continue;
                const avant = consonanceParfaite(a1, b1);
                const apres = consonanceParfaite(a2, b2);
                // On ne s'intéresse qu'à : même consonance parfaite avant ET après.
                if (avant === null || avant !== apres)
                    continue;
                const sensHaut = sens(a1, a2);
                const sensBas = sens(b1, b2);
                // Si une des deux voix ne bouge pas, ce n'est pas un parallélisme.
                if (sensHaut === 0 || sensBas === 0)
                    continue;
                const nomsVoix = `${TESSITURES[haut].nom} / ${TESSITURES[bas].nom}`;
                const nomsNotes = `${nomFrancais(b1, bemols)}–${nomFrancais(a1, bemols)} puis ${nomFrancais(b2, bemols)}–${nomFrancais(a2, bemols)}`;
                if (sensHaut === sensBas) {
                    problemes.push({
                        gravite: "erreur",
                        accords: [i + 1, i + 2],
                        voix: [haut, bas],
                        regle: avant === "quinte" ? "Quintes parallèles" : "Octaves parallèles",
                        detail: `${nomsVoix} : ${nomsNotes}. Les deux voix perdent leur indépendance.`,
                    });
                }
                else {
                    problemes.push({
                        gravite: "attention",
                        accords: [i + 1, i + 2],
                        voix: [haut, bas],
                        regle: avant === "quinte" ? "Quintes par mouvement contraire" : "Octaves par mouvement contraire",
                        detail: `${nomsVoix} : ${nomsNotes}. Toléré en fin de phrase, à éviter ailleurs.`,
                    });
                }
            }
        }
        // 4. Quintes et octaves directes entre voix extrêmes (soprano et basse) :
        // on ARRIVE sur une quinte ou une octave par mouvement direct (les deux
        // voix vont dans le même sens), avec un saut au soprano.
        // [CHOIX À REVOIR] Règle « scolaire » : tolérée si le soprano monte ou
        // descend par degré conjoint (2 demi-tons ou moins).
        const s1 = note(g, "S", i), s2 = note(g, "S", i + 1);
        const ba1 = note(g, "B", i), ba2 = note(g, "B", i + 1);
        if (s1 !== null && s2 !== null && ba1 !== null && ba2 !== null) {
            const arrivee = consonanceParfaite(s2, ba2);
            const depart = consonanceParfaite(s1, ba1);
            const memeSens = sens(s1, s2) !== 0 && sens(s1, s2) === sens(ba1, ba2);
            // `depart !== arrivee` : sinon c'est déjà signalé comme parallèle plus haut.
            if (arrivee !== null && depart !== arrivee && memeSens && Math.abs(s2 - s1) > 2) {
                problemes.push({
                    gravite: "attention",
                    accords: [i + 1, i + 2],
                    voix: ["S", "B"],
                    regle: arrivee === "quinte" ? "Quinte directe" : "Octave directe",
                    detail: `Soprano et basse arrivent ensemble sur une ${arrivee} (${nomFrancais(ba2, bemols)}–${nomFrancais(s2, bemols)}), avec un saut au soprano.`,
                });
            }
        }
    }
    // Tri : erreurs d'abord, puis par numéro d'accord.
    // `.sort` prend une fonction de comparaison qui renvoie un nombre négatif,
    // nul ou positif (comme `sort.Slice` en Go).
    const rang = (p) => (p.gravite === "erreur" ? 0 : 1);
    return problemes.sort((p, q) => rang(p) - rang(q) || (p.accords[0] ?? 0) - (q.accords[0] ?? 0));
}
//# sourceMappingURL=analyse.js.map