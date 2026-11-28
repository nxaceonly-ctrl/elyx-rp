/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/audio.js                                   |
|  | |___| |___| |   /  \      Rôle    : Musique                                       |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Lecture du thème, volume, fondu, mini-lecteur.                                    |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Musique du serveur : lecture, pause, volume, fondu. Un seul lecteur pour tout le site.

const Music = (() => {
    const el = new Audio('audio/elyx_theme.mp3');
    el.loop = true;
    el.preload = 'auto';
    let vol = Store.get('elyx_vol') ?? 0.6;
    el.volume = 0;
    const subs = new Set();
    const emit = () => subs.forEach((fn) => fn());

    // Monte le volume en douceur
    function fadeTo(target, ms = 1600) {
        const from = el.volume, t0 = performance.now();
        const step = (now) => {
            const k = Math.min(1, (now - t0) / ms);
            el.volume = from + (target - from) * k;
            if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    return {
        title: 'Bienvenue dans ma ville',
        artist: 'ELYX RP · thème officiel',
        // À appeler depuis un clic (le navigateur l'exige)
        start() { el.play().then(() => { fadeTo(vol); emit(); }).catch(() => emit()); },
        toggle() { if (el.paused) { el.play().then(() => { fadeTo(vol, 500); emit(); }).catch(() => {}); } else { el.pause(); emit(); } },
        setVol(v) { vol = v; el.volume = v; Store.set('elyx_vol', v); emit(); },
        get vol() { return vol; },
        get paused() { return el.paused; },
        on(fn) { subs.add(fn); el.addEventListener('play', fn); el.addEventListener('pause', fn); },
    };
})();

// Fabrique un petit lecteur (utilisé sur le chargement et sur le site)
function mountPlayer(root) {
    root.classList.add('player', 'glass');
    root.innerHTML = `<div class="eq"><i></i><i></i><i></i><i></i></div>
      <div class="t"><b>${esc(Music.title)}</b><small>${esc(Music.artist)}</small></div>
      <button type="button" class="pp" aria-label="Lecture ou pause"></button>
      <input type="range" min="0" max="1" step="0.01" aria-label="Volume">`;
    const pp = $('.pp', root), range = $('input', root);
    range.value = Music.vol;
    const sync = () => { pp.innerHTML = ic(Music.paused ? 'play' : 'pause'); root.classList.toggle('paused', Music.paused); };
    pp.addEventListener('click', (e) => { e.stopPropagation(); Music.toggle(); });
    range.addEventListener('input', () => Music.setVol(+range.value));
    Music.on(sync);
    sync();
}
