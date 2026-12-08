// =============================================================================
// main.ts : point d'entrée de la page et navigation entre les quatre parties
// =============================================================================
//
// Ordre de lecture conseillé du code :
//   notes.ts -> tessitures.ts -> analyse.ts -> harmonie.ts      (le calcul)
//   dessin.ts -> son.ts -> commun.ts                             (les outils)
//   lecons.ts, melodies.ts, arrangements.ts                      (le contenu)
//   vue-lecons.ts, vue-exercice.ts, vue-arrangements.ts, vue-atelier.ts
//   main.ts (ce fichier)
//
// La page a quatre « vues » (des <section>), une seule visible à la fois.
// L'adresse se termine par #lecons, #exercice, #arrangements ou #atelier :
// on peut donc garder un favori sur une partie, et le bouton « retour » du
// navigateur fonctionne.
import { el } from "./commun.js";
import { arreter } from "./son.js";
import { initLecons } from "./vue-lecons.js";
import { initExercice } from "./vue-exercice.js";
import { initArrangements } from "./vue-arrangements.js";
import { initAtelier } from "./vue-atelier.js";
const VUES = ["lecons", "exercice", "arrangements", "atelier"];
function estVue(x) {
    return VUES.includes(x);
}
// Change l'adresse ; l'événement "hashchange" fera le reste.
function allerA(vue, param) {
    location.hash = param ? `${vue}/${param}` : vue;
}
function ouvrirAtelier(voix) {
    atelier.charger(voix);
    allerA("atelier");
}
const atelier = initAtelier(el("vue-atelier"));
const lecons = initLecons(el("vue-lecons"), allerA);
const exercice = initExercice(el("vue-exercice"), allerA, ouvrirAtelier);
const arrangements = initArrangements(el("vue-arrangements"), ouvrirAtelier);
function montrer() {
    // "#arrangements/ode-joie" -> ["arrangements", "ode-joie"]
    const [nom, param] = location.hash.replace(/^#/, "").split("/");
    const vue = estVue(nom) ? nom : "lecons";
    arreter();
    for (const v of VUES) {
        el(`vue-${v}`).hidden = v !== vue;
        el(`onglet-${v}`).classList.toggle("actif", v === vue);
        el(`onglet-${v}`).setAttribute("aria-current", v === vue ? "page" : "false");
    }
    if (vue === "lecons")
        lecons.afficher();
    if (vue === "exercice")
        exercice.afficher();
    if (vue === "arrangements")
        arrangements.afficher(param);
    if (vue === "atelier")
        atelier.afficher();
    window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", montrer);
montrer();
//# sourceMappingURL=main.js.map