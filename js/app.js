/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/app.js                                     |
|  | |___| |___| |   /  \      Rôle    : Chef d'orchestre                              |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Enchaîne connexion, chargement, personnage et site.                               |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Chef d'orchestre : intro → connexion → chargement → personnage → arrivée en ville → site.

(async () => {
    const ab = $('.appbar .ab-logo');
    if (ab) ab.innerHTML = elyxMark('#e10600', 'ab');
    Boot.startSlides();
    await Intro.play();
    await Boot.waitForConnect();
    await Boot.runLoader();

    const saved = Creator.load();
    const perso = saved ? await Creator.welcomeBack(saved) : await Creator.open(null);

    // Petit écran d'arrivée avant d'ouvrir le site
    const arrive = $('#arrive');
    arrive.innerHTML = `<div><h2>Bienvenue à Vice City</h2><p>${esc(perso.prenom)} ${esc(perso.nom)} · ${esc(perso.lieu)}</p></div>`;
    arrive.classList.remove('hidden');
    await new Promise((r) => setTimeout(r, 1900));
    arrive.classList.add('leave');
    setTimeout(() => arrive.classList.add('hidden'), 900);

    Site.start(perso);
})();
