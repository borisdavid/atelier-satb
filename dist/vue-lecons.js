// =============================================================================
// vue-lecons.ts : afficher les leçons, leurs exemples et leurs questions
// =============================================================================
import { VOIX, nomFrancais } from "./notes.js";
import { TESSITURES } from "./tessitures.js";
import { analyser } from "./analyse.js";
import { CHIFFRES, FONCTIONS, SUITES_NATURELLES, TONALITES, grilleDe, meilleurArrangement, nomAccord, notesAccord, } from "./harmonie.js";
import { LECONS } from "./lecons.js";
import { notesMidi } from "./melodies.js";
import { creer, creerFigure, ecrire, grilleDepuisTexte, lire } from "./commun.js";
import { jouer } from "./son.js";
// -----------------------------------------------------------------------------
// Les tableaux calculés, insérés à la place des marqueurs {{...}}
// -----------------------------------------------------------------------------
function tableauTessitures() {
    const lignes = VOIX.map((v) => {
        const t = TESSITURES[v];
        return `<tr><th>${t.nom}</th><td>${nomFrancais(t.confortMin)} – ${nomFrancais(t.confortMax)}</td><td>${nomFrancais(t.min)} – ${nomFrancais(t.max)}</td></tr>`;
    }).join("");
    return `<div class="scroll"><table class="donnees"><tr><th>Voix</th><th>Zone de confort</th><th>Limites</th></tr>${lignes}</table></div>`;
}
function tableauDegres(idTonalite) {
    const t = TONALITES[idTonalite];
    // Les degrés 1 à 7. `as Degre[]` : on affirme au compilateur que ce
    // tableau de nombres ne contient que des degrés valides.
    const degres = [1, 2, 3, 4, 5, 6, 7];
    const lignes = degres.map((d) => `<tr><th>${CHIFFRES[d]}</th><td>${notesAccord(t, d)}</td><td>${nomAccord(t, d)}</td><td>${FONCTIONS[d]}</td></tr>`).join("");
    return `<div class="scroll"><table class="donnees"><tr><th>Degré</th><th>Notes</th><th>Accord</th><th>Nom du degré</th></tr>${lignes}</table></div>`;
}
function tableauSuites() {
    const degres = [1, 2, 4, 5, 6];
    const lignes = degres.map((d) => `<tr><th>Après ${CHIFFRES[d]}</th><td>${SUITES_NATURELLES[d].filter((x) => x !== d).map((x) => CHIFFRES[x]).join(", ")}</td></tr>`).join("");
    return `<div class="scroll"><table class="donnees"><tr><th></th><th>on va naturellement vers</th></tr>${lignes}</table></div>`;
}
function remplacerMarqueurs(html) {
    return html
        .replace("{{tessitures}}", tableauTessitures())
        .replace("{{suites}}", tableauSuites())
        // Expression régulière avec un groupe : {{degres:fa}} -> tableauDegres("fa").
        // La fonction reçoit le texte trouvé puis chaque groupe.
        .replace(/\{\{degres:(\w+)\}\}/g, (_, id) => tableauDegres(id));
}
// -----------------------------------------------------------------------------
// Un exemple : figure + légende + bouton d'écoute
// -----------------------------------------------------------------------------
function afficherExemple(conteneur, ex) {
    const t = TONALITES[ex.tonalite];
    const bloc = creer("div", "exemple");
    bloc.append(creer("h3", "", ex.titre));
    conteneur.append(bloc);
    let grille = ex.voix ? grilleDepuisTexte(ex.voix) : null;
    let chiffres = ex.etiquettes;
    if (grille === null && ex.melodie && ex.degres) {
        const notes = notesMidi(ex.melodie) ?? [];
        const pas = meilleurArrangement(t, notes, ex.degres);
        if (pas !== null)
            grille = grilleDe(pas.map((p) => p.disposition));
        chiffres ??= ex.degres.map((d) => CHIFFRES[d]); // `??=` : affecte seulement si undefined
    }
    if (grille === null)
        return;
    const g = grille; // une constante pour l'utiliser dans les fonctions ci-dessous
    const figure = creerFigure(bloc);
    const problemes = ex.analyse ? analyser(g, t.bemols) : [];
    const dessiner = (colonne) => figure.maj(g, { bemols: t.bemols, chiffres, problemes, colonne });
    dessiner(null);
    const pied = creer("div", "pied-exemple");
    const bouton = creer("button", "bouton", "▶ Écouter");
    bouton.type = "button";
    bouton.addEventListener("click", () => jouer(g, { surAccord: dessiner }));
    pied.append(bouton, creer("p", "legende", ex.legende));
    if (ex.analyse) {
        const texte = problemes.length === 0
            ? "Analyse : aucune faute."
            : "Analyse : " + problemes.map((p) => `${p.regle} (accords ${p.accords.join("→")})`).join(", ") + ".";
        pied.append(creer("p", "legende analyse", texte));
    }
    bloc.append(pied);
}
// -----------------------------------------------------------------------------
// La vue complète
// -----------------------------------------------------------------------------
export function initLecons(racine, allerA) {
    let progres = lire("progres-lecons", {});
    let courante = lire("lecon-courante", LECONS[0].id);
    const menu = creer("nav", "menu-lecons");
    const article = creer("article", "lecon");
    racine.append(menu, article);
    const estFinie = (id) => {
        const l = LECONS.find((x) => x.id === id); // `.find` : premier élément qui correspond, ou undefined
        return l !== undefined && (progres[id]?.length ?? 0) >= l.questions.length;
    };
    function dessinerMenu() {
        menu.innerHTML = LECONS.map((l, i) => `<button type="button" data-id="${l.id}" class="${l.id === courante ? "actif" : ""}">
        <span class="num">${estFinie(l.id) ? "✓" : i + 1}</span><span>${l.titre}</span></button>`).join("");
    }
    function dessinerLecon() {
        const indice = Math.max(0, LECONS.findIndex((l) => l.id === courante));
        const l = LECONS[indice];
        article.innerHTML = `<h2>${l.titre}</h2><p class="chapo">${l.resume}</p><div class="corps">${remplacerMarqueurs(l.corps)}</div>`;
        for (const ex of l.exemples)
            afficherExemple(article, ex);
        // --- Les questions ---
        if (l.questions.length > 0) {
            const quiz = creer("section", "quiz", "<h3>Vérifiez</h3>");
            l.questions.forEach((q, k) => {
                const bloc = creer("div", "question");
                bloc.append(creer("p", "", `<b>${k + 1}.</b> ${q.question}`));
                const choix = creer("div", "choix");
                const explication = creer("p", "explication");
                explication.hidden = true;
                q.choix.forEach((texte, c) => {
                    const b = creer("button", "bouton", texte);
                    b.type = "button";
                    b.addEventListener("click", () => {
                        const juste = c === q.bonne;
                        b.classList.add(juste ? "juste" : "faux");
                        explication.hidden = false;
                        explication.className = `explication ${juste ? "juste" : "faux"}`;
                        explication.textContent = (juste ? "Exact. " : "Pas tout à fait. ") + q.explication;
                        if (juste) {
                            const deja = progres[l.id] ?? [];
                            if (!deja.includes(k))
                                progres = { ...progres, [l.id]: [...deja, k] };
                            // `{ ...objet, [cle]: valeur }` : copie de l'objet avec une clé
                            // remplacée. `[l.id]` entre crochets : la clé est la VALEUR de l.id.
                            ecrire("progres-lecons", progres);
                            dessinerMenu();
                        }
                    });
                    choix.append(b);
                });
                bloc.append(choix, explication);
                quiz.append(bloc);
            });
            article.append(quiz);
        }
        // --- Leçon suivante ---
        const suite = creer("div", "suite");
        const suivante = LECONS[indice + 1];
        const b = creer("button", "bouton principal", suivante ? `Leçon suivante : ${suivante.titre} →` : "Passer à l'exercice guidé →");
        b.type = "button";
        b.addEventListener("click", () => {
            if (suivante)
                choisir(suivante.id);
            else
                allerA("exercice");
        });
        suite.append(b);
        article.append(suite);
    }
    function choisir(id) {
        courante = id;
        ecrire("lecon-courante", id);
        dessinerMenu();
        dessinerLecon();
        article.scrollIntoView({ block: "start" });
    }
    menu.addEventListener("click", (e) => {
        // Un seul écouteur pour tout le menu (« délégation d'événement ») :
        // on regarde quel bouton a été cliqué grâce à `closest`.
        const bouton = e.target.closest("button");
        if (bouton?.dataset.id)
            choisir(bouton.dataset.id);
    });
    dessinerMenu();
    dessinerLecon();
    return { afficher() { } };
}
//# sourceMappingURL=vue-lecons.js.map