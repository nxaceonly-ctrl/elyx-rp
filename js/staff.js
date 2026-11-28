/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/staff.js                                   |
|  | |___| |___| |   /  \      Rôle    : Côté staff                                    |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Panel staff interactif et démo du signalement F5 relayé par le bot Elyx.          |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Côté staff : panel en jeu (signalements, joueurs, sanctions, logs, téléportation)
// et démo du signalement F5 relayé sur Discord par le bot Elyx. Données d'exemple.

const Staff = (() => {
    const PLAYERS = [
        [1, 'Seven Moreno', 'seven', 32, '3 h 12'], [4, 'Lucia Vargas', 'luci4', 48, '1 h 05'],
        [7, 'Marco Diaz', 'm.diaz', 61, '5 h 40'], [12, 'Jade Leroy', 'jadou', 27, '0 h 22'],
        [15, 'Tony Russo', 'russo', 118, '2 h 51'], [21, 'Inès Bakari', 'ines.b', 35, '4 h 09'],
        [26, 'Hugo Martin', 'hugoo', 74, '1 h 47'], [30, 'Nora Saïdi', 'nora', 41, '0 h 58'],
    ];
    let reports = [
        { id: 141, from: 'Jade Leroy (12)', who: 'Aucun', cat: 'Bug', txt: 'Véhicule bloqué dans un mur au garage central.', st: 'wip', by: 'Seven', img: 'bg_nuit', ago: 'il y a 6 min' },
        { id: 140, from: 'Tony Russo (15)', who: 'Hugo Martin (26)', cat: 'Insulte HRP', txt: 'Insultes en vocal pendant une scène.', st: 'done', by: 'Seven', img: 'bg_coucher', ago: 'il y a 25 min' },
    ];
    const sanctions = [
        ['Hugo Martin', 'Avertissement', '—', 'Insulte HRP', 'Seven'],
        ['Inconnu #88', 'Ban', 'Définitif', 'Cheat (menu)', 'Seven'],
    ];
    const SPOTS = [['Commissariat', 32, 38], ['Hôpital', 46, 24], ['Garage central', 22, 62], ['Plage', 78, 46], ['Port', 60, 80], ['Aéroport', 14, 20]];
    const LOGTYPES = [['CONNEXION', '#4ade80'], ['MORT', '#ff7b72'], ['ARGENT', '#ffb347'], ['STAFF', '#2de2e6'], ['VÉHICULE', '#c4b5fd']];
    const LOGTXT = [
        [0, 'Nora Saïdi (30) s’est connectée'], [2, 'Marco Diaz (7) a retiré 12 500 $ à la Fleeca'], [1, 'Lucia Vargas (4) tuée par Marco Diaz (7) — arme : pistolet'],
        [4, 'Inès Bakari (21) a sorti « Infernus » du garage'], [3, 'Seven a téléporté Jade Leroy (12) au garage central'], [2, 'Hugo Martin (26) a payé une amende de 750 $'],
        [0, 'Tony Russo (15) s’est déconnecté'], [4, 'Jade Leroy (12) a mis en fourrière « Sultan »'], [3, 'Seven a donné un avertissement à Hugo Martin (26)'],
    ];
    const ST = { new: ['new', 'Nouveau'], wip: ['wip', 'Pris en charge'], done: ['done', 'Clos'] };
    let tab = 'rep', logTimer = 0, logI = 0, me = [32, 38], demoTimer = 0, mounted = false;

    const toast = (msg) => {
        $$('.toast').forEach((t) => t.remove());
        const t = document.createElement('div');
        t.className = 'toast'; t.textContent = msg;
        document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
    };
    const now = () => new Date().toTimeString().slice(0, 5);

    // ── Onglets du panel ──
    const VIEWS = {
        rep: () => `<div class="sp-top"><h4>Signalements</h4><span class="pill new">${reports.filter((r) => r.st === 'new').length} en attente</span></div>
          ${reports.map((r) => `<div class="rep ${r.fresh ? 'fresh' : ''}" data-id="${r.id}">
            <div class="cap" style="background-image:url('img/${r.img}.jpg')"></div>
            <div><b>#${r.id} · ${esc(r.cat)}</b> <span class="pill ${ST[r.st][0]}">${ST[r.st][1]}${r.by && r.st !== 'new' ? ' · ' + esc(r.by) : ''}</span>
              <div class="meta">De ${esc(r.from)} · Concerne ${esc(r.who)} · ${esc(r.ago)}</div><p>${esc(r.txt)}</p></div>
            <div class="act">${r.st === 'new' ? '<button class="mini-btn red" data-a="take">Prendre</button>' : ''}${r.st !== 'done' ? '<button class="mini-btn" data-a="tp">Se TP</button><button class="mini-btn" data-a="close">Clore</button>' : ''}</div></div>`).join('')}`,
        ply: () => `<div class="sp-top"><h4>Joueurs en ligne · ${PLAYERS.length}</h4><input type="search" id="spSearch" placeholder="Rechercher un joueur" aria-label="Rechercher un joueur"></div>
          <table class="tbl"><thead><tr><th>ID</th><th>Personnage</th><th class="hide-s">Discord</th><th class="n">Ping</th><th class="n hide-s">En jeu</th><th></th></tr></thead><tbody id="spRows">${rows('')}</tbody></table>`,
        san: () => `<div class="sp-top"><h4>Sanctions</h4></div><div class="sx">
          <form id="sxForm"><label>Joueur<select name="p">${PLAYERS.map((p) => `<option>${p[1]}</option>`).join('')}</select></label>
            <label>Type<select name="t"><option>Avertissement</option><option>Kick</option><option>Ban temporaire</option><option>Ban</option></select></label>
            <label>Durée<select name="d"><option>—</option><option>1 heure</option><option>24 heures</option><option>7 jours</option><option>Définitif</option></select></label>
            <label>Raison<input name="r" maxlength="60" placeholder="Ex. Freekill" required></label>
            <button class="btn red" type="submit">Appliquer la sanction</button></form>
          <table class="tbl"><thead><tr><th>Joueur</th><th>Type</th><th class="hide-s">Durée</th><th>Raison</th><th class="hide-s">Par</th></tr></thead>
          <tbody>${sanctions.map((s) => `<tr><td>${esc(s[0])}</td><td>${esc(s[1])}</td><td class="hide-s">${esc(s[2])}</td><td>${esc(s[3])}</td><td class="hide-s">${esc(s[4])}</td></tr>`).join('')}</tbody></table></div>`,
        log: () => `<div class="sp-top"><h4>Logs en direct</h4><select id="logF" aria-label="Filtrer les logs"><option value="">Tout</option>${LOGTYPES.map((t, i) => `<option value="${i}">${t[0]}</option>`).join('')}</select></div><div class="logs" id="logs"></div>`,
        tp: () => `<div class="sp-top"><h4>Téléportation</h4><button class="mini-btn" id="tpMark">TP au marqueur</button></div><div class="tp">
          <div class="tpmap" id="tpMap"><div class="sea"></div>${SPOTS.map((s, i) => `<button class="pin" data-i="${i}" style="left:${s[1]}%;top:${s[2]}%"><i></i><span>${s[0]}</span></button>`).join('')}<span class="me-dot" style="left:${me[0]}%;top:${me[1]}%"></span></div>
          <div class="tplist">${PLAYERS.slice(1, 5).map((p) => `<button data-p="${p[0]}">Aller sur ${p[1]} (${p[0]})</button>`).join('')}<button data-bring="1">Ramener un joueur à moi</button></div></div>`,
    };
    const pingCol = (ms) => (ms < 60 ? '#4ade80' : ms < 100 ? '#ffb347' : '#ff7b72');
    function rows(q) {
        return PLAYERS.filter((p) => (p[1] + p[2] + p[0]).toLowerCase().includes(q.toLowerCase())).map((p) => `<tr><td class="n">${p[0]}</td><td>${p[1]}</td><td class="hide-s">@${p[2]}</td>
          <td class="n"><span class="ping" style="background:${pingCol(p[3])}"></span>${p[3]} ms</td><td class="n hide-s">${p[4]}</td>
          <td><div class="acts"><button class="mini-btn" data-a="spec" data-n="${p[1]}">Observer</button><button class="mini-btn" data-a="go" data-n="${p[1]}">TP</button><button class="mini-btn" data-a="frz" data-n="${p[1]}">Freeze</button></div></td></tr>`).join('');
    }

    function pushLog(force) {
        const box = $('#logs'); if (!box) return;
        const [ti, txt] = force || LOGTXT[logI++ % LOGTXT.length];
        const f = $('#logF')?.value;
        if (f !== '' && f !== undefined && +f !== ti) return;
        const [ty, col] = LOGTYPES[ti];
        box.insertAdjacentHTML('afterbegin', `<div class="log"><time>${now()}</time><span class="ty" style="color:${col}">${ty}</span><span>${esc(txt)}</span></div>`);
        while (box.children.length > 30) box.lastChild.remove();
    }

    function show(t) {
        tab = t;
        clearInterval(logTimer);
        $$('.sp-nav button[data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
        const body = $('#spBody');
        body.innerHTML = VIEWS[t]();
        $('#cntRep').textContent = reports.filter((r) => r.st === 'new').length;
        if (t === 'log') { for (let i = 0; i < 6; i++) pushLog(); logTimer = setInterval(() => pushLog(), 2200); $('#logF').addEventListener('change', () => { $('#logs').innerHTML = ''; }); }
        if (t === 'ply') $('#spSearch').addEventListener('input', (e) => { $('#spRows').innerHTML = rows(e.target.value); });
        if (t === 'san') $('#sxForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const d = new FormData(e.target);
            const r = String(d.get('r')).trim(); if (!r) return;
            sanctions.unshift([d.get('p'), d.get('t'), d.get('d'), r, perso()]);
            LOGTXT.push([3, `${perso()} : ${d.get('t')} pour ${d.get('p')} (${r})`]);
            toast(`${d.get('t')} appliqué à ${d.get('p')}`); show('san');
        });
        if (t === 'tp') {
            const move = (x, y, label) => { me = [x, y]; const dot = $('.me-dot'); dot.style.left = x + '%'; dot.style.top = y + '%'; toast(label); };
            $$('.pin').forEach((p) => p.addEventListener('click', () => { const s = SPOTS[+p.dataset.i]; $$('.pin').forEach((x) => x.classList.toggle('on', x === p)); move(s[1], s[2], `Téléporté : ${s[0]}`); }));
            $('#tpMark').addEventListener('click', () => move(64, 58, 'Téléporté au marqueur'));
            $$('.tplist button').forEach((b) => b.addEventListener('click', () => {
                if (b.dataset.bring) return toast('Joueur ramené à ta position');
                const p = PLAYERS.find((x) => x[0] === +b.dataset.p); move(20 + Math.random() * 60, 20 + Math.random() * 60, `Téléporté sur ${p[1]}`);
            }));
        }
    }
    const perso = () => (Creator.load()?.prenom || 'Staff');

    function panelClick(e) {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.t) return show(b.dataset.t);
        const a = b.dataset.a;
        if (['take', 'tp', 'close'].includes(a)) {
            const r = reports.find((x) => x.id === +b.closest('.rep').dataset.id);
            if (a === 'take') { r.st = 'wip'; r.by = perso(); toast(`Signalement #${r.id} pris en charge`); }
            if (a === 'tp') toast(`Téléporté sur ${r.from}`);
            if (a === 'close') { r.st = 'done'; toast(`Signalement #${r.id} clos`); }
            r.fresh = false; show('rep');
        }
        if (a === 'spec') toast(`Tu observes ${b.dataset.n}`);
        if (a === 'go') toast(`Téléporté sur ${b.dataset.n}`);
        if (a === 'frz') { b.textContent = b.textContent === 'Freeze' ? 'Libérer' : 'Freeze'; toast(b.textContent === 'Libérer' ? `${b.dataset.n} est figé` : `${b.dataset.n} est libéré`); }
    }

    // ── Démo : signalement F5 → capture → Discord (bot Elyx) ──
    const DESC = 'Il m’a tiré dessus sans raison devant le Malibu Club.';
    const wait = (ms) => new Promise((r) => { demoTimer = setTimeout(r, ms); });
    async function demo() {
        const R = $('#rf'); if (!R) return;
        const q = (s) => $(s, R);
        const step = (n) => $$('.rf-steps span', R).forEach((s, i) => s.classList.toggle('on', i === n));
        const reset = () => {
            ['.rf-menu', '.rf-form', '.rf-toast', '.dc-msg'].forEach((s) => q(s).classList.remove('show'));
            q('.shot').classList.remove('on'); q('#rfDesc').textContent = ''; q('#rfCat').textContent = ''; q('#rfWho').textContent = '';
            $$('.rf-menu div', R).forEach((d) => d.classList.remove('on')); q('.dc-btns .take').classList.remove('ok', 'press');
            q('.dc-btns .take').textContent = 'Prendre en charge'; q('.dc-emb .ft').textContent = 'ELYX RP · Signalements';
        };
        const token = (demo.run = (demo.run || 0) + 1);
        const alive = () => token === demo.run && document.body.contains(R);
        while (alive()) {
            reset(); step(0);
            await wait(900); q('.rf-key .kbd').classList.add('hit'); await wait(250); q('.rf-key .kbd').classList.remove('hit');
            q('.rf-menu').classList.add('show');
            const items = $$('.rf-menu div', R);
            for (let i = 0; i < 3 && alive(); i++) { items.forEach((d, k) => d.classList.toggle('on', k === i)); await wait(380); }
            step(1); await wait(500); q('.rf-menu').classList.remove('show'); q('.rf-form').classList.add('show');
            await wait(500); q('#rfCat').textContent = 'Freekill'; await wait(400); q('#rfWho').textContent = 'ID 7 · Marco Diaz';
            for (let i = 1; i <= DESC.length && alive(); i += 2) { q('#rfDesc').textContent = DESC.slice(0, i); await wait(28); }
            q('#rfDesc').textContent = DESC;
            step(2); await wait(400); q('.rf-flash').classList.remove('go'); void q('.rf-flash').offsetWidth; q('.rf-flash').classList.add('go'); q('.shot').classList.add('on');
            await wait(900); q('.rf-form').classList.remove('show'); q('.rf-toast').classList.add('show');
            step(3); await wait(700); q('.dc-msg').classList.add('show');
            await wait(2200); const tk = q('.dc-btns .take'); tk.classList.add('press'); await wait(200);
            tk.classList.remove('press'); tk.classList.add('ok'); tk.textContent = `Pris par ${perso()}`; q('.dc-emb .ft').textContent = `ELYX RP · Pris en charge par ${perso()} à ${now()}`;
            step(4);
            if (!reports.some((r) => r.id === 142)) {
                reports.unshift({ id: 142, from: 'Lucia Vargas (4)', who: 'Marco Diaz (7)', cat: 'Freekill', txt: DESC, st: 'new', img: 'bg_coucher', ago: 'à l’instant', fresh: true });
                if (tab === 'rep') show('rep'); else $('#cntRep').textContent = reports.filter((r) => r.st === 'new').length;
            }
            await wait(3800);
        }
    }

    function html() {
        return `<div class="vh"><div><h2>Côté staff</h2><p>Le panel des modérateurs en jeu et les signalements envoyés depuis le F5, reçus directement sur Discord grâce au bot Elyx.</p></div></div>
        <div class="st-block"><h3>Signalement via le F5</h3><p>Le joueur ouvre son menu F5, choisit « Signaler », décrit le problème : une capture d’écran est prise automatiquement et le bot Elyx poste le report dans le salon staff.</p>
          <div class="rf" id="rf">
            <div class="rf-game"><div class="rf-flash"></div>
              <div class="rf-menu"><b>MENU JOUEUR</b><div>Mon personnage</div><div>Inventaire</div><div>Signaler un problème</div><div>Ne pas déranger</div><div>Paramètres</div></div>
              <div class="rf-form"><b>SIGNALER</b><div class="row"><small>CATÉGORIE</small><span id="rfCat"></span></div><div class="row"><small>JOUEUR CONCERNÉ</small><span id="rfWho"></span></div>
                <div class="row"><small>DESCRIPTION</small><span id="rfDesc"></span></div><div class="shot"><i></i>Capture d’écran jointe</div></div>
              <div class="rf-toast">Signalement #142 envoyé au staff</div>
              <div class="rf-key"><span class="kbd">F5</span>Menu joueur</div></div>
            <div class="dc"><div class="dc-hd"><span>#</span>signalements-staff</div><div class="dc-body">
              <div class="dc-msg"><div class="dc-av">${elyxMark('#e10600', 'dc')}</div><div><div class="dc-name">Elyx<span class="app">APP</span><small>Aujourd’hui à ${now()}</small></div>
                <div class="dc-emb"><div class="tt">Nouveau signalement #142</div>
                  <div class="fl"><div><small>Joueur</small><span>Lucia Vargas (ID 4)</span></div><div><small>Concerne</small><span>Marco Diaz (ID 7)</span></div>
                  <div><small>Catégorie</small><span>Freekill</span></div><div><small>Position</small><span>Malibu Club, Vice Beach</span></div></div>
                  <span>${DESC}</span><div class="img"></div><div class="ft">ELYX RP · Signalements</div></div>
                <div class="dc-btns"><span class="take">Prendre en charge</span><span>Se TP</span><span>Clore</span></div></div></div></div></div>
          </div>
          <div class="rf-steps"><span>1 · F5</span><span>2 · Formulaire</span><span>3 · Capture auto</span><span>4 · Discord</span><span>5 · Pris en charge</span></div>
          <div class="how"><div class="glass"><b>En jeu</b><small>Le formulaire est une page NUI ouverte depuis le menu F5. La capture est prise avec la ressource screenshot-basic.</small></div>
            <div class="glass"><b>Serveur</b><small>Le script envoie le report (texte, ID, position, capture) au bot Elyx, qui le poste avec des boutons dans le salon staff.</small></div>
            <div class="glass"><b>Discord</b><small>« Prendre en charge » met à jour le report en jeu, « Se TP » téléporte le modo s’il est connecté.</small></div></div>
        </div>
        <div class="st-block"><h3>Panel staff en jeu</h3><p>Réservé aux modérateurs. Clique sur les onglets pour tester : tout est interactif.</p>
          <div class="sp glass" id="sp"><nav class="sp-nav"><div class="hd"><span class="logo">${elyxMark('#e10600', 'sp')}</span><div><b>STAFF</b><small>Mode modération</small></div></div>
            <button data-t="rep" class="on">Signalements <span class="cnt" id="cntRep">0</span></button><button data-t="ply">Joueurs en ligne <span class="cnt">${PLAYERS.length}</span></button>
            <button data-t="san">Sanctions</button><button data-t="log">Logs</button><button data-t="tp">Téléportation</button></nav>
          <div class="sp-body" id="spBody"></div></div>
          <p class="st-sample">Joueurs, signalements et logs : données d’exemple pour la démo.</p></div>`;
    }

    function mount() {
        const v = $('#v-staff');
        if (!mounted) { v.innerHTML = html(); $('#sp').addEventListener('click', panelClick); mounted = true; }
        show(tab);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) demo();
        else { $$('#rf .rf-form, #rf .dc-msg').forEach((x) => x.classList.add('show')); $('#rfCat').textContent = 'Freekill'; $('#rfWho').textContent = 'ID 7 · Marco Diaz'; $('#rfDesc').textContent = DESC; $('#rf .shot').classList.add('on'); }
    }
    function unmount() { clearInterval(logTimer); clearTimeout(demoTimer); demo.run = (demo.run || 0) + 1; }

    return { mount, unmount };
})();
