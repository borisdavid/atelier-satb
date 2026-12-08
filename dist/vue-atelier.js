// =============================================================================
// vue-atelier.ts : l'atelier libre (la version 1 de l'application)
// =============================================================================
//
// On tape les quatre voix ; l'application vérifie tessitures et enchaînements
// à chaque frappe. Utile une fois les bases acquises, ou pour retoucher un
// exercice terminé.
import { VOIX, lireNote, decouper } from "./notes.js";
import { TESSITURES } from "./tessitures.js";
import { analyser } from "./analyse.js";
import { creer, creerFigure } from "./commun.js";
import { echapper } from "./dessin.js";
import { jouer } from "./son.js";
const EXEMPLE = {
    S: "do4 do4 si3 do4",
    A: "sol3 la3 sol3 sol3",
    T: "mi3 do3 ré3 mi3",
    B: "do2 fa2 sol2 do2",
};
export function initAtelier(racine) {
    const champs = VOIX.map((v) => `<div class="champ"><label for="atelier-${v}" style="color:var(--${v.toLowerCase()})">${TESSITURES[v].nom}</label><input id="atelier-${v}" autocomplete="off" spellcheck="false"></div>`).join("");
    racine.innerHTML = `
    <p class="chapo">Saisissez les quatre voix, accord par accord. Les tessitures et les enchaînements sont vérifiés à chaque frappe.</p>
    <div id="atelier-figure"></div>
    <div class="cols">
      <section>
        <h2>Les voix</h2>
        ${champs}
        <p class="aide">Notes séparées par des espaces : <b>sol3</b>, <b>fa#2</b>, <b>sib3</b> (do3 = do central), ou à l'anglaise <b>G4</b>, <b>Bb3</b>. Un tiret <b>-</b> marque un silence, la barre <b>|</b> est ignorée. Hauteurs réelles : le ténor s'écrit une octave plus haut qu'il ne sonne.</p>
        <div class="outils">
          <button type="button" class="bouton" id="atelier-ecouter">▶ Écouter</button>
          <button type="button" class="bouton" id="atelier-exemple">Exemple avec une faute</button>
          <button type="button" class="bouton" id="atelier-vider">Tout effacer</button>
        </div>
      </section>
      <section>
        <h2>Corrections</h2>
        <p id="atelier-bilan" class="bilan"></p>
        <ul id="atelier-liste" class="liste-problemes"></ul>
      </section>
    </div>`;
    const q = (sel) => racine.querySelector(sel);
    const figure = creerFigure(q("#atelier-figure"));
    const champ = (v) => q(`#atelier-${v}`);
    let selection = null;
    let dernier = { grille: { S: [], A: [], T: [], B: [] }, problemes: [], erreurs: [] };
    // Lit la saisie : grille de notes + liste des mots non reconnus.
    function lireSaisie() {
        const grille = { S: [], A: [], T: [], B: [] };
        const erreurs = [];
        for (const v of VOIX) {
            let fautif = false;
            for (const mot of decouper(champ(v).value)) {
                const r = lireNote(mot);
                if (r.genre === "note")
                    grille[v].push(r.note.midi);
                else if (r.genre === "silence")
                    grille[v].push(null);
                else {
                    grille[v].push(null);
                    erreurs.push(`${TESSITURES[v].nom} : ${r.message}`);
                    fautif = true;
                }
            }
            champ(v).classList.toggle("fautif", fautif);
        }
        return { grille, erreurs };
    }
    function rendre(relire = true, colonne = null) {
        if (relire) {
            const { grille, erreurs } = lireSaisie();
            dernier = { grille, erreurs, problemes: analyser(grille) };
            selection = null;
        }
        const { grille, problemes, erreurs } = dernier;
        figure.maj(grille, {
            problemes, selection, colonne,
            vise: (v, i) => selection !== null && selection.voix.includes(v) && selection.accords.includes(i + 1),
        });
        const nbErreurs = problemes.filter((p) => p.gravite === "erreur").length;
        const nbAttention = problemes.length - nbErreurs;
        q("#atelier-bilan").textContent = problemes.length === 0 && erreurs.length === 0
            ? "Aucun problème détecté."
            : `${nbErreurs} faute${nbErreurs > 1 ? "s" : ""}, ${nbAttention} point${nbAttention > 1 ? "s" : ""} d'attention`;
        const liste = q("#atelier-liste");
        liste.innerHTML = "";
        for (const e of erreurs)
            liste.append(creer("li", "probleme erreur", `<b>Saisie</b><span>${echapper(e)}</span>`));
        problemes.forEach((p) => {
            const ou = p.accords.length === 0 ? "" : `accord${p.accords.length > 1 ? "s" : ""} ${p.accords.join("→")}`;
            const b = creer("button", `probleme ${p.gravite}${selection === p ? " choisi" : ""}`, `<b>${p.regle}</b> <i>${ou}</i><span>${echapper(p.detail)}</span>`);
            b.type = "button";
            b.addEventListener("click", () => {
                selection = selection === p ? null : p; // un 2e clic désélectionne
                rendre(false);
            });
            const li = creer("li");
            li.append(b);
            liste.append(li);
        });
    }
    function charger(voix) {
        for (const v of VOIX)
            champ(v).value = voix[v];
        rendre();
    }
    for (const v of VOIX)
        champ(v).addEventListener("input", () => rendre());
    q("#atelier-exemple").addEventListener("click", () => charger(EXEMPLE));
    q("#atelier-vider").addEventListener("click", () => charger({ S: "", A: "", T: "", B: "" }));
    q("#atelier-ecouter").addEventListener("click", () => jouer(dernier.grille, { surAccord: (k) => rendre(false, k) }));
    charger(EXEMPLE);
    return { afficher() { }, charger };
}
//# sourceMappingURL=vue-atelier.js.map