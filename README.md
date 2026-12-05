# Atelier SATB : version 1

Une page web qui vérifie un enchaînement à quatre voix (soprano, alto, ténor,
basse) pendant que vous l'écrivez :

- chaque note est comparée à la tessiture de sa voix (confort, limite, hors) ;
- les fautes d'écriture classiques sont signalées : quintes et octaves
  parallèles, quintes et octaves par mouvement contraire, quintes et octaves
  directes entre soprano et basse, croisements de voix, écarts de plus d'une
  octave, sauts de plus d'une octave ;
- un graphique montre le mouvement des voix, avec les fautes surlignées.
  Cliquez sur une correction pour la mettre en évidence.

## Lancer l'application chez vous

Il faut [Node.js](https://nodejs.org) (pour le compilateur TypeScript) et
Python (seulement pour servir la page localement).

```sh
npm install        # installe TypeScript (une seule fois)
npm run build      # compile src/*.ts en dist/*.js
npm run serve      # puis ouvrez http://localhost:8000
```

Pendant que vous modifiez le code, `npm run watch` recompile à chaque
enregistrement ; il suffit de recharger la page.

Pourquoi un serveur ? Les navigateurs refusent de charger des modules
JavaScript (`import`) depuis un fichier ouvert directement (`file://`).

## Organisation du code

Lisez les fichiers dans cet ordre : chacun explique les notions TypeScript
au moment où elles apparaissent, avec des comparaisons à Go et Python.

| Fichier | Rôle | Notions TypeScript introduites |
|---|---|---|
| `src/notes.ts` | texte ↔ nombre MIDI (« sol3 » ↔ 67) | `export`, `type`, union de littéraux, `interface`, union discriminée, `const`/`let`, `===`, `??`, template strings, fonctions fléchées |
| `src/tessitures.ts` | étendue de chaque voix | `import`, `import type`, `Record<K, V>`, opérateur `||` |
| `src/analyse.ts` | les règles d'écriture | `T \| null`, `for...of`, ternaire `? :`, `Set`, `.map`, `.sort`, étalement `...` |
| `src/main.ts` | la page : saisie, dessin, liste | génériques `<T>`, assertion `as`, DOM, événements, prédicat de type, paramètre par défaut, déstructuration |
| `index.html` | la structure et le style de la page | — |
| `tsconfig.json` | réglages du compilateur | — |

Les trois premiers fichiers ne touchent jamais à la page : ce sont des
calculs purs. C'est volontaire, pour pouvoir les réutiliser (par exemple
pour analyser un fichier MusicXML exporté de MuseScore).

## Choix faits pour cette version (à discuter)

Ils sont marqués `[CHOIX À REVOIR]` dans le code.

1. **Saisie au clavier, sans partition.** On tape les notes ; pas encore
   d'affichage en notation. La prochaine étape logique est d'afficher une
   vraie portée (bibliothèque VexFlow) et de lire des fichiers MusicXML.
2. **Pas de rythme.** Le n-ième mot de chaque voix forme le n-ième accord
   (écriture note contre note, comme les exercices d'harmonie).
3. **Pas de tonalité.** Les notes s'affichent avec des dièses (la# plutôt
   que sib). Les règles qui dépendent de la tonalité (sensible qui monte,
   doublures, septième qui descend) viendront ensuite, sans doute avec la
   bibliothèque Tonal.
4. **Tessitures prudentes pour chœur amateur**, dans `src/tessitures.ts`.
   À ajuster selon votre chœur.
5. **Notation française d'octave** : do3 = do central (C4 en anglais). Les
   deux écritures sont acceptées.
6. **Aucune dépendance** autre que TypeScript : tout le code est lisible
   ici, rien n'est caché dans une bibliothèque.

## Idées pour la suite

- Afficher la partition (VexFlow) et importer/exporter du MusicXML.
- Écouter l'enchaînement (synthèse audio dans le navigateur).
- Saisir la mélodie seule et recevoir des propositions d'accords et de
  voix intérieures, pour débloquer un arrangement.
- Indiquer la tonalité pour vérifier la sensible et les doublures.
