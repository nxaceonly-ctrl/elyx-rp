/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/site.js                                    |
|  | |___| |___| |   /  \      Rôle    : Navigation & vitrines                         |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Sections, galeries vidéo, visionneuse, page profil.                               |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Le site une fois en ville : navigation, vitrines des HUD, visionneuse, profil.

const Site = (() => {
    const VIEWS = [
        ['accueil', 'Accueil'], ['hud', 'HUD'], ['annonces', 'Annonces'], ['telephone', 'Téléphone'],
        ['tablettes', 'Tablettes'], ['identite', 'Identité visuelle'], ['staff', 'Staff'], ['profil', 'Profil'],
    ];
    const INFO = {
        hud: ['HUD en jeu', 'Inventaire, menu joueur F5 et notifications. Tout est faisable en NUI sur FiveM.'],
        annonces: ['Annonces', 'Entreprises, Weazel News, Gouvernement, LSPD, FIB… Chaque annonce a son animation Vice City.'],
        telephone: ['Téléphone', 'Les applis du serveur, l’historique des annonces et le mode « Ne pas déranger ».'],
        tablettes: ['Tablettes', 'F6 pour les entreprises, F7 pour les organisations. Même tablette, contenu différent.'],
        identite: ['Identité visuelle', 'Logo animé en 4 couleurs, écran de chargement, bannière, drapeau, coma, patch notes, papiers.'],
    };
    let perso = null, list = [], idx = 0;

    const card = (it, i) => `<button class="card glass" type="button" data-i="${i}">
        <div class="vid"><video src="media/${it.f}.mp4" muted loop playsinline preload="metadata"></video>
          ${it.k ? `<span class="key"><span class="kbd">${it.k}</span></span>` : ''}<span class="zoom">${ic('expand')}</span></div>
        <div class="txt"><b>${esc(it.t)}</b><small>${esc(it.d)}</small></div></button>`;

    // Ne joue que les vidéos visibles (économise la batterie sur mobile)
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }), { threshold: 0.25 });
    const watch = (root) => $$('video', root).forEach((v) => io.observe(v));

    function gallery(key, filter) {
        const items = ELYX_DATA[key].filter((it) => !filter || it.c === filter);
        const view = $('#v-' + key);
        const cats = [...new Set(ELYX_DATA[key].map((it) => it.c).filter(Boolean))];
        const chips = cats.length ? `<div class="chips">${['Tout', ...cats].map((c) => `<button type="button" data-c="${c}" class="${(filter || 'Tout') === c ? 'on' : ''}">${c}</button>`).join('')}</div>` : '';
        view.innerHTML = `<div class="vh"><div><h2>${INFO[key][0]}</h2><p>${INFO[key][1]}</p></div>${chips}</div>
          <div class="grid">${items.map(card).join('')}</div>`;
        $$('.chips button', view).forEach((b) => b.addEventListener('click', () => gallery(key, b.dataset.c === 'Tout' ? null : b.dataset.c)));
        $$('.card', view).forEach((c) => c.addEventListener('click', () => openLb(items, +c.dataset.i)));
        watch(view);
    }

    function home() {
        const count = (k) => ELYX_DATA[k].length;
        $('#v-accueil').innerHTML = `<div class="hero">
            <div><h1>Bienvenue dans ma ville, <span>${esc(perso.prenom)}</span></h1>
              <p>Tous les HUD d’ELYX RP réunis au même endroit : l’inventaire, le menu F5, les annonces, le téléphone, les tablettes et l’identité du serveur.</p>
              <div class="row"><a class="btn red" href="#hud">Voir les HUD</a><a class="btn" href="#profil">Mes papiers</a></div></div>
            <div class="screen-mock"><video src="media/ELYX_ecran_chargement.mp4" muted loop playsinline autoplay></video></div></div>
          <div class="stats">${[['hud', 'HUD en jeu'], ['annonces', 'annonces animées'], ['tablettes', 'tablettes'], ['identite', 'visuels du serveur']].map(([k, l]) => `<a class="glass" href="#${k}"><b>${count(k)}</b><small>${l}</small></a>`).join('')}</div>
          <footer><span>ELYX RP · Vice City</span><span>Propriété de ELYX &amp; Seven</span></footer>`;
        watch($('#v-accueil'));
    }

    function profile() {
        const p = perso;
        const age = Math.floor((Date.now() - new Date(p.naissance)) / 31557600000);
        const av = p.photo ? `style="background-image:url('${p.photo}')"` : '';
        $('#v-profil').innerHTML = `<div class="vh"><div><h2>Mon profil</h2><p>Tes papiers officiels de l’État de Leonida. Passe le doigt ou la souris sur une carte pour la faire bouger.</p></div></div>
          <div class="prof"><div class="cards"><h3>Carte d’identité</h3><div class="idbox" id="pId"></div><h3>Permis de conduire</h3><div class="idbox" id="pPc"></div></div>
          <aside class="glass"><div class="who"><div class="av" ${av}>${p.photo ? '' : esc(p.prenom.charAt(0))}</div><div><h3>${esc(p.prenom)} ${esc(p.nom)}</h3><span class="tag">Citoyen depuis le ${Cards.fmt(p.cree)}</span></div></div>
            <div class="kv">${[['Âge', `${age} ans`], ['Né(e) à', p.lieu], ['Sexe', p.sexe === 'F' ? 'Femme' : 'Homme'], ['Taille', Cards.height(p.taille)], ['Nationalité', p.nationalite], ['N° d’identité', p.idNum], ['N° de permis', p.pcNum], ['Permis', ['A', 'B', 'C', 'D'].filter((c) => p.permis[c]).join(' · ') || 'Aucun']].map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
            <button class="btn red" id="pEdit">${ic('edit')}Modifier mon identité</button>
            <button class="btn" id="pSwap">${ic('swap')}Changer de personnage</button></aside></div>`;
        Cards.render($('#pId'), Cards.identity(p));
        Cards.render($('#pPc'), Cards.license(p));
        $('#pEdit').addEventListener('click', () => Creator.open(perso, true).then((np) => { if (np) setPerso(np); }));
        $('#pSwap').addEventListener('click', () => { Creator.reset(); Creator.open(null).then((np) => { if (np) setPerso(np); }); });
    }

    // Visionneuse plein écran avec précédent / suivant
    function openLb(items, i) {
        list = items; idx = i;
        const lb = $('#lb');
        lb.classList.remove('hidden');
        showLb();
        $('#lbClose').focus();
    }
    function showLb() {
        const it = list[idx];
        const v = $('#lbVid');
        v.src = `media/${it.f}.mp4`; v.play().catch(() => {});
        $('#lbT').textContent = it.t; $('#lbD').textContent = it.d;
    }
    function closeLb() { $('#lb').classList.add('hidden'); $('#lbVid').pause(); }
    const step = (d) => { idx = (idx + d + list.length) % list.length; showLb(); };

    function route() {
        const id = (location.hash || '#accueil').slice(1);
        const cur = VIEWS.some(([v]) => v === id) ? id : 'accueil';
        $$('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + cur));
        $$('.nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
        $$('.view:not(.on) video').forEach((v) => v.pause());
        if (cur === 'profil') profile();
        if (cur === 'staff') Staff.mount(); else Staff.unmount();
        window.scrollTo({ top: 0 });
    }

    function setPerso(p) {
        perso = p;
        const me = $('#me');
        me.innerHTML = `<span class="av" ${p.photo ? `style="background-image:url('${p.photo}')"` : ''}>${p.photo ? '' : esc(p.prenom.charAt(0))}</span><b>${esc(p.prenom)} ${esc(p.nom)}</b>`;
        home();
        if ((location.hash || '').slice(1) === 'profil') profile();
    }

    function start(p) {
        const site = $('#site');
        site.classList.remove('hidden');
        $('.top .logo').innerHTML = elyxMark('#e10600', 't');
        $('.nav').innerHTML = VIEWS.map(([id, l]) => `<a href="#${id}">${l}</a>`).join('');
        $('main').innerHTML = VIEWS.map(([id]) => `<section class="view" id="v-${id}"></section>`).join('');
        ['hud', 'annonces', 'telephone', 'tablettes', 'identite'].forEach((k) => gallery(k));
        mountPlayer($('#miniPlayer'));
        $('#lb').innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="Aperçu du HUD"><video id="lbVid" muted loop playsinline></video>
          <div class="bar2"><div><b id="lbT"></b><small id="lbD"></small></div><div class="ctrl">
          <button type="button" id="lbPrev" aria-label="Précédent">${ic('prev')}</button><button type="button" id="lbNext" aria-label="Suivant">${ic('next')}</button><button type="button" id="lbClose" aria-label="Fermer">${ic('close')}</button></div></div></div>`;
        $('#lbPrev').addEventListener('click', () => step(-1));
        $('#lbNext').addEventListener('click', () => step(1));
        $('#lbClose').addEventListener('click', closeLb);
        $('#lb').addEventListener('click', (e) => { if (e.target.id === 'lb') closeLb(); });
        window.addEventListener('keydown', (e) => {
            if ($('#lb').classList.contains('hidden')) return;
            if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1);
        });
        setPerso(p);
        window.addEventListener('hashchange', route);
        route();
    }

    return { start };
})();
