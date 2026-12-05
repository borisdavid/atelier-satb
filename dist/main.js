// =============================================================================
// main.ts : la page web (lire la saisie, dessiner, afficher les problèmes)
// =============================================================================
//
// C'est le seul fichier qui touche à la page. Les trois autres (notes,
// tessitures, analyse) ne font que du calcul : on pourrait les réutiliser
// ailleurs, par exemple dans un outil en ligne de commande.
//
// Le « DOM » (Document Object Model) est la représentation de la page HTML
// sous forme d'objets que JavaScript peut lire et modifier. `document` est
// l'objet racine, fourni par le navigateur.
import { VOIX, lireNote, decouper, nomFrancais } from "./notes.js";
import { TESSITURES, zoneDeLaNote } from "./tessitures.js";
import { analyser, nombreAccords } from "./analyse.js";
// Exemple de départ : do – fa – sol – do en do majeur, avec une faute
// volontaire (quintes parallèles ténor/basse entre les accords 2 et 3).
const EXEMPLE = {
    S: "do4 do4 si3 do4",
    A: "sol3 la3 sol3 sol3",
    T: "mi3 do3 ré3 mi3",
    B: "do2 fa2 sol2 do2",
};
// -----------------------------------------------------------------------------
// Petit utilitaire pour récupérer un élément de la page par son id.
// -----------------------------------------------------------------------------
// `<T extends HTMLElement>` est un paramètre de type (« générique »), comme
// `[T any]` en Go ou `TypeVar` en Python. On l'utilise ainsi :
//   const champ = el<HTMLInputElement>("saisie-S");
// et TypeScript sait alors que `champ.value` existe (propre aux champs texte).
//
// `as T` est une « assertion de type » : on dit au compilateur « fais-moi
// confiance, c'est bien un T ». Il ne vérifie rien à l'exécution, d'où le
// contrôle explicite juste avant.
function el(id) {
    const trouve = document.getElementById(id);
    if (trouve === null)
        throw new Error(`Élément #${id} absent de la page`);
    return trouve;
}
// Échappe le texte de l'utilisateur avant de l'insérer dans du HTML, pour que
// "<b>" s'affiche tel quel au lieu de devenir du gras (ou pire).
function echapper(texte) {
    return texte.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
// -----------------------------------------------------------------------------
// État de la page
// -----------------------------------------------------------------------------
// Le problème actuellement sélectionné (cliqué dans la liste), ou null.
// `let` car il change au fil des clics.
let selection = null;
// -----------------------------------------------------------------------------
// 1. Lire la saisie
// -----------------------------------------------------------------------------
// Renvoie la grille de nombres MIDI et la liste des mots non reconnus.
// Une fonction peut renvoyer plusieurs valeurs en les groupant dans un objet
// (là où Go renverrait `(grille, erreurs)` et Python un tuple).
function lireSaisie() {
    const grille = { S: [], A: [], T: [], B: [] };
    const erreurs = [];
    for (const v of VOIX) {
        const champ = el(`saisie-${v}`);
        let fautif = false;
        for (const mot of decouper(champ.value)) {
            const r = lireNote(mot);
            // Grâce à l'union discriminée (voir notes.ts), dans chaque branche
            // TypeScript connaît la forme exacte de `r`.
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
        // `classList.toggle(nom, condition)` ajoute ou retire une classe CSS.
        champ.classList.toggle("fautif", fautif);
    }
    return { grille, erreurs };
}
// -----------------------------------------------------------------------------
// 2. Dessiner les voix (le graphique en haut de la page)
// -----------------------------------------------------------------------------
// Axe horizontal : les accords. Axe vertical : la hauteur (MIDI).
// Chaque voix est une ligne. On voit ainsi le « mouvement des voix » :
// lignes parallèles, croisements, grands sauts.
const COULEUR = {
    S: "var(--s)", A: "var(--a)", T: "var(--t)", B: "var(--b)",
};
function dessiner(grille, problemes) {
    // `void` : la fonction ne renvoie rien (comme une fonction Go sans retour).
    const svg = el("schema").querySelector("svg");
    if (svg === null)
        return;
    const W = svg.clientWidth;
    const H = svg.clientHeight;
    const n = nombreAccords(grille);
    // Toutes les notes présentes, pour cadrer l'axe vertical.
    // `.flat()` aplatit un tableau de tableaux ; le filtre retire les null.
    // `(x): x is number => ...` est un « prédicat de type » : il dit à
    // TypeScript qu'après ce filtre, il ne reste que des nombres.
    const toutes = VOIX.flatMap((v) => grille[v]).filter((x) => x !== null);
    // On cadre sur les notes saisies, avec un peu d'air. Sans aucune note,
    // on montre toute la zone du chœur (mi1 à la4).
    const bas = toutes.length > 0 ? Math.min(...toutes) - 4 : 40;
    const haut = toutes.length > 0 ? Math.max(...toutes) + 4 : 81;
    const marge = { g: 46, d: 30, h: 14, b: 30 };
    const x = (i) => n <= 1 ? (marge.g + W - marge.d) / 2 : marge.g + (i * (W - marge.g - marge.d)) / (n - 1);
    const y = (m) => marge.h + ((haut - m) * (H - marge.h - marge.b)) / (haut - bas);
    // On construit le SVG comme une grande chaîne de texte, morceau par morceau.
    const morceaux = [];
    // Lignes de repère : chaque do, avec son nom.
    for (let m = Math.ceil(bas / 12) * 12; m <= haut; m += 12) {
        morceaux.push(`<line x1="${marge.g}" x2="${W - marge.d}" y1="${y(m)}" y2="${y(m)}" class="repere${m === 60 ? " central" : ""}"/>`, `<text x="${marge.g - 8}" y="${y(m) + 4}" text-anchor="end" class="etiq">${nomFrancais(m)}</text>`);
    }
    // Numéros d'accords en bas.
    for (let i = 0; i < n; i++) {
        morceaux.push(`<text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="etiq">${i + 1}</text>`);
    }
    // Segments fautifs : on surligne en rouge les enchaînements signalés.
    for (const p of problemes) {
        if (p.accords.length !== 2)
            continue;
        const [i1, i2] = [p.accords[0] - 1, p.accords[1] - 1]; // « déstructuration »
        for (const v of p.voix) {
            const a = grille[v][i1], b = grille[v][i2];
            if (a == null || b == null)
                continue; // `== null` attrape null ET undefined
            const choisi = selection === p ? " choisi" : "";
            morceaux.push(`<line x1="${x(i1)}" y1="${y(a)}" x2="${x(i2)}" y2="${y(b)}" class="faute ${p.gravite}${choisi}"/>`);
        }
    }
    // Une ligne brisée par voix, puis un point par note.
    for (const v of VOIX) {
        let chemin = "";
        let leverLeCrayon = true; // vrai au début et après chaque silence
        grille[v].forEach((m, i) => {
            // Un silence coupe la ligne : on reprend avec "M" (move) au lieu de "L" (line).
            if (m === null) {
                leverLeCrayon = true;
                return;
            }
            chemin += `${leverLeCrayon ? "M" : "L"}${x(i)},${y(m)} `;
            leverLeCrayon = false;
        });
        morceaux.push(`<path d="${chemin}" class="voix" style="stroke:${COULEUR[v]}"/>`);
        grille[v].forEach((m, i) => {
            if (m === null)
                return;
            const zone = zoneDeLaNote(v, m);
            morceaux.push(`<circle cx="${x(i)}" cy="${y(m)}" r="${zone === "confort" ? 5 : 7}" class="pt ${zone}" style="--c:${COULEUR[v]}"><title>${TESSITURES[v].nom}, accord ${i + 1} : ${nomFrancais(m)}</title></circle>`);
        });
        // Nom de la voix à droite de son dernier point.
        const derniers = grille[v].map((m, i) => [m, i]).filter(([m]) => m !== null);
        const fin = derniers[derniers.length - 1];
        if (fin !== undefined && fin[0] !== null) {
            morceaux.push(`<text x="${x(fin[1]) + 11}" y="${y(fin[0]) + 4}" class="nomvoix" style="fill:${COULEUR[v]}">${v}</text>`);
        }
    }
    svg.innerHTML = morceaux.join("");
}
// -----------------------------------------------------------------------------
// 3. Le tableau des notes, accord par accord
// -----------------------------------------------------------------------------
function remplirTableau(grille) {
    const n = nombreAccords(grille);
    const enTete = `<tr><th></th>${Array.from({ length: n }, (_, i) => `<th>${i + 1}</th>`).join("")}</tr>`;
    // `Array.from({ length: n }, fn)` fabrique un tableau de n éléments,
    // comme `[fn(i) for i in range(n)]`.
    const lignes = VOIX.map((v) => {
        const cases = Array.from({ length: n }, (_, i) => {
            const m = grille[v][i];
            if (m == null)
                return `<td class="vide">–</td>`;
            const zone = zoneDeLaNote(v, m);
            const vise = selection !== null && selection.voix.includes(v) && selection.accords.includes(i + 1);
            return `<td class="${zone}${vise ? " vise" : ""}">${nomFrancais(m)}</td>`;
        }).join("");
        return `<tr><th style="color:${COULEUR[v]}">${TESSITURES[v].nom}</th>${cases}</tr>`;
    }).join("");
    el("tableau").innerHTML = `<table>${enTete}${lignes}</table>`;
}
// -----------------------------------------------------------------------------
// 4. La liste des problèmes
// -----------------------------------------------------------------------------
function remplirListe(problemes, erreursSaisie) {
    const nbErreurs = problemes.filter((p) => p.gravite === "erreur").length;
    const nbAttention = problemes.length - nbErreurs;
    el("bilan").textContent =
        problemes.length === 0 && erreursSaisie.length === 0
            ? "Aucun problème détecté. Bel enchaînement !"
            : `${nbErreurs} faute${nbErreurs > 1 ? "s" : ""}, ${nbAttention} point${nbAttention > 1 ? "s" : ""} d'attention`;
    const saisie = erreursSaisie.map((e) => `<li class="probleme erreur"><b>Saisie</b><span>${echapper(e)}</span></li>`);
    const items = problemes.map((p, k) => {
        const ou = p.accords.length === 0 ? "" : `accord${p.accords.length > 1 ? "s" : ""} ${p.accords.join("→")}`;
        return `<li><button type="button" class="probleme ${p.gravite}${selection === p ? " choisi" : ""}" data-k="${k}">
      <b>${p.regle}</b> <i>${ou}</i><span>${echapper(p.detail)}</span></button></li>`;
    });
    el("liste").innerHTML = saisie.concat(items).join("");
    // On attache un gestionnaire de clic à chaque bouton. `data-k` contient
    // l'indice du problème ; `dataset.k` le relit (toujours sous forme de texte).
    el("liste").querySelectorAll("button[data-k]").forEach((bouton) => {
        bouton.addEventListener("click", () => {
            const p = problemes[Number(bouton.dataset.k)];
            selection = selection === p ? null : p; // un 2e clic désélectionne
            rafraichir(false);
        });
    });
}
// -----------------------------------------------------------------------------
// 5. Tout recalculer et redessiner
// -----------------------------------------------------------------------------
// On garde le dernier résultat pour pouvoir redessiner sans tout relire
// (au clic sur un problème, ou quand la fenêtre change de taille).
let dernier = null;
function rafraichir(relire = true) {
    // `relire = true` : paramètre avec valeur par défaut, comme en Python.
    if (relire || dernier === null) {
        const { grille, erreurs } = lireSaisie(); // déstructuration d'objet
        dernier = { grille, erreurs, problemes: analyser(grille) };
        selection = null;
    }
    dessiner(dernier.grille, dernier.problemes);
    remplirTableau(dernier.grille);
    remplirListe(dernier.problemes, dernier.erreurs);
}
// -----------------------------------------------------------------------------
// 6. Démarrage : brancher les événements
// -----------------------------------------------------------------------------
function remplir(valeurs) {
    for (const v of VOIX)
        el(`saisie-${v}`).value = valeurs[v];
    rafraichir();
}
for (const v of VOIX) {
    // L'événement "input" se déclenche à chaque frappe : l'analyse est en direct.
    el(`saisie-${v}`).addEventListener("input", () => rafraichir());
}
el("bouton-exemple").addEventListener("click", () => remplir(EXEMPLE));
el("bouton-vider").addEventListener("click", () => remplir({ S: "", A: "", T: "", B: "" }));
// Redessiner quand la zone du graphique change de taille (fenêtre, téléphone).
const observateur = new ResizeObserver(() => rafraichir(false));
observateur.observe(el("schema"));
remplir(EXEMPLE);
//# sourceMappingURL=main.js.map