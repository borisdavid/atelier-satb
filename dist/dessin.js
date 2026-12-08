// =============================================================================
// dessin.ts : dessiner le mouvement des voix et le tableau des notes
// =============================================================================
//
// Ces fonctions sont partagées par toutes les parties de l'application
// (leçons, exercice, arrangements, atelier). Elles ne lisent rien dans la
// page : on leur donne un élément <svg> et des données, elles dessinent.
import { VOIX, nomFrancais } from "./notes.js";
import { TESSITURES, zoneDeLaNote } from "./tessitures.js";
import { nombreAccords } from "./analyse.js";
export const COULEUR = {
    S: "var(--s)", A: "var(--a)", T: "var(--t)", B: "var(--b)",
};
// Échappe un texte avant de l'insérer dans du HTML.
export function echapper(texte) {
    return texte.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
export function dessinerVoix(svg, grille, opt = {}) {
    const W = svg.clientWidth;
    const H = svg.clientHeight;
    if (W === 0 || H === 0)
        return; // élément caché : rien à dessiner
    const n = Math.max(nombreAccords(grille), opt.longueur ?? 0);
    const bemols = opt.bemols ?? false;
    // `(x): x is number => ...` est un « prédicat de type » : après ce filtre,
    // TypeScript sait qu'il ne reste que des nombres (plus de null).
    const toutes = VOIX.flatMap((v) => grille[v]).filter((x) => x !== null);
    // On cadre sur les notes présentes, avec un peu d'air. Sans aucune note,
    // on montre toute la zone du chœur (mi1 à la4).
    const bas = toutes.length > 0 ? Math.min(...toutes) - 4 : 40;
    const haut = toutes.length > 0 ? Math.max(...toutes) + 4 : 81;
    const marge = { g: 46, d: 30, h: 14, b: opt.chiffres ? 50 : 30 };
    const pas = n <= 1 ? 0 : (W - marge.g - marge.d) / (n - 1);
    const x = (i) => (n <= 1 ? (marge.g + W - marge.d) / 2 : marge.g + i * pas);
    const y = (m) => marge.h + ((haut - m) * (H - marge.h - marge.b)) / (haut - bas);
    const morceaux = [];
    // Bande verticale derrière l'accord actif.
    if (opt.colonne != null && opt.colonne < n) {
        const largeur = Math.max(28, Math.min(pas * 0.8, 60));
        morceaux.push(`<rect x="${x(opt.colonne) - largeur / 2}" y="${marge.h - 6}" width="${largeur}" height="${H - marge.h - marge.b + 12}" rx="6" class="colonne"/>`);
    }
    // Lignes de repère : chaque do, avec son nom.
    for (let m = Math.ceil(bas / 12) * 12; m <= haut; m += 12) {
        morceaux.push(`<line x1="${marge.g}" x2="${W - marge.d}" y1="${y(m)}" y2="${y(m)}" class="repere${m === 60 ? " central" : ""}"/>`, `<text x="${marge.g - 8}" y="${y(m) + 4}" text-anchor="end" class="etiq">${nomFrancais(m)}</text>`);
    }
    // Numéros d'accords (un sur deux si la place manque) et chiffres romains.
    const saut = pas < 22 ? 2 : 1;
    for (let i = 0; i < n; i++) {
        const yBas = opt.chiffres ? H - 28 : H - 8;
        if (i % saut === 0 || i === opt.colonne) {
            morceaux.push(`<text x="${x(i)}" y="${yBas}" text-anchor="middle" class="etiq">${i + 1}</text>`);
        }
        const c = opt.chiffres?.[i]; // `?.` : n'accède à [i] que si chiffres existe
        if (c)
            morceaux.push(`<text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="chiffre">${echapper(c)}</text>`);
    }
    // Segments fautifs, surlignés.
    for (const p of opt.problemes ?? []) {
        if (p.accords.length !== 2)
            continue;
        const [i1, i2] = [p.accords[0] - 1, p.accords[1] - 1]; // « déstructuration »
        for (const v of p.voix) {
            const a = grille[v][i1], b = grille[v][i2];
            if (a == null || b == null)
                continue; // `== null` attrape null ET undefined
            const choisi = opt.selection === p ? " choisi" : "";
            morceaux.push(`<line x1="${x(i1)}" y1="${y(a)}" x2="${x(i2)}" y2="${y(b)}" class="faute ${p.gravite}${choisi}"/>`);
        }
    }
    // Une ligne brisée par voix, puis un point par note.
    for (const v of VOIX) {
        let chemin = "";
        let leverLeCrayon = true; // vrai au début et après chaque silence
        grille[v].forEach((m, i) => {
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
            morceaux.push(`<circle cx="${x(i)}" cy="${y(m)}" r="${zone === "confort" ? 5 : 7}" class="pt ${zone}" style="--c:${COULEUR[v]}"><title>${TESSITURES[v].nom}, accord ${i + 1} : ${nomFrancais(m, bemols)}</title></circle>`);
        });
        // Nom de la voix à droite de son dernier point.
        let dernier = -1;
        grille[v].forEach((m, i) => { if (m !== null)
            dernier = i; });
        const m = grille[v][dernier];
        if (dernier >= 0 && m != null) {
            morceaux.push(`<text x="${x(dernier) + 11}" y="${y(m) + 4}" class="nomvoix" style="fill:${COULEUR[v]}">${v}</text>`);
        }
    }
    svg.innerHTML = morceaux.join("");
}
// Le tableau des notes : une ligne par voix, une colonne par accord.
export function tableauNotes(grille, opt = {}) {
    const n = Math.max(nombreAccords(grille), opt.longueur ?? 0);
    const bemols = opt.bemols ?? false;
    const cls = (i) => (i === opt.colonne ? ' class="actif"' : "");
    // `Array.from({ length: n }, fn)` fabrique un tableau de n éléments,
    // comme `[fn(i) for i in range(n)]` en Python.
    const entete = `<tr><th></th>${Array.from({ length: n }, (_, i) => `<th${cls(i)}>${i + 1}</th>`).join("")}</tr>`;
    const lignes = VOIX.map((v) => {
        const cases = Array.from({ length: n }, (_, i) => {
            const m = grille[v][i];
            const actif = i === opt.colonne ? " actif" : "";
            if (m == null)
                return `<td class="vide${actif}">·</td>`;
            const vise = opt.vise?.(v, i) ? " vise" : ""; // `?.()` : n'appelle que si la fonction existe
            return `<td class="${zoneDeLaNote(v, m)}${vise}${actif}">${nomFrancais(m, bemols)}</td>`;
        }).join("");
        return `<tr><th style="color:${COULEUR[v]}">${TESSITURES[v].nom}</th>${cases}</tr>`;
    }).join("");
    const chiffres = opt.chiffres
        ? `<tr class="ligne-chiffres"><th>Accord</th>${Array.from({ length: n }, (_, i) => `<td${cls(i)}>${echapper(opt.chiffres?.[i] ?? "")}</td>`).join("")}</tr>`
        : "";
    return `<table>${entete}${lignes}${chiffres}</table>`;
}
//# sourceMappingURL=dessin.js.map