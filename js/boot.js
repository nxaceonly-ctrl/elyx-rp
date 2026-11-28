/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/boot.js                                    |
|  | |___| |___| |   /  \      Rôle    : Ouverture                                     |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Connexion puis chargement façon FiveM (au moins 15 s).                            |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Ouverture du site : écran « Se connecter », puis chargement façon FiveM (environ 16 s).

const Boot = (() => {
    const BACKGROUNDS = ['img/bg_coucher.jpg', 'img/bg_nuit.jpg', 'img/bg_plaza.jpg'];
    const DURATION = 16500; // ms — au moins 15 s comme demandé

    // Fond flouté qui change d'image en fondu
    function startSlides() {
        const box = $('#blurbg');
        box.innerHTML = BACKGROUNDS.map((src) => `<div class="slide" style="background-image:url('${src}')"></div>`).join('');
        const slides = $$('.slide', box);
        let i = 0;
        slides[0].classList.add('on');
        setInterval(() => { slides[i].classList.remove('on'); i = (i + 1) % slides.length; slides[i].classList.add('on'); }, 6000);
    }

    // Écran de connexion : attend un clic ou une touche (nécessaire pour lancer la musique)
    function waitForConnect() {
        return new Promise((resolve) => {
            const start = $('#start');
            $$('.logo', start).forEach((l) => { l.innerHTML = elyxMark('#e10600', 's'); });
            const go = () => {
                window.removeEventListener('keydown', go);
                start.removeEventListener('click', go);
                Music.start();
                start.classList.add('leave');
                setTimeout(() => { start.classList.add('hidden'); resolve(); }, 900);
            };
            start.addEventListener('click', go);
            window.addEventListener('keydown', go);
        });
    }

    // Chargement : barre, pourcentage, étapes, astuces
    function runLoader() {
        return new Promise((resolve) => {
            const ld = $('#loader');
            ld.classList.remove('hidden');
            $$('.logo', ld).forEach((l, n) => { l.innerHTML = elyxMark('#e10600', 'l' + n); });
            mountPlayer($('#ldPlayer'));

            const total = LOAD_STEPS.reduce((s, x) => s + x[2], 0);
            const bar = $('#ldBar'), pct = $('#ldPct'), step = $('#ldStep'), file = $('#ldFile'), tip = $('#ldTip'), tag = $('#ldTag'), plr = $('#ldPlayers');
            let tipI = 0;
            const showTip = () => {
                tip.style.opacity = 0;
                setTimeout(() => { tag.textContent = LOAD_TIPS[tipI][0]; tip.textContent = LOAD_TIPS[tipI][1]; tip.style.opacity = 1; tipI = (tipI + 1) % LOAD_TIPS.length; }, 350);
            };
            showTip();
            const tipTimer = setInterval(showTip, 4200);

            const t0 = performance.now();
            const tick = (now) => {
                const raw = Math.min(1, (now - t0) / DURATION);
                // progression irrégulière, comme un vrai téléchargement
                const p = Math.min(1, raw + Math.sin(raw * 23) * 0.012 * (1 - raw));
                const v = Math.max(0, Math.floor(p * 100));
                pct.innerHTML = `${v}<span>%</span>`;
                bar.style.width = v + '%';
                let acc = 0, cur = LOAD_STEPS[0];
                for (const s of LOAD_STEPS) { acc += s[2]; cur = s; if (acc / total >= raw) break; }
                if (step.textContent !== cur[0]) { step.textContent = cur[0]; file.textContent = cur[1]; }
                plr.textContent = `${Math.round(84 + raw * 47)} joueurs en ville`;
                if (raw < 1) requestAnimationFrame(tick);
                else {
                    pct.innerHTML = '100<span>%</span>';
                    clearInterval(tipTimer);
                    setTimeout(() => { ld.classList.add('leave'); setTimeout(() => { ld.classList.add('hidden'); resolve(); }, 900); }, 600);
                }
            };
            requestAnimationFrame(tick);
        });
    }

    return { startSlides, waitForConnect, runLoader };
})();
