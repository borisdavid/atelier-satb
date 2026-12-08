// =============================================================================
// son.ts : écouter les accords dans le navigateur
// =============================================================================
//
// Le navigateur sait fabriquer du son lui-même, avec la « Web Audio API ».
// On crée un oscillateur (un son pur) par note, on règle son volume avec une
// petite enveloppe (attaque douce, extinction douce) pour imiter une voix
// tenue, et on le branche sur les haut-parleurs.
//
// Règle des navigateurs : le son ne peut démarrer qu'après un clic de
// l'utilisateur. On crée donc le « contexte audio » au premier appel.
import { VOIX } from "./notes.js";
import { nombreAccords } from "./analyse.js";
// `AudioContext | null` : rien tant qu'on n'a pas joué de son.
let contexte = null;
// Les minuteurs en cours, pour pouvoir tout arrêter.
// `ReturnType<typeof setTimeout>` : « le type que renvoie setTimeout ».
// On l'écrit ainsi car ce type diffère entre navigateur et Node.
let minuteurs = [];
let sources = [];
function obtenirContexte() {
    if (contexte === null)
        contexte = new AudioContext();
    return contexte;
}
// Fréquence en hertz d'une note MIDI : la3 (MIDI 69) = 440 Hz, et chaque
// demi-ton multiplie la fréquence par la racine 12e de 2.
export function frequence(midi) {
    return 440 * 2 ** ((midi - 69) / 12); // `**` = puissance, comme en Python
}
// Joue une note à l'instant `debut` (en secondes, horloge audio) pendant `duree`.
function jouerNote(ctx, midi, debut, duree, volume) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle"; // plus doux qu'un son carré, plus riche qu'un sinus
    osc.frequency.value = frequence(midi);
    gain.gain.setValueAtTime(0, debut);
    gain.gain.linearRampToValueAtTime(volume, debut + 0.04);
    gain.gain.setValueAtTime(volume, debut + duree - 0.08);
    gain.gain.linearRampToValueAtTime(0, debut + duree);
    osc.connect(gain); // oscillateur -> volume -> haut-parleurs
    gain.connect(ctx.destination);
    osc.start(debut);
    osc.stop(debut + duree + 0.02);
    sources.push(osc);
}
export function arreter() {
    minuteurs.forEach((m) => clearTimeout(m));
    minuteurs = [];
    sources.forEach((s) => { try {
        s.stop();
    }
    catch { /* déjà arrêté */ } });
    sources = [];
}
// Joue toute la grille, accord après accord.
// `surAccord` est appelé au début de chaque accord (pour le surligner) puis
// avec null à la fin. C'est un « rappel » (callback), comme une fonction
// passée en argument en Go ou en Python.
export function jouer(grille, opt = {}) {
    arreter();
    const ctx = obtenirContexte();
    void ctx.resume(); // `void` devant une promesse : « je n'attends pas le résultat »
    const duree = 60 / (opt.tempo ?? 72); // une noire par accord
    const depuis = opt.depuis ?? 0;
    const jusqua = opt.jusqua ?? nombreAccords(grille);
    const t0 = ctx.currentTime + 0.05;
    for (let i = depuis; i < jusqua; i++) {
        const debut = t0 + (i - depuis) * duree;
        for (const v of VOIX) {
            const m = grille[v][i];
            // La mélodie (soprano) un peu plus forte que les autres voix.
            if (m != null)
                jouerNote(ctx, m, debut, duree * 0.95, v === "S" ? 0.13 : 0.09);
        }
        minuteurs.push(setTimeout(() => opt.surAccord?.(i), (debut - ctx.currentTime) * 1000));
    }
    minuteurs.push(setTimeout(() => opt.surAccord?.(null), (t0 + (jusqua - depuis) * duree - ctx.currentTime) * 1000));
}
// Joue des notes isolées les unes après les autres (pour entendre une voix).
export function jouerSuite(notes, tempo = 96) {
    arreter();
    const ctx = obtenirContexte();
    void ctx.resume();
    const duree = 60 / tempo;
    notes.forEach((m, i) => jouerNote(ctx, m, ctx.currentTime + 0.05 + i * duree, duree * 0.9, 0.13));
}
//# sourceMappingURL=son.js.map