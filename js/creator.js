/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/creator.js                                 |
|  | |___| |___| |   /  \      Rôle    : Personnage                                    |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Création, modification et retour du personnage.                                   |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Création du personnage à 100 % du chargement : nom, prénom, naissance… avec aperçu de la carte en direct.

const Creator = (() => {
    const KEY = 'elyx_perso';
    let hideTimer = 0;
    const rnd = (n) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0');
    const today = () => new Date().toISOString().slice(0, 10);

    const blank = () => ({ prenom: '', nom: '', naissance: '1998-03-14', lieu: 'Vice City', sexe: 'M', taille: 180, nationalite: 'Leonidienne', photo: '', permis: { A: false, B: true, C: false, D: false } });

    // Réduit la photo choisie pour qu'elle tienne dans la sauvegarde
    function shrink(file) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const s = 360 / Math.max(img.width, img.height);
                const c = document.createElement('canvas');
                c.width = Math.round(img.width * Math.min(1, s)); c.height = Math.round(img.height * Math.min(1, s));
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                URL.revokeObjectURL(img.src);
                resolve(c.toDataURL('image/jpeg', 0.82));
            };
            img.onerror = reject;
            img.src = URL.createObjectURL(file);
        });
    }

    function form(p, editing) {
        return `<div class="cr-wrap">
          <form class="cr-panel glass" id="crForm" novalidate>
            <div class="cr-head"><div class="logo">${elyxMark('#e10600', 'c')}</div><h2>${editing ? 'Modifier ton identité' : 'Création du personnage'}</h2></div>
            <p class="cr-sub">${editing ? 'Mets à jour ta carte d’identité et ton permis.' : 'Tu arrives à Vice City. Remplis ta fiche d’identité pour entrer en ville.'}</p>
            <div class="cr-form">
              <div class="fld"><label for="fPrenom">Prénom</label><input id="fPrenom" name="prenom" maxlength="18" autocomplete="off" value="${esc(p.prenom)}" placeholder="Seven"></div>
              <div class="fld"><label for="fNom">Nom</label><input id="fNom" name="nom" maxlength="18" autocomplete="off" value="${esc(p.nom)}" placeholder="Moreno"></div>
              <div class="fld"><label for="fNaiss">Date de naissance</label><input id="fNaiss" name="naissance" type="date" min="1940-01-01" max="2008-12-31" value="${esc(p.naissance)}"></div>
              <div class="fld"><label for="fLieu">Lieu de naissance</label><select id="fLieu" name="lieu">${BIRTH_PLACES.map((l) => `<option ${l === p.lieu ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
              <div class="fld"><span class="flab">Sexe</span><div class="seg" id="fSexe"><button type="button" data-v="M" class="${p.sexe === 'M' ? 'on' : ''}">Homme</button><button type="button" data-v="F" class="${p.sexe === 'F' ? 'on' : ''}">Femme</button></div></div>
              <div class="fld"><label for="fNat">Nationalité</label><input id="fNat" name="nationalite" maxlength="20" value="${esc(p.nationalite)}"></div>
              <div class="fld full"><label for="fTaille">Taille</label><div class="range"><input id="fTaille" name="taille" type="range" min="150" max="210" value="${p.taille}"><b id="fTailleV">${Cards.height(p.taille)}</b></div></div>
              <div class="fld full"><span class="flab">Permis obtenus</span><div class="chk">${['A', 'B', 'C', 'D'].map((c) => `<label><input type="checkbox" data-cat="${c}" ${p.permis[c] ? 'checked' : ''}>${c} · ${{ A: 'Moto', B: 'Voiture', C: 'Poids lourd', D: 'Bus' }[c]}</label>`).join('')}</div></div>
              <div class="fld full"><span class="flab">Photo d’identité (facultatif)</span><div class="photo-in"><div class="pv" id="fPv" style="${p.photo ? `background-image:url('${p.photo}')` : ''}"></div><label class="btn">${ic('upload')}Choisir une photo<input type="file" accept="image/*" id="fPhoto" hidden></label></div></div>
            </div>
            <div class="cr-err" id="crErr" role="alert"></div>
            <div class="cr-actions"><button class="btn red" type="submit">${editing ? 'Enregistrer' : 'Entrer en ville'}</button>${editing ? '<button class="btn" type="button" id="crCancel">Annuler</button>' : ''}</div>
          </form>
          <div class="cr-preview"><span class="lbl">Aperçu de ta carte</span><div class="idbox" id="crCard"></div></div>
        </div>`;
    }

    // Affiche le formulaire ; résout avec le personnage enregistré (ou null si annulé)
    function open(existing, editing = false) {
        const root = $('#creator');
        clearTimeout(hideTimer);
        root.classList.remove('hidden', 'leave');
        const p = existing ? JSON.parse(JSON.stringify(existing)) : blank();
        root.innerHTML = form(p, editing);
        const box = $('#crCard');
        const preview = () => {
            const view = { ...p, prenom: p.prenom || 'Prénom', nom: p.nom || 'Nom', idNum: p.idNum || 'LE-0000-0000', pcNum: p.pcNum || 'PC-0000-0000', cree: p.cree || today() };
            Cards.render(box, Cards.identity(view));
        };
        preview();

        return new Promise((resolve) => {
            const f = $('#crForm');
            f.addEventListener('input', (e) => {
                const t = e.target;
                if (t.name) p[t.name] = t.name === 'taille' ? +t.value : t.value.trim();
                if (t.dataset.cat) p.permis[t.dataset.cat] = t.checked;
                if (t.name === 'taille') $('#fTailleV').textContent = Cards.height(p.taille);
                t.classList.remove('err');
                preview();
            });
            $('#fSexe').addEventListener('click', (e) => {
                const b = e.target.closest('button'); if (!b) return;
                p.sexe = b.dataset.v;
                $$('#fSexe button').forEach((x) => x.classList.toggle('on', x === b));
                preview();
            });
            $('#fPhoto').addEventListener('change', async (e) => {
                const file = e.target.files[0]; if (!file) return;
                try { p.photo = await shrink(file); $('#fPv').style.backgroundImage = `url('${p.photo}')`; preview(); }
                catch { $('#crErr').textContent = 'Cette image ne peut pas être lue, essaie une autre.'; }
            });
            const cancel = $('#crCancel');
            if (cancel) cancel.addEventListener('click', () => { close(); resolve(null); });
            f.addEventListener('submit', (e) => {
                e.preventDefault();
                const bad = [];
                if (p.prenom.length < 2) bad.push('fPrenom');
                if (p.nom.length < 2) bad.push('fNom');
                if (!p.naissance) bad.push('fNaiss');
                bad.forEach((id) => $('#' + id).classList.add('err'));
                if (bad.length) { $('#crErr').textContent = 'Indique au moins un prénom, un nom et ta date de naissance.'; return; }
                p.idNum ||= `LE-${rnd(4)}-${rnd(4)}`;
                p.pcNum ||= `PC-${rnd(4)}-${rnd(4)}`;
                p.cree ||= today();
                if (!Store.set(KEY, p)) { p.photo = ''; Store.set(KEY, p); }
                close();
                resolve(p);
            });
        });
    }

    // Écran « Bon retour » quand un personnage existe déjà
    function welcomeBack(p) {
        const root = $('#creator');
        clearTimeout(hideTimer);
        root.classList.remove('hidden', 'leave');
        const av = p.photo ? `style="background-image:url('${p.photo}')"` : '';
        root.innerHTML = `<div class="cr-back glass"><div class="av" ${av}>${p.photo ? '' : esc(p.prenom.charAt(0))}</div>
          <h2>Bon retour, ${esc(p.prenom)} ${esc(p.nom)}</h2><p>Ton personnage t’attend à ${esc(p.lieu)}.</p>
          <div class="row"><button class="btn red" id="crGo">Entrer en ville</button><button class="btn" id="crNew">${ic('swap')}Nouveau personnage</button></div></div>`;
        return new Promise((resolve) => {
            $('#crGo').addEventListener('click', () => { close(); resolve(p); });
            $('#crNew').addEventListener('click', () => open(null).then(resolve));
        });
    }

    function close() {
        const root = $('#creator');
        root.classList.add('leave');
        hideTimer = setTimeout(() => { root.classList.add('hidden'); root.innerHTML = ''; }, 900);
    }

    const load = () => Store.get(KEY);
    const reset = () => Store.del(KEY);

    return { open, welcomeBack, load, reset };
})();
