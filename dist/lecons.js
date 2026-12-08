// =============================================================================
// lecons.ts : le contenu des leçons
// =============================================================================
//
// Uniquement des données : le texte des leçons, leurs exemples sonores et
// leurs questions. L'affichage est dans vue-lecons.ts.
//
// Le texte est écrit en HTML (<p>, <b>, <ul>...). Il vient de nous, pas de
// l'utilisateur : on peut donc l'insérer tel quel dans la page.
// Deux marqueurs spéciaux sont remplacés par des tableaux calculés :
//   {{tessitures}}      -> le tableau des tessitures (tessitures.ts)
//   {{degres:do}}       -> les accords de chaque degré dans une tonalité
//   {{suites}}          -> les enchaînements naturels (harmonie.ts)
export const LECONS = [
    {
        id: "voix",
        titre: "Les quatre voix",
        resume: "Qui chante quoi, et jusqu'où chaque voix peut aller.",
        corps: `
<p>Un chœur mixte a quatre pupitres : <b>soprano</b> et <b>alto</b> (voix de femmes), <b>ténor</b> et <b>basse</b> (voix d'hommes). On écrit souvent « SATB ».</p>
<p>Chacune a un rôle :</p>
<ul>
<li><b>Soprano</b> : en général la mélodie, ce que le public retient.</li>
<li><b>Basse</b> : la fondation. C'est elle qui fait entendre l'accord : sa note est le plus souvent la <i>fondamentale</i> de l'accord.</li>
<li><b>Alto et ténor</b> : les <i>voix intérieures</i>. Elles complètent l'accord et bougent le moins possible.</li>
</ul>
<p>Chaque voix a une <b>tessiture</b> : la zone où elle chante bien. Dans un chœur amateur, restez dans la zone de confort et n'allez aux limites que brièvement.</p>
{{tessitures}}
<p>Trois règles de placement à retenir dès maintenant :</p>
<ul>
<li>Les voix restent dans l'ordre : S au-dessus de A, au-dessus de T, au-dessus de B. Si l'alto passe sous le ténor, c'est un <i>croisement</i>.</li>
<li>Pas plus d'une octave entre soprano et alto, ni entre alto et ténor. Entre ténor et basse, l'écart peut être plus grand.</li>
<li>Le ténor s'écrit en clé de sol octaviée : il sonne une octave plus bas que ce qui est écrit. Ici, toutes les notes sont données à leur hauteur réelle (do3 = do central).</li>
</ul>`,
        exemples: [
            {
                titre: "Un accord de do majeur à quatre voix",
                tonalite: "do",
                legende: "Basse do2, ténor mi3, alto sol3, soprano do4. Chaque voix est au milieu de sa tessiture.",
                voix: { S: "do4", A: "sol3", T: "mi3", B: "do2" },
                etiquettes: ["I"],
            },
        ],
        questions: [
            {
                question: "Quelle voix chante en général la mélodie ?",
                choix: ["Le soprano", "L'alto", "Le ténor", "La basse"],
                bonne: 0,
                explication: "Le soprano porte la mélodie dans la grande majorité des arrangements. On peut la confier à une autre voix, mais c'est un choix d'arrangeur plus avancé.",
            },
            {
                question: "Quel écart maximal laisser entre le soprano et l'alto ?",
                choix: ["Une quinte", "Une octave", "Deux octaves"],
                bonne: 1,
                explication: "Une octave. Au-delà, l'accord sonne creux, comme s'il y avait un trou au milieu.",
            },
            {
                question: "Une basse amateur peut-elle chanter un do2 sans effort ?",
                choix: ["Oui", "Non, c'est trop grave", "Non, c'est trop aigu"],
                bonne: 0,
                explication: "Oui : do2 est au milieu de la zone de confort de la basse (sol1 à do3).",
            },
        ],
    },
    {
        id: "accords",
        titre: "Les accords d'une tonalité",
        resume: "Construire un accord sur chaque note de la gamme, et repérer les trois piliers I, IV et V.",
        corps: `
<p>Dans une tonalité, on construit un accord sur chaque note de la gamme en <b>empilant des tierces</b> : on prend une note sur deux. Sur do : do, (ré), mi, (fa), sol. Sur ré : ré, fa, la. Et ainsi de suite.</p>
<p>On nomme chaque accord par le <b>degré</b> de sa note de base, en chiffres romains. En do majeur :</p>
{{degres:do}}
<p>Les trois accords majeurs sont les <b>piliers</b> :</p>
<ul>
<li><b>I</b>, la tonique : le repos, la maison.</li>
<li><b>V</b>, la dominante : la tension, qui appelle le retour à I.</li>
<li><b>IV</b>, la sous-dominante : le départ, l'éloignement.</li>
</ul>
<p>Avec I, IV et V, on peut harmoniser toutes les notes de la gamme. <b>VI</b> et <b>II</b>, mineurs, servent à varier : VI peut remplacer I, II peut remplacer IV.</p>
<p>La clé pour arranger : <b>chaque note de la mélodie appartient à trois accords</b> (elle y est fondamentale, tierce ou quinte). Devant une note, on se demande donc toujours : « quels accords la contiennent ? »</p>`,
        exemples: [
            {
                titre: "I, IV, V, I en do majeur",
                tonalite: "do",
                legende: "Écoutez le repos (I), le départ (IV), la tension (V) et le retour (I).",
                melodie: "mi4 fa4 ré4 do4",
                degres: [1, 4, 5, 1],
            },
        ],
        questions: [
            {
                question: "En do majeur, quels accords contiennent la note mi ?",
                choix: ["I, IV et VI", "I, III et VI", "IV, V et I"],
                bonne: 1,
                explication: "I (do – mi – sol), III (mi – sol – si) et VI (la – do – mi). Dans l'usage, on choisira surtout I ou VI.",
            },
            {
                question: "Quel accord crée le plus de tension vers I ?",
                choix: ["IV", "V", "VI"],
                bonne: 1,
                explication: "V, la dominante. Elle contient la sensible (si en do majeur), qui veut monter vers la tonique.",
            },
            {
                question: "En fa majeur, l'accord de IV est...",
                choix: ["sib majeur", "do majeur", "ré mineur"],
                bonne: 0,
                explication: "Le 4e degré de fa majeur est sib : IV = sib – ré – fa. Do majeur est V, ré mineur est VI.",
            },
        ],
    },
    {
        id: "disposer",
        titre: "Disposer un accord à quatre voix",
        resume: "Trois notes pour quatre voix : quelle note doubler, laquelle peut manquer.",
        corps: `
<p>Un accord a trois notes, le chœur a quatre voix : il faut <b>doubler</b> une note (la faire chanter par deux voix, à l'octave ou à l'unisson).</p>
<ul>
<li><b>On double la fondamentale</b> en priorité. C'est la plus sûre, l'accord sonne plein.</li>
<li>On évite de doubler la <b>tierce</b> d'un accord majeur : elle ressort trop.</li>
<li>On ne double <b>jamais la sensible</b> (si en do majeur, fa# en sol majeur) : les deux voix voudraient monter à la tonique et finiraient en octaves parallèles.</li>
<li>La <b>quinte</b> peut manquer : on triple alors la fondamentale. La <b>tierce ne manque jamais</b>, c'est elle qui dit si l'accord est majeur ou mineur.</li>
</ul>
<p>La méthode, dans l'ordre :</p>
<ol>
<li>Le soprano est donné par la mélodie.</li>
<li>La basse prend la fondamentale de l'accord.</li>
<li>Regardez quelles notes de l'accord manquent encore, et donnez-les à l'alto et au ténor, au plus près de leurs notes précédentes.</li>
</ol>`,
        exemples: [
            {
                titre: "Trois dispositions de do majeur sous le même do4",
                tonalite: "do",
                legende: "1 : fondamentale doublée, la bonne solution. 2 : tierce (mi) doublée, plus dur. 3 : sans tierce, l'accord est vide (on ne sait plus s'il est majeur ou mineur). Écoutez la différence.",
                voix: { S: "do4 do4 do4", A: "sol3 mi3 sol3", T: "mi3 mi3 do3", B: "do2 do2 do2" },
                etiquettes: ["bien", "tierce ×2", "sans tierce"],
            },
        ],
        questions: [
            {
                question: "Pour un accord de sol majeur à quatre voix, quelle note doubler en priorité ?",
                choix: ["sol", "si", "ré"],
                bonne: 0,
                explication: "sol, la fondamentale.",
            },
            {
                question: "Quelle note d'un accord peut-on omettre ?",
                choix: ["La fondamentale", "La tierce", "La quinte"],
                bonne: 2,
                explication: "La quinte. On triple alors la fondamentale. La tierce, elle, donne la couleur majeure ou mineure.",
            },
            {
                question: "En sol majeur, dans l'accord de V (ré – fa# – la), peut-on doubler fa# ?",
                choix: ["Oui, comme n'importe quelle note", "Non, c'est la sensible"],
                bonne: 1,
                explication: "fa# est la sensible de sol majeur : on ne la double jamais.",
            },
        ],
    },
    {
        id: "enchainer",
        titre: "Enchaîner deux accords",
        resume: "La règle d'or : garder les notes communes, prendre le chemin le plus court.",
        corps: `
<p>Écrire un arrangement, c'est surtout passer d'un accord à l'autre. Chaque voix doit rester une petite mélodie facile à chanter.</p>
<p><b>La règle d'or</b> : si une note est commune aux deux accords, la voix qui la chante <b>la garde</b>. Les autres voix vont vers la note la plus proche du nouvel accord.</p>
<p>Entre deux voix, il y a trois mouvements possibles :</p>
<ul>
<li><b>direct</b> : les deux voix vont dans le même sens ;</li>
<li><b>contraire</b> : l'une monte, l'autre descend. C'est le plus sûr ;</li>
<li><b>oblique</b> : l'une bouge, l'autre reste.</li>
</ul>
<p>La basse peut sauter (une quarte, une quinte) : c'est elle qui fait entendre le changement d'accord. Les voix intérieures, elles, bougent de préférence d'un degré, ou restent.</p>
<p>Quand deux accords n'ont <b>aucune note commune</b> (IV → V, par exemple), faites bouger les trois voix supérieures en <b>sens contraire de la basse</b>.</p>`,
        exemples: [
            {
                titre: "I → IV → V → I, voix par voix",
                tonalite: "do",
                legende: "Entre I et IV, do est commun : le soprano le garde. Entre IV et V, aucune note commune : la basse monte, les autres voix descendent. Entre V et I, sol est commun et la sensible si monte sur do.",
                melodie: "do4 do4 si3 do4",
                degres: [1, 4, 5, 1],
            },
        ],
        questions: [
            {
                question: "Entre I (do – mi – sol) et IV (fa – la – do), quelle note est commune ?",
                choix: ["do", "mi", "sol"],
                bonne: 0,
                explication: "do. La voix qui chante do dans I le garde dans IV.",
            },
            {
                question: "IV (fa – la – do) et V (sol – si – ré) ont combien de notes communes ?",
                choix: ["Aucune", "Une", "Deux"],
                bonne: 0,
                explication: "Aucune. On fait alors bouger les voix supérieures en sens contraire de la basse, pour éviter les parallèles.",
            },
            {
                question: "Quelles voix doivent bouger le moins ?",
                choix: ["La basse", "L'alto et le ténor"],
                bonne: 1,
                explication: "Les voix intérieures. La basse, elle, a le droit de sauter.",
            },
        ],
    },
    {
        id: "fautes",
        titre: "Les fautes à éviter",
        resume: "Quintes et octaves parallèles, octaves directes, croisements : les reconnaître et les corriger.",
        corps: `
<p>Les règles d'écriture visent toutes la même chose : que chaque voix reste <b>indépendante</b> et que l'accord reste <b>plein</b>.</p>
<ul>
<li><b>Quintes et octaves parallèles</b> : deux voix à la quinte (ou à l'octave) qui bougent ensemble vers une autre quinte (ou octave). Les deux voix fusionnent, on n'en entend plus qu'une, et l'harmonie sonne creuse. C'est la faute la plus connue.</li>
<li><b>Quintes et octaves directes</b> : soprano et basse arrivent ensemble sur une quinte ou une octave, dans le même sens, avec un saut au soprano. Moins grave, à éviter entre les voix extrêmes.</li>
<li><b>Croisement</b> : une voix passe sous la voix d'en dessous. On perd le fil de chaque voix.</li>
<li><b>Sensible</b> : la sensible monte vers la tonique, au moins au soprano et à la basse.</li>
</ul>
<p><b>Comment corriger</b> : le plus souvent, il suffit de faire aller une voix en <b>mouvement contraire</b>, ou de donner une autre note de l'accord à une voix intérieure. Changer l'accord lui-même est le dernier recours.</p>`,
        exemples: [
            {
                titre: "La faute : quintes parallèles",
                tonalite: "do",
                legende: "Entre les accords 2 et 3, le ténor et la basse vont de fa–do à sol–ré : deux quintes de suite, dans le même sens. L'outil les surligne en rouge.",
                voix: { S: "do4 do4 si3 do4", A: "sol3 la3 sol3 sol3", T: "mi3 do3 ré3 mi3", B: "do2 fa2 sol2 do2" },
                etiquettes: ["I", "IV", "V", "I"],
                analyse: true,
            },
            {
                titre: "La correction",
                tonalite: "do",
                legende: "Mêmes accords, mais l'alto et le ténor descendent pendant que la basse monte (mouvement contraire) : plus aucune faute.",
                melodie: "do4 do4 si3 do4",
                degres: [1, 4, 5, 1],
                analyse: true,
            },
        ],
        questions: [
            {
                question: "La basse va de do2 à ré2 pendant que le ténor va de sol2 à la2. C'est...",
                choix: ["des quintes parallèles", "des quintes par mouvement contraire", "correct"],
                bonne: 0,
                explication: "do–sol puis ré–la : deux quintes, les deux voix montent. Ce sont des quintes parallèles.",
            },
            {
                question: "Quelle est la façon la plus simple d'éviter les parallèles ?",
                choix: ["Faire bouger toutes les voix dans le même sens", "Le mouvement contraire entre la basse et les autres voix", "Ne jamais changer d'accord"],
                bonne: 1,
                explication: "Le mouvement contraire. Si la basse monte, faites descendre les voix supérieures (et l'inverse).",
            },
        ],
    },
    {
        id: "cadences",
        titre: "Cadences et phrases",
        resume: "Les fins de phrase : la ponctuation de la musique.",
        corps: `
<p>Une <b>cadence</b>, c'est la fin d'une phrase musicale. Comme la ponctuation, elle peut être un point, une virgule ou un point d'exclamation :</p>
<ul>
<li><b>Cadence parfaite</b> (V → I) : le point final. On l'utilise à la fin d'un morceau ou d'une section.</li>
<li><b>Demi-cadence</b> (arrêt sur V) : la virgule, ou le point d'interrogation. La musique attend la suite.</li>
<li><b>Cadence plagale</b> (IV → I) : la conclusion douce, celle de l'« Amen ».</li>
<li><b>Cadence rompue</b> (V → VI) : la surprise. On attendait I, on entend VI, et la phrase repart.</li>
</ul>
<p>Pour le reste de la phrase, certains enchaînements sont plus naturels que d'autres. Ce tableau résume l'usage :</p>
{{suites}}
<p>À éviter en particulier : <b>V → IV</b>, qui sonne « à reculons ».</p>`,
        exemples: [
            {
                titre: "Les quatre cadences en do majeur",
                tonalite: "do",
                legende: "Accords 1–2 : parfaite (V → I). 3–4 : demi-cadence (I → V). 5–6 : plagale (IV → I). 7–8 : rompue (V → VI).",
                melodie: "ré4 do4 mi4 ré4 do4 do4 si3 do4",
                degres: [5, 1, 1, 5, 4, 1, 5, 6],
            },
        ],
        questions: [
            {
                question: "Une phrase qui s'arrête sur V, c'est...",
                choix: ["une cadence parfaite", "une demi-cadence", "une cadence plagale"],
                bonne: 1,
                explication: "Une demi-cadence : la musique s'arrête sur une tension.",
            },
            {
                question: "Après V, quel accord est le plus naturel ?",
                choix: ["IV", "I", "II"],
                bonne: 1,
                explication: "I (ou VI pour une surprise). V → IV est à éviter.",
            },
            {
                question: "On veut surprendre l'auditeur à la fin d'une phrase. On utilise...",
                choix: ["V → I", "V → VI", "IV → I"],
                bonne: 1,
                explication: "V → VI, la cadence rompue. Elle relance souvent une dernière phrase qui, elle, finira par V → I.",
            },
        ],
    },
    {
        id: "recette",
        titre: "La recette pour harmoniser une mélodie",
        resume: "Les étapes dans l'ordre, et quoi faire quand on est bloqué.",
        corps: `
<p>Quand on est bloqué au milieu d'un arrangement, c'est souvent qu'on a tout fait en même temps. Suivez ces étapes, <b>dans cet ordre</b> :</p>
<ol>
<li><b>Trouver la tonalité</b> : regardez l'armure et la dernière note de la mélodie (souvent la tonique).</li>
<li><b>Placer les cadences d'abord</b> : repérez les fins de phrase. V → I à la fin du morceau, V (demi-cadence) aux pauses intermédiaires.</li>
<li><b>Lister les accords possibles</b> sous chaque note : ceux qui la contiennent, en commençant par I, IV, V.</li>
<li><b>Choisir les accords</b> en suivant les enchaînements naturels. Une note répétée peut garder son accord ou en changer. Changez plutôt d'accord sur les temps forts.</li>
<li><b>Écrire la basse</b> sur les fondamentales, en mouvement contraire au soprano quand c'est possible. Chantez-la seule : elle doit être une ligne agréable.</li>
<li><b>Remplir l'alto et le ténor</b> : notes communes gardées, chemin le plus court, accord complet.</li>
<li><b>Vérifier et écouter</b> : cherchez les parallèles, et chantez chaque voix seule.</li>
</ol>
<p><b>Quand je suis bloqué</b>, j'essaie dans cet ordre :</p>
<ul>
<li>Changer la disposition de l'alto ou du ténor (une autre note du même accord).</li>
<li>Changer l'octave de la basse, ou la faire aller en sens contraire du soprano.</li>
<li>Changer l'accord <i>précédent</i> : le problème vient souvent de là.</li>
<li>Revenir à I, IV, V : les accords les plus simples sont souvent les meilleurs.</li>
<li>Accepter une petite liberté dans une voix intérieure plutôt qu'une faute entre soprano et basse.</li>
</ul>
<p>L'<b>exercice guidé</b> suit exactement ces étapes, note par note.</p>`,
        exemples: [],
        questions: [
            {
                question: "Par quoi commence-t-on, une fois la tonalité trouvée ?",
                choix: ["La première note", "Les cadences de fin de phrase", "La partie d'alto"],
                bonne: 1,
                explication: "Les cadences. Quand on sait où l'on va, le chemin est plus facile à trouver.",
            },
            {
                question: "Je trouve des octaves parallèles entre l'alto et la basse. Mon premier réflexe ?",
                choix: ["Changer tout l'accord", "Donner une autre note de l'accord à l'alto", "Supprimer l'alto"],
                bonne: 1,
                explication: "Changer la note d'une voix intérieure suffit presque toujours, sans toucher à l'harmonie.",
            },
        ],
    },
];
//# sourceMappingURL=lecons.js.map