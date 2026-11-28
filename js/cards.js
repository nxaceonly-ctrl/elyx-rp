/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/cards.js                                   |
|  | |___| |___| |   /  \      Rôle    : Papiers                                       |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Génère la carte d'identité et le permis, effet 3D holographique.                  |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Carte d'identité et permis de conduire générés à partir du personnage.

const Cards = (() => {
    const fmt = (iso) => { if (!iso) return '—'; const [y, m, d] = iso.split('-'); return `${d} / ${m} / ${y}`; };
    const addYears = (iso, n) => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${+y + n}-${m}-${d}`; };
    const mrzTxt = (s, n) => (String(s || '').toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '') + '<'.repeat(n)).slice(0, n);
    const height = (cm) => `${Math.floor(cm / 100)},${String(cm % 100).padStart(2, '0')} m`;

    function photoBlock(p, cls) {
        const has = p.photo ? ' has' : '';
        const bg = p.photo ? ` style="background-image:url('${p.photo}')"` : '';
        return `<div class="${cls}${has}"${bg}>${ic('user')}</div>`;
    }

    function identity(p) {
        const fields = [['NOM', p.nom.toUpperCase()], ['PRÉNOM', p.prenom], ['NÉ(E) LE', fmt(p.naissance)], ['LIEU', p.lieu], ['SEXE', p.sexe], ['TAILLE', height(p.taille)], ['NATIONALITÉ', p.nationalite], ['EXPIRE LE', fmt(addYears(p.cree, 10))]];
        const birth = (p.naissance || '').replace(/-/g, '').slice(2);
        return `<div class="idcard id">
          <div class="guil"></div><div class="wm"></div>
          <div class="head"><div class="seal">${ic('palm')}</div><div><div class="st">ÉTAT DE LEONIDA</div><div class="ti">Carte nationale d'identité</div></div>
            <div class="num"><small>N°</small><b>${esc(p.idNum)}</b></div></div>
          ${photoBlock(p, 'photo')}
          <div class="fields">${fields.map(([a, b]) => `<div class="f"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>
          <div class="sig">${esc(p.prenom.charAt(0))}. ${esc(p.nom)}</div>
          ${photoBlock(p, 'ghost')}
          <div class="mrz">IDLEO&lt;&lt;${mrzTxt(p.nom, 12)}&lt;&lt;${mrzTxt(p.prenom, 14)}<br>${esc(p.idNum.replace(/-/g, ''))}&lt;9LEO${birth}${p.sexe === 'F' ? 'F' : 'M'}&lt;&lt;&lt;4</div>
          <div class="holo">${ic('palm')}</div><div class="sheen"></div>
        </div>`;
    }

    function license(p) {
        const cats = [['A', 'MOTO'], ['B', 'VOITURE'], ['C', 'P. LOURD'], ['D', 'BUS']];
        const any = cats.some(([c]) => p.permis?.[c]);
        const fields = [['NOM', p.nom.toUpperCase()], ['PRÉNOM', p.prenom], ['DÉLIVRÉ LE', fmt(p.cree)], ['EXPIRE LE', fmt(addYears(p.cree, 15))]];
        return `<div class="idcard pc">
          <div class="guil"></div><div class="wm"></div>
          <div class="head"><div class="seal">${ic('palm')}</div><div><div class="st">ÉTAT DE LEONIDA</div><div class="ti">Permis de conduire</div></div>
            <div class="num"><small>N°</small><b>${esc(p.pcNum)}</b></div></div>
          ${photoBlock(p, 'photo')}
          <div class="fields">${fields.map(([a, b]) => `<div class="f"><small>${a}</small><b>${esc(b)}</b></div>`).join('')}</div>
          <div class="cats">${cats.map(([c, s]) => `<div class="cat ${p.permis?.[c] ? 'on' : ''}">${c}<small>${s}</small></div>`).join('')}</div>
          <div class="pts"><small>POINTS</small><b>${any ? 12 : 0}</b><small style="color:#9ca3af">/ 12</small></div>
          <div class="sig">${esc(p.prenom.charAt(0))}. ${esc(p.nom)}</div>
          <div class="mrz">D1LEO ${esc(p.pcNum.replace(/-/g, ''))} · ${mrzTxt(p.nom, 10).replace(/</g, '')} ${mrzTxt(p.prenom, 10).replace(/</g, '')}<br>DÉLIVRÉ PAR LE DMV DE VICE CITY · ÉTAT DE LEONIDA</div>
          <div class="holo">${ic('palm')}</div><div class="sheen"></div>
          ${any ? '' : '<div class="none">PERMIS NON OBTENU<small>Passe-le à l’auto-école de Vice City</small></div>'}
        </div>`;
    }

    // Effet 3D + reflet holographique qui suit le doigt ou la souris
    function tilt(box) {
        if (box.dataset.tilt || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        box.dataset.tilt = '1';
        const parts = () => [$('.idcard', box), $('.sheen', box)];
        box.addEventListener('pointermove', (e) => {
            const [card, sheen] = parts();
            if (!card) return;
            const r = box.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
            card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
            sheen.style.setProperty('--sx', `${x * 40}%`); sheen.style.setProperty('--sy', `${y * 20}%`);
        });
        box.addEventListener('pointerleave', () => {
            const [card, sheen] = parts();
            if (!card) return;
            card.style.transform = ''; sheen.style.setProperty('--sx', '0%'); sheen.style.setProperty('--sy', '0%');
        });
    }

    function render(box, html) { box.innerHTML = html; tilt(box); }

    return { identity, license, render, fmt, height };
})();
