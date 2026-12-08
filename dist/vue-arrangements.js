// =============================================================================
// vue-arrangements.ts : lire un arrangement accord par accord
// =============================================================================
import { VOIX, nomFrancais } from "./notes.js";
import { CHIFFRES, TONALITES, accordSur, evaluer, nomAccord, notesAccord } from "./harmonie.js";
import { ARRANGEMENTS } from "./arrangements.js";
import { creerFigure, grilleDepuisTexte } from "./commun.js";
import { echapper } from "./dessin.js";
import { jouer, arreter } from "./son.js";
export function initArrangements(racine, ouvrirAtelier) {
    racine.innerHTML = `
    <div class="onglets-morceaux" id="arr-morceaux"></div>
    <p class="chapo" id="arr-intro"></p>
    <div id="arr-figure"></div>
    <div class="outils">
      <button type="button" class="bouton" id="arr-prec">◀ Accord précédent</button>
      <button type="button" class="bouton" id="arr-suiv">Accord suivant ▶</button>
      <button type="button" class="bouton" id="arr-accord">▶ Cet accord</button>
      <button type="button" class="bouton" id="arr-depuis">▶ Depuis ici</button>
      <button type="button" class="bouton" id="arr-tout">▶ Tout le morceau</button>
    </div>
    <section class="commentaire" id="arr-commentaire" aria-live="polite"></section>
    <div class="outils"><button type="button" class="bouton discret" id="arr-atelier">Ouvrir ce morceau dans l'atelier libre</button></div>`;
    const q = (sel) => racine.querySelector(sel);
    const figure = creerFigure(q("#arr-figure"));
    let morceau = ARRANGEMENTS[0];
    let position = 0; // indice de l'accord commenté
    // Les données dérivées du morceau courant, recalculées à chaque changement.
    const t = () => TONALITES[morceau.tonalite];
    const grille = () => grilleDepuisTexte(morceau.voix);
    function rendreOnglets() {
        q("#arr-morceaux").innerHTML = ARRANGEMENTS.map((a) => `<button type="button" class="${a.id === morceau.id ? "actif" : ""}" data-id="${a.id}">${a.titre}<small>${TONALITES[a.tonalite].nom}</small></button>`).join("");
    }
    function rendre(colonneJouee = null) {
        const g = grille();
        const ton = t();
        figure.maj(g, {
            bemols: ton.bemols,
            chiffres: morceau.degres.map((d) => CHIFFRES[d]),
            colonne: colonneJouee ?? position,
        });
        // Le commentaire de l'accord courant.
        const d = morceau.degres[position];
        const accord = accordSur(ton, d);
        const disposition = { S: g.S[position] ?? 0, A: g.A[position] ?? 0, T: g.T[position] ?? 0, B: g.B[position] ?? 0 };
        const prec = position > 0
            ? { accord: accordSur(ton, morceau.degres[position - 1]), disposition: { S: g.S[position - 1] ?? 0, A: g.A[position - 1] ?? 0, T: g.T[position - 1] ?? 0, B: g.B[position - 1] ?? 0 } }
            : null;
        const ev = evaluer(ton, accord, disposition, prec);
        const notes = VOIX.map((v) => `${v} ${nomFrancais(disposition[v], ton.bemols)}`).join(" · ");
        const texte = morceau.commentaires[position + 1];
        const auto = [
            ...ev.pour.map((x) => `<li class="bien">${echapper(x)}</li>`),
            ...ev.contre.map((x) => `<li class="mal">${echapper(x)}</li>`),
        ].join("");
        q("#arr-commentaire").innerHTML = `
      <p class="ou">Accord ${position + 1} sur ${morceau.degres.length}</p>
      <h3><span class="chiffre-grand">${CHIFFRES[d]}</span> ${nomAccord(ton, d)} <small>(${notesAccord(ton, d)})</small></h3>
      <p class="notes-accord">${notes}</p>
      ${texte ? `<p>${echapper(texte)}</p>` : ""}
      ${auto ? `<details ${texte ? "" : "open"}><summary>Analyse automatique</summary><ul>${auto}</ul></details>` : ""}`;
        q("#arr-prec").disabled = position === 0;
        q("#arr-suiv").disabled = position === morceau.degres.length - 1;
    }
    function choisirMorceau(id) {
        morceau = ARRANGEMENTS.find((a) => a.id === id) ?? ARRANGEMENTS[0];
        position = 0;
        arreter();
        q("#arr-intro").textContent = morceau.intro;
        rendreOnglets();
        rendre();
    }
    function aller(k) {
        position = Math.max(0, Math.min(morceau.degres.length - 1, k));
        rendre();
    }
    q("#arr-morceaux").addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b?.dataset.id)
            choisirMorceau(b.dataset.id);
    });
    q("#arr-prec").addEventListener("click", () => aller(position - 1));
    q("#arr-suiv").addEventListener("click", () => aller(position + 1));
    q("#arr-accord").addEventListener("click", () => jouer(grille(), { depuis: position, jusqua: position + 1, tempo: 40 }));
    q("#arr-depuis").addEventListener("click", () => jouer(grille(), { depuis: position, surAccord: (k) => { if (k !== null)
            position = k; rendre(); } }));
    q("#arr-tout").addEventListener("click", () => jouer(grille(), { surAccord: (k) => { if (k !== null)
            position = k; rendre(); } }));
    q("#arr-atelier").addEventListener("click", () => ouvrirAtelier(morceau.voix));
    // Clic sur un numéro d'accord dans le tableau : aller à cet accord.
    q("#arr-figure").addEventListener("click", (e) => {
        const th = e.target.closest("th, td");
        const ligne = th?.parentElement;
        if (!th || !ligne)
            return;
        const k = Array.from(ligne.children).indexOf(th) - 1; // la 1re colonne est le nom de la voix
        if (k >= 0)
            aller(k);
    });
    // Flèches gauche et droite du clavier, quand cette vue est visible.
    document.addEventListener("keydown", (e) => {
        if (racine.hidden || e.target.closest("input, select, textarea"))
            return;
        if (e.key === "ArrowRight")
            aller(position + 1);
        if (e.key === "ArrowLeft")
            aller(position - 1);
    });
    choisirMorceau(ARRANGEMENTS[0].id);
    return {
        afficher(param) {
            if (param && param !== morceau.id)
                choisirMorceau(param);
        },
    };
}
//# sourceMappingURL=vue-arrangements.js.map