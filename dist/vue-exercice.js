// =============================================================================
// vue-exercice.ts : l'exercice guidé, note par note et étape par étape
// =============================================================================
//
// Pour chaque note de la mélodie, trois étapes, dans l'ordre de la recette :
//   1. choisir l'accord (parmi ceux qui contiennent la note) ;
//   2. choisir la note de basse ;
//   3. choisir la place de l'alto et du ténor.
// À chaque étape, l'application propose les possibilités, explique leurs
// qualités et leurs défauts, et peut donner un indice. C'est vous qui
// choisissez.
import { nomFrancais } from "./notes.js";
import { analyser } from "./analyse.js";
import { TONALITES, CHIFFRES, accordSur, accordsContenant, bassesPossibles, classerDispositions, conseilAccord, grilleDe, meilleurArrangement, nomAccord, notesAccord, placeDans, roleDans, } from "./harmonie.js";
import { MELODIES, notesMidi } from "./melodies.js";
import { creer, creerFigure, ecrire, lire } from "./commun.js";
// `as` dans un import renomme ce qu'on importe (comme `import x as y` en Python).
import { echapper as echapperTexte } from "./dessin.js";
import { jouer, jouerSuite } from "./son.js";
// Décrit le mouvement d'une voix : « monte d'une quarte », « descend d'un triton »...
function mouvement(avant, apres) {
    if (avant === apres)
        return "reste sur la même note";
    const noms = ["", "d'une seconde", "d'une seconde", "d'une tierce", "d'une tierce", "d'une quarte", "d'un triton",
        "d'une quinte", "d'une sixte", "d'une sixte", "d'une septième", "d'une septième", "d'une octave"];
    const ecart = Math.min(Math.abs(apres - avant), 12);
    return `${apres > avant ? "monte" : "descend"} ${noms[ecart]}${Math.abs(apres - avant) > 12 ? " ou plus" : ""}`;
}
export function initExercice(racine, allerA, ouvrirAtelier) {
    // ---------------------------------------------------------------------------
    // Structure de la page (créée une fois)
    // ---------------------------------------------------------------------------
    racine.innerHTML = `
    <div class="barre-exercice">
      <label for="ex-choix">Mélodie</label>
      <select id="ex-choix"></select>
      <button type="button" class="bouton" id="ex-recommencer">Recommencer</button>
    </div>
    <div id="ex-perso" class="perso" hidden>
      <label for="ex-notes">Vos notes (soprano)</label>
      <input id="ex-notes" autocomplete="off" spellcheck="false" placeholder="ex. sol3 sol3 la3 si3 la3 sol3">
      <label for="ex-tonalite">Tonalité</label>
      <select id="ex-tonalite"></select>
      <button type="button" class="bouton principal" id="ex-commencer">Commencer</button>
      <p class="erreur" id="ex-erreur" hidden></p>
    </div>
    <p class="chapo" id="ex-conseil"></p>
    <div id="ex-figure"></div>
    <div class="outils">
      <button type="button" class="bouton" id="ex-ecouter">▶ Écouter jusqu'ici</button>
      <button type="button" class="bouton" id="ex-melodie">▶ La mélodie seule</button>
      <button type="button" class="bouton" id="ex-retour">↶ Revenir en arrière</button>
    </div>
    <section class="panneau-etape" id="ex-etape"></section>`;
    // `querySelector` avec un type : renvoie le bon type d'élément.
    const q = (sel) => racine.querySelector(sel);
    const choixMelodie = q("#ex-choix");
    const zonePerso = q("#ex-perso");
    const champNotes = q("#ex-notes");
    const choixTonalite = q("#ex-tonalite");
    const erreurPerso = q("#ex-erreur");
    const panneau = q("#ex-etape");
    const figure = creerFigure(q("#ex-figure"));
    choixMelodie.innerHTML =
        MELODIES.map((m) => `<option value="${m.id}">${m.titre} · ${m.niveau}</option>`).join("") +
            `<option value="perso">Ma propre mélodie…</option>`;
    choixTonalite.innerHTML = Object.values(TONALITES).map((t) => `<option value="${t.id}">${t.nom}</option>`).join("");
    // `Object.values(obj)` : la liste des valeurs d'un objet, comme dict.values().
    let etat = null;
    // ---------------------------------------------------------------------------
    // Démarrer un exercice
    // ---------------------------------------------------------------------------
    function demarrer(titre, melodie, t, notes) {
        etat = { titre, melodie, t, notes, pas: [], etape: "accord", degre: null, basse: null, renversements: false, apercu: null };
        q("#ex-conseil").textContent = melodie?.conseil ?? `Votre mélodie, en ${t.nom}.`;
        rendre();
    }
    function demarrerMelodie(id) {
        ecrire("exercice-melodie", id);
        if (id === "perso") {
            zonePerso.hidden = false;
            etat = null;
            q("#ex-conseil").textContent = "Tapez une mélodie simple (de préférence sans altérations hors de la gamme), choisissez sa tonalité, puis Commencer.";
            figure.maj({ S: [], A: [], T: [], B: [] });
            panneau.innerHTML = "";
            return;
        }
        zonePerso.hidden = true;
        const m = MELODIES.find((x) => x.id === id) ?? MELODIES[0];
        demarrer(m.titre, m, TONALITES[m.tonalite], notesMidi(m.notes) ?? []);
    }
    function demarrerPerso() {
        const notes = notesMidi(champNotes.value);
        const t = TONALITES[choixTonalite.value];
        let message = "";
        if (notes === null || notes.length < 2)
            message = "Écrivez au moins deux notes valides, séparées par des espaces (ex. sol3 la3 si3).";
        else if (notes.some((n) => accordsContenant(t, n).length === 0))
            message = `Certaines notes n'appartiennent pas à la gamme de ${t.nom}. Vérifiez la tonalité ou les altérations.`;
        else if (meilleurArrangement(t, notes) === null)
            message = "Cette mélodie sort de la tessiture du soprano ou ne peut pas être harmonisée à quatre voix. Essayez une autre octave.";
        erreurPerso.hidden = message === "";
        erreurPerso.textContent = message;
        if (message === "" && notes !== null)
            demarrer("Ma mélodie", null, t, notes);
    }
    // ---------------------------------------------------------------------------
    // Fonctions de calcul sur l'état
    // ---------------------------------------------------------------------------
    // Les fonctions ci-dessous prennent `e: Etat` (jamais null) : c'est à
    // l'appelant de vérifier. TypeScript l'impose grâce au type strict.
    const indice = (e) => e.pas.length;
    const precedent = (e) => {
        const p = e.pas[e.pas.length - 1];
        // `p === undefined` quand le tableau est vide (premier accord).
        return p === undefined ? null : { accord: accordSur(e.t, p.degre), disposition: p.disposition };
    };
    // La grille affichée : mélodie complète au soprano, accords terminés, et
    // l'accord en cours de construction (basse, aperçu).
    function grilleAffichee(e) {
        const g = grilleDe(e.pas.map((p) => p.disposition));
        const sop = [...e.notes]; // copie du tableau
        const i = indice(e);
        const A = [...g.A], T = [...g.T], B = [...g.B];
        if (e.apercu) {
            A.push(e.apercu.disposition.A);
            T.push(e.apercu.disposition.T);
            B.push(e.apercu.disposition.B);
        }
        else if (e.basse !== null && i < e.notes.length) {
            A.push(null);
            T.push(null);
            B.push(e.basse);
        }
        return { S: sop, A, T, B };
    }
    function chiffresAffiches(e) {
        const c = e.pas.map((p) => CHIFFRES[p.degre]);
        if (e.degre !== null)
            c.push(CHIFFRES[e.degre]);
        return c;
    }
    // Ce que l'algorithme ferait, en gardant les choix déjà faits.
    function suggestion(e) {
        const imposes = e.pas.map((p) => p.degre);
        const solution = meilleurArrangement(e.t, e.notes, imposes);
        return solution?.[indice(e)] ?? null;
    }
    // ---------------------------------------------------------------------------
    // Affichage
    // ---------------------------------------------------------------------------
    function rendre() {
        if (etat === null)
            return;
        const e = etat;
        const g = grilleAffichee(e);
        const fini = e.etape === "fini";
        figure.maj(g, {
            bemols: e.t.bemols,
            chiffres: chiffresAffiches(e),
            colonne: fini ? null : indice(e),
            longueur: e.notes.length,
            problemes: fini ? analyser(g, e.t.bemols) : [],
        });
        q("#ex-retour").disabled = e.pas.length === 0 && e.etape === "accord";
        panneau.innerHTML = "";
        if (fini)
            rendreFin(e);
        else
            rendreEtape(e);
    }
    // L'en-tête commun aux trois étapes.
    function entete(e) {
        const i = indice(e);
        const nom = nomFrancais(e.notes[i], e.t.bemols);
        const etapes = [["accord", "1. Accord"], ["basse", "2. Basse"], ["voix", "3. Alto et ténor"]];
        // `[Etape, string][]` : un tableau de « tuples » (paires de types fixés),
        // comme `list[tuple[Etape, str]]` en Python.
        const pastilles = etapes.map(([id, texte]) => `<span class="pastille ${id === e.etape ? "actif" : ""}">${texte}</span>`).join("");
        return creer("div", "entete-etape", `<p class="ou">Note ${i + 1} sur ${e.notes.length} : <b>${nom}</b> · ${e.t.nom}</p><div class="pastilles">${pastilles}</div>`);
    }
    function boiteConseil(c) {
        const libelle = { bon: "Bon choix", possible: "Possible", faible: "À éviter" }[c.qualite];
        // ↑ un objet créé et lu dans la foulée : une façon compacte de faire un « switch ».
        return creer("div", `conseil ${c.qualite}`, `<b>${libelle}.</b> ${echapperTexte(c.texte)}`);
    }
    function boutonContinuer(texte, action) {
        const b = creer("button", "bouton principal", texte);
        b.type = "button";
        b.addEventListener("click", action);
        return b;
    }
    function rendreEtape(e) {
        panneau.append(entete(e));
        if (e.etape === "accord")
            rendreAccord(e);
        else if (e.etape === "basse")
            rendreBasse(e);
        else
            rendreVoix(e);
    }
    // --- Étape 1 : l'accord ----------------------------------------------------
    function rendreAccord(e) {
        const i = indice(e);
        const note = e.notes[i];
        const place = placeDans(i, e.notes.length);
        const prec = e.pas[i - 1]?.degre ?? null;
        const rappel = {
            debut: "Premier accord : on installe la tonalité.",
            milieu: "",
            "avant-derniere": "Avant-dernière note : on prépare la cadence finale.",
            derniere: "Dernière note : c'est la cadence, le point final.",
        }[place];
        panneau.append(creer("p", "aide", `Quels accords contiennent <b>${nomFrancais(note, e.t.bemols)}</b> ? Choisissez-en un.${rappel ? " " + rappel : ""}` +
            (prec !== null ? ` L'accord précédent est <b>${CHIFFRES[prec]}</b>.` : "")));
        const liste = creer("div", "options");
        const retour = creer("div", "retour");
        for (const { degre, role } of accordsContenant(e.t, note)) {
            // Déstructuration dans la boucle : chaque élément est un objet
            // { degre, role }, on récupère directement ses deux champs.
            const b = creer("button", `option${e.degre === degre ? " choisi" : ""}`, `<span class="grand">${CHIFFRES[degre]}</span><span>${nomAccord(e.t, degre)} <small>(${notesAccord(e.t, degre)})</small><br><small>la mélodie est la ${role}</small></span>`);
            b.type = "button";
            b.addEventListener("click", () => {
                e.degre = degre;
                rendre();
            });
            liste.append(b);
        }
        panneau.append(liste, retour);
        if (e.degre !== null) {
            const d = e.degre;
            retour.append(boiteConseil(conseilAccord(prec, d, place)));
            retour.append(boutonContinuer(`Continuer avec ${CHIFFRES[d]} →`, () => {
                e.etape = "basse";
                rendre();
            }));
        }
        ajouterIndice(e, () => {
            const s = suggestion(e);
            if (s === null)
                return "Pas de suggestion : les choix précédents bloquent la suite. Revenez en arrière d'un accord.";
            const c = conseilAccord(prec, s.degre, place);
            return `Un arrangeur choisirait sans doute <b>${CHIFFRES[s.degre]}</b> (${nomAccord(e.t, s.degre)}). ${echapperTexte(c.texte)} Ce n'est pas la seule bonne réponse.`;
        });
    }
    // --- Étape 2 : la basse ----------------------------------------------------
    function rendreBasse(e) {
        if (e.degre === null)
            return;
        const i = indice(e);
        const a = accordSur(e.t, e.degre);
        const prec = precedent(e);
        panneau.append(creer("p", "aide", `La basse prend en général la <b>fondamentale</b> de l'accord (${notesAccord(e.t, e.degre).split(" – ")[0]}). ` +
            `Il reste à choisir son octave : ${prec ? "plutôt proche de la basse précédente, et si possible en sens contraire du soprano." : "au milieu de la tessiture de la basse."}`));
        // Pour chaque basse possible : la meilleure disposition qu'elle permet.
        const candidats = bassesPossibles(a, e.renversements)
            .map((b) => ({ b, evals: classerDispositions(e.t, a, e.notes[i], prec, { basse: b }) }))
            .filter((x) => x.evals.length > 0);
        const meilleur = Math.min(...candidats.map((x) => x.evals[0].cout));
        const liste = creer("div", "options");
        for (const { b, evals } of candidats) {
            const role = roleDans(a, b) === "fondamentale" ? "fondamentale" : "tierce (1er renversement)";
            const mvt = prec ? `basse ${mouvement(prec.disposition.B, b)}` : "";
            const fautes = evals[0].problemes.filter((p) => p.voix.includes("B")).map((p) => p.regle.toLowerCase());
            const etoile = evals[0].cout === meilleur ? `<span class="badge">conseillé</span>` : "";
            const bouton = creer("button", `option${e.basse === b ? " choisi" : ""}`, `<span class="grand">${nomFrancais(b, e.t.bemols)}</span><span>${role}${etoile}<br><small>${mvt}</small>` +
                (fautes.length ? `<br><small class="mal">attention : ${fautes.join(", ")}</small>` : "") + `</span>`);
            bouton.type = "button";
            bouton.addEventListener("click", () => {
                e.basse = b;
                rendre();
            });
            liste.append(bouton);
        }
        panneau.append(liste);
        const renv = creer("label", "case", `<input type="checkbox" ${e.renversements ? "checked" : ""}> Proposer aussi la basse sur la tierce (renversement, plus avancé)`);
        renv.querySelector("input")?.addEventListener("change", (ev) => {
            e.renversements = ev.target.checked;
            e.basse = null;
            rendre();
        });
        panneau.append(renv);
        if (e.basse !== null) {
            panneau.append(boutonContinuer("Continuer : placer l'alto et le ténor →", () => {
                e.etape = "voix";
                rendre();
            }));
        }
        ajouterIndice(e, () => {
            const s = suggestion(e);
            const b = candidats.find((x) => x.evals[0].cout === meilleur)?.b;
            if (b === undefined)
                return "";
            return `La basse ${nomFrancais(b, e.t.bemols)} permet la meilleure suite.` +
                (s && s.degre === e.degre && s.disposition.B !== b ? ` Sur l'ensemble du morceau, l'outil choisirait plutôt ${nomFrancais(s.disposition.B, e.t.bemols)}.` : "");
        });
    }
    // --- Étape 3 : alto et ténor -----------------------------------------------
    function rendreVoix(e) {
        if (e.degre === null || e.basse === null)
            return;
        const i = indice(e);
        const a = accordSur(e.t, e.degre);
        const evals = classerDispositions(e.t, a, e.notes[i], precedent(e), { basse: e.basse });
        panneau.append(creer("p", "aide", "Donnez à l'alto et au ténor les notes de l'accord qui manquent, en gardant les notes communes et en bougeant le moins possible. " +
            "Survolez une proposition pour la voir sur le graphique, cliquez pour la choisir."));
        const liste = creer("div", "cartes");
        const ajouterCarte = (ev, k) => {
            const d = ev.disposition;
            const pour = ev.pour.map((x) => `<li class="bien">${echapperTexte(x)}</li>`).join("");
            const contre = ev.contre.map((x) => `<li class="mal">${echapperTexte(x)}</li>`).join("");
            const carte = creer("button", "carte", `<span class="titre-carte">Alto ${nomFrancais(d.A, e.t.bemols)} · Ténor ${nomFrancais(d.T, e.t.bemols)}${k === 0 ? `<span class="badge">conseillé</span>` : ""}</span><ul>${pour}${contre}</ul>`);
            carte.type = "button";
            carte.addEventListener("mouseenter", () => { e.apercu = ev; rendreFigureSeule(); });
            carte.addEventListener("focus", () => { e.apercu = ev; rendreFigureSeule(); });
            carte.addEventListener("mouseleave", () => { e.apercu = null; rendreFigureSeule(); });
            carte.addEventListener("click", () => {
                e.pas.push({ degre: e.degre, disposition: d });
                e.degre = null;
                e.basse = null;
                e.apercu = null;
                e.etape = e.pas.length === e.notes.length ? "fini" : "accord";
                if (e.etape === "fini")
                    enregistrerReussite(e);
                rendre();
            });
            liste.append(carte);
        };
        evals.slice(0, 4).forEach(ajouterCarte); // `.slice(0, 4)` : les 4 premiers, comme liste[:4]
        panneau.append(liste);
        if (evals.length > 4) {
            const plus = creer("button", "bouton", `Voir les ${evals.length - 4} autres possibilités`);
            plus.type = "button";
            plus.addEventListener("click", () => {
                evals.slice(4).forEach((ev, k) => ajouterCarte(ev, k + 4));
                plus.remove();
            });
            panneau.append(plus);
        }
    }
    // Redessine la figure sans reconstruire le panneau (pour l'aperçu au survol).
    function rendreFigureSeule() {
        if (etat === null)
            return;
        figure.maj(grilleAffichee(etat), {
            bemols: etat.t.bemols, chiffres: chiffresAffiches(etat), colonne: indice(etat), longueur: etat.notes.length,
        });
    }
    function ajouterIndice(e, texte) {
        const b = creer("button", "bouton discret", "💡 Que ferait un arrangeur ?");
        b.type = "button";
        const p = creer("p", "indice");
        p.hidden = true;
        b.addEventListener("click", () => {
            p.innerHTML = texte();
            p.hidden = false;
        });
        panneau.append(b, p);
        void e; // `e` n'est pas utilisé ici directement ; `void` évite l'avertissement
    }
    // --- Fin de l'exercice ------------------------------------------------------
    function rendreFin(e) {
        const g = grilleDe(e.pas.map((p) => p.disposition));
        const problemes = analyser(g, e.t.bemols);
        const erreurs = problemes.filter((p) => p.gravite === "erreur").length;
        panneau.append(creer("h3", "", erreurs === 0 ? "Arrangement terminé, sans faute !" : `Arrangement terminé, avec ${erreurs} faute${erreurs > 1 ? "s" : ""} à revoir`));
        panneau.append(creer("p", "aide", `Vos accords : <b>${e.pas.map((p) => CHIFFRES[p.degre]).join(" – ")}</b>. Écoutez le résultat, puis comparez avec la solution de l'outil.`));
        if (problemes.length > 0) {
            const ul = creer("ul", "liste-fautes");
            ul.innerHTML = problemes.map((p) => `<li class="${p.gravite}"><b>${p.regle}</b> ${p.accords.length ? `(accord${p.accords.length > 1 ? "s" : ""} ${p.accords.join("→")})` : ""} : ${echapperTexte(p.detail)}</li>`).join("");
            panneau.append(ul);
        }
        const actions = creer("div", "outils");
        const comparer = creer("button", "bouton principal", "Comparer avec la solution de l'outil");
        comparer.type = "button";
        const zoneSolution = creer("div", "solution");
        comparer.addEventListener("click", () => {
            const s = meilleurArrangement(e.t, e.notes);
            if (s === null)
                return;
            zoneSolution.innerHTML = `<h3>La solution de l'outil</h3><p class="aide">Accords : <b>${s.map((p) => CHIFFRES[p.degre]).join(" – ")}</b>. ` +
                `${s.filter((p, k) => p.degre === e.pas[k].degre).length} accord(s) sur ${s.length} identiques aux vôtres. Il y a souvent plusieurs bonnes réponses : écoutez les deux.</p>`;
            const fig = creerFigure(zoneSolution);
            const gs = grilleDe(s.map((p) => p.disposition));
            const chiffres = s.map((p) => CHIFFRES[p.degre]);
            fig.maj(gs, { bemols: e.t.bemols, chiffres });
            const ecouter = creer("button", "bouton", "▶ Écouter la solution");
            ecouter.type = "button";
            ecouter.addEventListener("click", () => jouer(gs, { surAccord: (k) => fig.maj(gs, { bemols: e.t.bemols, chiffres, colonne: k }) }));
            zoneSolution.append(ecouter);
            comparer.remove();
        });
        actions.append(comparer);
        if (e.melodie?.arrangement) {
            const id = e.melodie.arrangement;
            const voir = creer("button", "bouton", "Lire l'arrangement commenté");
            voir.type = "button";
            voir.addEventListener("click", () => allerA("arrangements", id));
            actions.append(voir);
        }
        const atelier = creer("button", "bouton", "Retoucher dans l'atelier libre");
        atelier.type = "button";
        atelier.addEventListener("click", () => {
            const texte = (v) => g[v].map((m) => (m === null ? "-" : nomFrancais(m, e.t.bemols))).join(" ");
            ouvrirAtelier({ S: texte("S"), A: texte("A"), T: texte("T"), B: texte("B") });
        });
        actions.append(atelier);
        panneau.append(actions, zoneSolution);
    }
    function enregistrerReussite(e) {
        if (e.melodie === null)
            return;
        const faites = lire("exercices-faits", []);
        if (!faites.includes(e.melodie.id))
            ecrire("exercices-faits", [...faites, e.melodie.id]);
    }
    // ---------------------------------------------------------------------------
    // Boutons généraux
    // ---------------------------------------------------------------------------
    q("#ex-recommencer").addEventListener("click", () => demarrerMelodie(choixMelodie.value));
    q("#ex-commencer").addEventListener("click", demarrerPerso);
    choixMelodie.addEventListener("change", () => demarrerMelodie(choixMelodie.value));
    q("#ex-ecouter").addEventListener("click", () => {
        if (etat === null || etat.pas.length === 0)
            return;
        const e = etat;
        const g = grilleDe(e.pas.map((p) => p.disposition));
        jouer(g, {
            surAccord: (k) => figure.maj(grilleAffichee(e), {
                bemols: e.t.bemols, chiffres: chiffresAffiches(e), colonne: k ?? (e.etape === "fini" ? null : indice(e)), longueur: e.notes.length,
            }),
        });
    });
    q("#ex-melodie").addEventListener("click", () => { if (etat)
        jouerSuite(etat.notes); });
    q("#ex-retour").addEventListener("click", () => {
        if (etat === null)
            return;
        const e = etat;
        e.apercu = null;
        if (e.etape === "voix") {
            e.etape = "basse";
        }
        else if (e.etape === "basse") {
            e.etape = "accord";
            e.basse = null;
        }
        else {
            // Étape « accord » ou « fini » : on défait le dernier accord terminé.
            const dernier = e.pas.pop(); // `pop` retire et renvoie le dernier élément
            if (dernier) {
                e.degre = dernier.degre;
                e.basse = dernier.disposition.B;
                e.etape = "voix";
            }
        }
        rendre();
    });
    const initiale = lire("exercice-melodie", MELODIES[0].id);
    choixMelodie.value = initiale;
    demarrerMelodie(choixMelodie.value || MELODIES[0].id);
    return { afficher() { } };
}
//# sourceMappingURL=vue-exercice.js.map