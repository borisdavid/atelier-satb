// =============================================================================
// commun.ts : petits outils partagés par toutes les vues de la page
// =============================================================================
import { VOIX, decouper, lireNote } from "./notes.js";
import { dessinerVoix, tableauNotes } from "./dessin.js";
// Récupère un élément de la page par son id.
// `<T extends HTMLElement = HTMLElement>` : paramètre de type avec une valeur
// par défaut. el("x") renvoie un HTMLElement ; el<HTMLInputElement>("x")
// renvoie un champ de saisie (qui a `.value`).
export function el(id) {
    const trouve = document.getElementById(id);
    if (trouve === null)
        throw new Error(`Élément #${id} absent de la page`);
    return trouve;
}
// Crée un élément HTML avec une classe et un contenu HTML.
// `K extends keyof HTMLElementTagNameMap` : K est un nom de balise connu
// ("div", "button"...). Le type de retour `HTMLElementTagNameMap[K]` est
// alors exactement le bon : creer("button") renvoie un HTMLButtonElement.
export function creer(balise, classe = "", html = "") {
    const e = document.createElement(balise);
    if (classe)
        e.className = classe;
    if (html)
        e.innerHTML = html;
    return e;
}
// Transforme quatre lignes de texte en grille de nombres MIDI.
// Les mots non reconnus deviennent des silences (null).
export function grilleDepuisTexte(voix) {
    const g = { S: [], A: [], T: [], B: [] };
    for (const v of VOIX) {
        for (const mot of decouper(voix[v])) {
            const r = lireNote(mot);
            g[v].push(r.genre === "note" ? r.note.midi : null);
        }
    }
    return g;
}
// -----------------------------------------------------------------------------
// Mémoire du navigateur (localStorage)
// -----------------------------------------------------------------------------
// Le navigateur peut garder de petites données entre deux visites. Mais
// l'accès peut échouer (navigation privée, réglages) : on entoure donc chaque
// accès d'un try/catch, l'équivalent du try/except de Python. Si ça échoue,
// l'application marche quand même, elle oublie juste la progression.
export function lire(cle, defaut) {
    try {
        const texte = localStorage.getItem(`atelier-satb:${cle}`);
        // JSON.parse renvoie `any` (n'importe quoi) : on fait confiance au
        // contenu qu'on a nous-mêmes écrit, d'où l'assertion `as T`.
        return texte === null ? defaut : JSON.parse(texte);
    }
    catch {
        return defaut;
    }
}
export function ecrire(cle, valeur) {
    // `unknown` : « n'importe quel type, mais on ne peut rien en faire sans
    // vérifier ». Plus sûr que `any`. Ici on ne fait que le convertir en JSON.
    try {
        localStorage.setItem(`atelier-satb:${cle}`, JSON.stringify(valeur));
    }
    catch {
        /* tant pis : la progression ne sera pas gardée */
    }
}
export function creerFigure(conteneur, avecTableau = true) {
    const racine = creer("div", "figure-voix");
    const cadre = creer("div", "fig", "<svg></svg>");
    const tableau = creer("div", "scroll tableau");
    racine.append(cadre);
    if (avecTableau)
        racine.append(tableau);
    conteneur.append(racine);
    // Les dernières données reçues, pour pouvoir redessiner.
    let derniere = null;
    const svg = cadre.querySelector("svg");
    const dessiner = () => {
        if (derniere === null)
            return;
        dessinerVoix(svg, derniere.grille, derniere.opt);
    };
    const observateur = new ResizeObserver(dessiner);
    observateur.observe(cadre);
    return {
        racine,
        maj(grille, opt = {}) {
            // Ceci est une « méthode » écrite en raccourci dans un objet littéral :
            // `maj(grille, opt) { ... }` équivaut à `maj: function (grille, opt) { ... }`.
            derniere = { grille, opt };
            dessiner();
            if (avecTableau)
                tableau.innerHTML = tableauNotes(grille, opt);
        },
    };
}
//# sourceMappingURL=commun.js.map