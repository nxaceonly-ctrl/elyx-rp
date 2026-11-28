/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/intro.js                                   |
|  | |___| |___| |   /  \      Rôle    : Intro d'ouverture                             |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Animation de lancement (~6 s) et son généré en direct, clic pour passer.          |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Intro d'ouverture (~6 s) : warp rouge, le logo claque, glitch ELYX, « RP » au pinceau,
// soleil Vice City + grille, puis plongée dans le logo. Son 100 % généré (Web Audio).
// Clic ou touche = passer.

const Intro = (() => {
    const T = { bars: 1.15, impact: 1.62, word: 1.85, glitch: 2.05, rp: 2.45, sun: 2.4, tag: 3.1, credit: 3.9, out: 5.4, end: 6.35 };

    const MARK = `<svg viewBox="0 0 76 54" class="imark" aria-hidden="true"><defs>
      <linearGradient id="itr" x1="0" x2="1"><stop offset="0" stop-color="#f2ede4" stop-opacity="0"/><stop offset="1" stop-color="#f2ede4" stop-opacity=".9"/></linearGradient>
      <linearGradient id="itc" x1="0" x2="1"><stop offset="0" stop-color="#e10600" stop-opacity="0"/><stop offset="1" stop-color="#e10600" stop-opacity=".95"/></linearGradient></defs>
      <g transform="translate(9 0) skewX(-18)">
      <g class="b"><rect x="-30" y="9" width="54" height="4" fill="url(#itr)"/><rect x="22" y="7" width="38" height="9" rx="1.5" fill="#f2ede4"/></g>
      <g class="b"><rect x="-32" y="24" width="54" height="4" fill="url(#itc)"/><rect x="19" y="22" width="28" height="9" rx="1.5" fill="#e10600"/></g>
      <g class="b"><rect x="-34" y="39" width="54" height="4" fill="url(#itr)"/><rect x="16" y="37" width="38" height="9" rx="1.5" fill="#f2ede4"/></g></g></svg>`;

    // ── Son ──
    function sound() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        const ctx = new AC();
        const master = ctx.createGain();
        master.gain.value = 0.55 * (Store.get('elyx_vol') ?? 0.6) / 0.6;
        const comp = ctx.createDynamicsCompressor();
        master.connect(comp).connect(ctx.destination);
        const t0 = ctx.currentTime + 0.05;
        const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const noise = (at, dur, type, f0, f1, g0, q = 1) => {
            const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
            const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
            f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur);
            const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at);
            g.gain.exponentialRampToValueAtTime(g0, at + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
            s.connect(f).connect(g).connect(master); s.start(at); s.stop(at + dur + 0.05);
        };
        const boom = (at, f0, f1, dur, g0) => {
            const o = ctx.createOscillator(); o.type = 'sine';
            o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur);
            const g = ctx.createGain(); g.gain.setValueAtTime(g0, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
            o.connect(g).connect(master); o.start(at); o.stop(at + dur);
        };
        const tone = (at, freq, dur, type, g0) => {
            const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
            const g = ctx.createGain(); g.gain.setValueAtTime(g0, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
            o.connect(g).connect(master); o.start(at); o.stop(at + dur);
        };
        // grondement qui monte pendant le warp
        noise(t0, T.impact, 'lowpass', 70, 900, 0.5, 0.7);
        // trois « whoosh » pour les barres
        [0, 0.13, 0.26].forEach((k) => noise(t0 + T.bars + k - 0.08, 0.38, 'bandpass', 500, 4200, 0.45, 1.4));
        // impact
        boom(t0 + T.impact, 140, 32, 1.1, 1.1);
        noise(t0 + T.impact, 0.45, 'lowpass', 2600, 200, 0.7);
        // glitch numérique
        for (let i = 0; i < 7; i++) tone(t0 + T.glitch + i * 0.06, 300 + Math.random() * 1600, 0.04, 'square', 0.08);
        // « RP »
        boom(t0 + T.rp, 95, 45, 0.5, 0.7);
        noise(t0 + T.rp, 0.18, 'highpass', 1800, 4000, 0.35);
        // nappe Vice City (Mi mineur) qui s'ouvre
        const pad = ctx.createBiquadFilter(); pad.type = 'lowpass'; pad.Q.value = 3;
        pad.frequency.setValueAtTime(300, t0 + T.sun); pad.frequency.exponentialRampToValueAtTime(2400, t0 + T.out);
        const pg = ctx.createGain(); pg.gain.setValueAtTime(0.0001, t0 + T.sun);
        pg.gain.exponentialRampToValueAtTime(0.16, t0 + T.sun + 0.9); pg.gain.setValueAtTime(0.16, t0 + T.out);
        pg.gain.exponentialRampToValueAtTime(0.0001, t0 + T.end + 0.6);
        pad.connect(pg).connect(master);
        [82.4, 123.5, 164.8, 196, 246.9, 329.6].forEach((f) => [-6, 6].forEach((det) => {
            const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
            o.connect(pad); o.start(t0 + T.sun); o.stop(t0 + T.end + 0.7);
        }));
        // montée + coup final de la plongée
        noise(t0 + T.out - 0.9, 1.0, 'bandpass', 300, 6000, 0.35, 2);
        boom(t0 + T.out + 0.25, 160, 30, 1.2, 1);
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return ctx;
    }

    // ── Image (canvas) ──
    function scene(cv) {
        const g = cv.getContext('2d');
        let W = 0, H = 0, dpr = 1;
        const resize = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
        resize();
        addEventListener('resize', resize);
        const stars = Array.from({ length: 460 }, () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(), red: Math.random() < 0.55 }));
        const sparks = [];
        let last = 0, boomDone = false;
        const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

        return function draw(t) {
            const dt = Math.min(0.05, t - last); last = t;
            g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, 0, W, H);
            const cx = W / 2, cy = H / 2, f = Math.max(W, H) * 0.5;
            // vitesse du warp : accélère jusqu'à l'impact, puis dérive lente
            const v = t < T.impact ? 0.15 + Math.pow(t / T.impact, 3) * 2.6 : 0.12 + 1.2 * Math.exp(-(t - T.impact) * 3);
            const warm = ease((t - T.sun) / 1.5);
            for (const s of stars) {
                const pz = s.z; s.z -= v * dt;
                if (s.z <= 0.02) { s.z = 1; s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; continue; }
                const x1 = cx + (s.x / pz) * f * 0.3, y1 = cy + (s.y / pz) * f * 0.3;
                const x2 = cx + (s.x / s.z) * f * 0.3, y2 = cy + (s.y / s.z) * f * 0.3;
                const a = Math.min(1, (1 - s.z) * 1.4);
                g.strokeStyle = s.red ? `rgba(${225 + 30 * warm},${6 + 60 * warm},${warm * 120},${a})` : `rgba(242,237,228,${a * 0.8})`;
                g.lineWidth = (1 - s.z) * 2.6;
                g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
            }
            // gerbe d'étincelles à l'impact
            if (t >= T.impact && !boomDone) {
                boomDone = true;
                for (let i = 0; i < 160; i++) { const a = Math.random() * Math.PI * 2, sp = 200 + Math.random() * 900; sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 0.6 + Math.random() * 0.9 }); }
            }
            for (const p of sparks) {
                if (p.l <= 0) continue;
                p.l -= dt; p.vy += 600 * dt; p.vx *= 0.985; p.vy *= 0.985;
                const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
                g.strokeStyle = `rgba(255,${140 + Math.random() * 80},80,${Math.min(1, p.l * 1.5)})`; g.lineWidth = 2;
                g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(nx, ny); g.stroke(); p.x = nx; p.y = ny;
            }
            // soleil Vice City à rayures qui se lève
            if (t > T.sun) {
                const k = ease((t - T.sun) / 1.8), r = Math.min(W, H) * 0.36;
                const sy = H * 0.98 - k * H * 0.4;
                g.save(); g.globalAlpha = 0.85 * k;
                const gr = g.createLinearGradient(0, sy - r, 0, sy + r);
                gr.addColorStop(0, '#ffcf6b'); gr.addColorStop(0.45, '#ff7a3d'); gr.addColorStop(0.75, '#ff3d8b'); gr.addColorStop(1, '#a3135e');
                g.fillStyle = gr; g.beginPath(); g.arc(cx, sy, r, 0, Math.PI * 2); g.fill();
                g.globalCompositeOperation = 'destination-out';
                for (let i = 0; i < 9; i++) { const yy = sy + r * 0.05 + i * r * 0.11, hh = 2 + i * 1.6; g.fillRect(cx - r, yy, r * 2, hh); }
                g.restore();
                // halo
                g.save(); g.globalAlpha = 0.35 * k;
                const hg = g.createRadialGradient(cx, sy, r * 0.6, cx, sy, r * 2.2);
                hg.addColorStop(0, 'rgba(255,90,90,.6)'); hg.addColorStop(1, 'rgba(255,61,139,0)');
                g.fillStyle = hg; g.fillRect(0, 0, W, H); g.restore();
            }
            // grille synthwave au sol
            if (t > T.sun + 0.2) {
                const k = ease((t - T.sun - 0.2) / 1.4), hz = H * 0.7;
                g.save(); g.globalAlpha = 0.9 * k;
                g.fillStyle = 'rgba(8,2,12,.92)'; g.fillRect(0, hz, W, H - hz);
                g.strokeStyle = 'rgba(255,61,139,.7)'; g.lineWidth = 1.2; g.shadowColor = '#ff3d8b'; g.shadowBlur = 8;
                g.beginPath(); g.moveTo(0, hz); g.lineTo(W, hz); g.stroke();
                const off = (t * 0.9) % 1;
                for (let i = 0; i < 14; i++) { const z = (i + off) / 14, y = hz + Math.pow(z, 2.2) * (H - hz); g.globalAlpha = 0.9 * k * z; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
                g.globalAlpha = 0.6 * k;
                for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(cx + i * 18, hz); g.lineTo(cx + i * W * 0.12, H); g.stroke(); }
                g.restore();
            }
        };
    }

    function play() {
        return new Promise((resolve) => {
            const el = document.createElement('section');
            el.id = 'intro';
            el.setAttribute('aria-label', 'Intro ELYX RP');
            el.innerHTML = `<canvas></canvas><div class="ring"></div><div class="flash"></div>
              <div class="stage">${MARK}<div class="word"><span class="w" data-t="ELYX">ELYX</span><span class="rp">RP</span></div>
              <div class="tag">BIENVENUE À VICE CITY</div></div>
              <div class="credit"><b>ELYX</b> × <b>SEVEN</b> · façonné avec <i>Claude</i></div>
              <span class="skip">Clique pour passer</span>`;
            document.body.appendChild(el);
            const draw = scene($('canvas', el));
            const ctx = sound();
            const start = performance.now();
            const fired = new Set();
            const at = (name, fn) => { if (!fired.has(name)) { fired.add(name); fn(); } };
            let done = false;
            const finish = () => {
                if (done) return; done = true;
                removeEventListener('keydown', skip);
                setTimeout(() => { el.remove(); if (ctx) setTimeout(() => ctx.close().catch(() => {}), 1500); resolve(); }, 1000);
            };
            const skip = () => { if (!fired.has('out')) { fired.add('out'); el.classList.add('go-out'); } finish(); };
            el.addEventListener('click', skip);
            addEventListener('keydown', skip);
            const loop = (now) => {
                const t = (now - start) / 1000;
                draw(t);
                if (t > T.bars) at('bars', () => el.classList.add('go-bars'));
                if (t > T.impact) at('impact', () => { $('.flash', el).classList.add('on'); $('.ring', el).classList.add('on'); el.classList.add('shake'); });
                if (t > T.word) at('word', () => el.classList.add('go-word'));
                if (t > T.glitch) at('glitch', () => el.classList.add('go-glitch'));
                if (t > T.rp) at('rp', () => el.classList.add('go-rp'));
                if (t > T.tag) at('tag', () => el.classList.add('go-tag'));
                if (t > T.credit) at('credit', () => el.classList.add('go-credit'));
                if (t > T.out) at('out', () => { el.classList.add('go-out'); finish(); });
                if (document.body.contains(el)) requestAnimationFrame(loop);
            };
            requestAnimationFrame(loop);
        });
    }

    return { play };
})();
