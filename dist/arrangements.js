// =============================================================================
// arrangements.ts : des arrangements complets, commentés accord par accord
// =============================================================================
//
// Ces arrangements ont été calculés par harmonie.ts (meilleurArrangement),
// puis relus et commentés à la main. Ils sont écrits ici en toutes lettres,
// pour qu'un changement dans l'algorithme ne les modifie pas en silence.
//
// Les commentaires sont rangés par numéro d'accord (à partir de 1). Pour les
// accords sans commentaire, la page affiche l'analyse automatique (ce qui
// est bien fait, ce qui pose problème).
export const ARRANGEMENTS = [
    {
        id: "clair-de-lune",
        titre: "Au clair de la lune",
        tonalite: "do",
        intro: "Le premier exemple à étudier : toute la chanson tient avec deux accords, I (do – mi – sol) et V (sol – si – ré). Regardez surtout comment les voix intérieures bougent très peu pendant que la basse fait les grands sauts.",
        degres: [1, 1, 1, 5, 1, 5, 1, 1, 5, 5, 1],
        voix: {
            S: "do4 do4 do4 ré4 mi4 ré4 do4 mi4 ré4 ré4 do4",
            A: "mi3 mi3 mi3 sol3 sol3 sol3 mi3 sol3 sol3 sol3 mi3",
            T: "sol2 sol2 sol2 si2 do3 si2 do3 do3 si2 si2 do3",
            B: "do2 do2 do2 sol1 do2 sol1 do2 do2 sol1 sol1 do2",
        },
        commentaires: {
            1: "Tout commence sur I (do – mi – sol) : la tonalité est posée. La basse prend la fondamentale do, que le soprano double deux octaves plus haut. L'alto et le ténor se partagent les deux notes qui manquent, mi et sol : l'accord est complet.",
            2: "La mélodie répète do : on garde le même accord, et personne ne bouge. C'est voulu : la phrase s'installe.",
            3: "Toujours do, toujours I.",
            4: "Le soprano monte sur ré, qui n'appartient pas à I. Les accords qui contiennent ré sont V (sol – si – ré) et II. On prend V, l'accord de tension. La basse descend (do → sol) pendant que l'alto et le ténor montent d'une tierce : c'est le mouvement contraire, la meilleure protection contre les quintes et octaves parallèles.",
            5: "mi : retour à I. Le si du ténor est la sensible (le 7e degré) : il monte d'un demi-ton vers do. C'est le geste le plus naturel de la musique tonale. L'alto garde sol, note commune entre V et I.",
            6: "Le même mouvement à l'envers : la basse redescend sur sol, l'alto garde sol, le ténor redescend sur si.",
            7: "Fin de la première phrase sur I : c'est une cadence parfaite (V → I). On entend trois do et un mi, la quinte sol est omise. C'est permis : on peut supprimer la quinte, jamais la tierce, car c'est elle qui dit si l'accord est majeur ou mineur.",
            8: "La deuxième phrase commence comme la première. L'alto remonte sur sol pour retrouver un accord complet.",
            9: "ré répété : V deux fois, comme les do répétés du début. On prépare la fin.",
            11: "Cadence parfaite finale : la sensible si monte sur do (ténor), la basse descend de sol à do. Retenez la leçon de cet exemple : avec I et V seulement, on peut déjà harmoniser une chanson entière.",
        },
    },
    {
        id: "ah-vous-dirai-je",
        titre: "Ah ! vous dirai-je, maman",
        tonalite: "fa",
        intro: "Ici, la mélodie répète chaque note deux fois. L'arrangement en profite pour changer d'accord sous une même note, ce qui fait avancer la musique. On y trouve les cinq accords usuels (I, II, IV, V, VI), une demi-cadence et une cadence parfaite.",
        degres: [1, 6, 5, 1, 4, 2, 5, 4, 4, 1, 6, 2, 5, 1],
        voix: {
            S: "fa3 fa3 do4 do4 ré4 ré4 do4 sib3 sib3 la3 la3 sol3 sol3 fa3",
            A: "do3 ré3 mi3 fa3 fa3 sol3 mi3 fa3 fa3 fa3 fa3 ré3 mi3 do3",
            T: "la2 la2 do3 la2 sib2 sib2 do3 ré3 ré3 do3 ré3 sib2 sol2 la2",
            B: "fa2 ré2 do2 fa2 sib1 sol1 do2 sib2 sib2 fa2 ré2 sol1 do2 fa2",
        },
        commentaires: {
            1: "I en fa majeur (fa – la – do). Disposition serrée : alto, ténor et soprano tiennent dans une octave, le son est compact.",
            2: "fa est répété, mais on change d'accord : VI (ré – fa – la) partage deux notes avec I, fa et la. Seuls l'alto (do → ré) et la basse (fa → ré) bougent. VI est le « relatif mineur » de I : la même couleur, en plus sombre.",
            3: "Le soprano saute sur do : accord de V (do – mi – sol). L'alto monte d'un degré sur mi, la sensible. L'accord n'a pas de quinte (trois do et un mi) : plutôt que de faire sauter une voix pour aller chercher sol, on accepte un accord incomplet.",
            4: "V → I : la sensible mi (alto) monte sur fa. C'est une cadence parfaite, mais au milieu de la phrase : la mélodie continue.",
            5: "ré : accord de IV (sib – ré – fa). L'alto garde fa, note commune. La basse descend de fa à sib, une quinte : un saut tout à fait normal pour une basse.",
            6: "Encore ré, avec cette fois II (sol – sib – ré). IV et II ont deux notes communes, c'est pourquoi ils s'enchaînent si bien. Le ténor garde sib.",
            7: "Fin de la première phrase sur V : c'est une demi-cadence. Une virgule plutôt qu'un point, on attend la suite. II → V est la façon classique d'y arriver.",
            8: "Début de la deuxième phrase. L'outil signale des octaves par mouvement contraire entre soprano et basse (do et do, puis sib et sib). Juste après une demi-cadence, au moment où une nouvelle phrase commence, c'est accepté. La basse remonte pour retrouver de la place sous la mélodie.",
            9: "sib répété : on garde IV et rien ne bouge. Un accord tenu laisse respirer.",
            10: "la : I. La basse descend de sib à fa, l'alto garde fa, le ténor descend d'un degré (ré → do). Le minimum de mouvement.",
            11: "la répété : on passe à VI (ré – fa – la). Seuls le ténor (do → ré) et la basse (fa → ré) bougent, comme au 2e accord.",
            12: "sol : II, qui prépare la cadence. VI → II → V → I est une suite très fréquente : à chaque fois, la basse descend d'une quinte ou monte d'une quarte (ré → sol → do → fa). On appelle cela une « marche de quintes ».",
            13: "sol répété au soprano, l'harmonie passe à V : la tension est maximale juste avant la fin.",
            14: "Cadence parfaite finale. Ici, la sensible mi (alto) descend sur do au lieu de monter sur fa. C'est une liberté courante dans une voix intérieure, qui permet d'avoir un accord final complet (fa – la – do). Au soprano ou à la basse, on la ferait toujours monter.",
        },
    },
    {
        id: "ode-joie",
        titre: "Ode à la joie (Beethoven)",
        tonalite: "sol",
        intro: "Deux phrases de 15 notes. La première se termine sur V (demi-cadence), la seconde sur I (cadence parfaite) : c'est la forme question / réponse que l'on retrouve dans une grande partie des chansons. Comparez les fins des deux phrases.",
        degres: [1, 6, 2, 5, 1, 4, 1, 5, 1, 6, 5, 1, 1, 5, 5, 1, 6, 4, 1, 1, 4, 1, 5, 1, 6, 5, 1, 5, 1, 1],
        voix: {
            S: "si3 si3 do4 ré4 ré4 do4 si3 la3 sol3 sol3 la3 si3 si3 la3 la3 si3 si3 do4 ré4 ré4 do4 si3 la3 sol3 sol3 la3 si3 la3 sol3 sol3",
            A: "ré3 mi3 mi3 fa#3 sol3 sol3 sol3 fa#3 ré3 mi3 fa#3 sol3 sol3 fa#3 fa#3 sol3 sol3 sol3 si3 si3 sol3 sol3 fa#3 ré3 mi3 fa#3 sol3 fa#3 ré3 ré3",
            T: "sol2 sol2 la2 la2 si2 mi3 ré3 ré3 si2 si2 ré3 ré3 ré3 ré3 ré3 ré3 mi3 mi3 ré3 ré3 mi3 ré3 ré3 si2 si2 ré3 ré3 ré3 si2 si2",
            B: "sol1 mi2 la1 ré2 sol2 do3 sol2 ré2 sol2 mi2 ré2 sol2 sol2 ré2 ré2 sol2 mi2 do2 sol1 sol1 do2 sol1 ré2 sol2 mi2 ré2 sol2 ré2 sol2 sol2",
        },
        commentaires: {
            1: "I en sol majeur (sol – si – ré). La mélodie commence sur si, la tierce de l'accord : c'est très courant. La fondamentale sol est doublée par le ténor et la basse.",
            2: "si répété : VI (mi – sol – si) plutôt que de garder I. Deux notes communes, sol et si : seuls l'alto et la basse bougent.",
            3: "do : II (la – do – mi). La basse descend de mi à la (une quinte), l'alto garde mi.",
            4: "II → V, la basse monte d'une quarte (la → ré) : c'est l'enchaînement qui prépare le mieux le retour à I.",
            5: "I : la sensible fa# (alto) monte sur sol.",
            6: "IV (do – mi – sol). La basse monte d'une quarte plutôt que de descendre d'une quinte : les deux sont corrects, on choisit ce qui garde la basse au milieu de sa voix.",
            7: "IV → I : c'est le mouvement de la cadence plagale (celle de l'« Amen »), ici au milieu de la phrase.",
            9: "sol : I. La sensible fa# est à l'alto et descend sur ré au lieu de monter. Le soprano chante déjà le sol : on entend la résolution à la mélodie, et l'accord reste complet.",
            10: "VI puis V : la basse descend par degré (mi → ré) pendant que le soprano monte (sol → la). Mouvement contraire entre les voix extrêmes : le plus sûr.",
            14: "Fin de la première phrase sur V, tenu deux fois : demi-cadence. La musique s'arrête sur une tension, comme une question.",
            16: "La deuxième phrase commence comme la première, mais l'arrangement varie : VI puis IV au lieu de VI puis II.",
            19: "I avec la quinte doublée (deux ré) : le soprano monte sur ré et l'alto prend si, la note la plus proche. Une doublure de quinte est correcte, seule la tierce doublée est à éviter dans un accord majeur.",
            21: "À partir d'ici : IV → I → V → I, la formule de cadence la plus complète.",
            24: "Même situation qu'à l'accord 9 : la sensible de l'alto descend, le soprano résout sur sol.",
            28: "Le dernier V. Avec le la au soprano et le fa# à l'alto, tout tend vers sol.",
            29: "Cadence parfaite : V → I. Cette fois la phrase se termine vraiment : c'est la réponse à la question de l'accord 14.",
            30: "I tenu pour la note finale.",
        },
    },
];
//# sourceMappingURL=arrangements.js.map