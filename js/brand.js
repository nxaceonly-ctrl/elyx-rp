/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/brand.js                                   |
|  | |___| |___| |   /  \      Rôle    : Identité & outils                             |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Logo Vitesse, icônes, échappement du texte, sauvegarde locale.                    |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Identité ELYX : logo « Vitesse » vectoriel, icônes, petits outils communs.

const OFF = '#f2ede4';

// Logo : 3 barres en italique avec traînées, celle du milieu à la couleur choisie
function elyxMark(color = '#e10600', uid = 'a') {
    return `<svg viewBox="0 0 76 54" class="mark" aria-hidden="true">
  <defs><linearGradient id="tr${uid}" x1="0" x2="1"><stop offset="0" stop-color="${OFF}" stop-opacity="0"/><stop offset="1" stop-color="${OFF}" stop-opacity=".85"/></linearGradient>
  <linearGradient id="tc${uid}" x1="0" x2="1"><stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset="1" stop-color="${color}" stop-opacity=".9"/></linearGradient></defs>
  <g transform="translate(9 0) skewX(-18)">
    <g class="bar"><rect x="2" y="9" width="22" height="4" fill="url(#tr${uid})"/><rect x="22" y="7" width="38" height="9" rx="1.5" fill="${OFF}"/></g>
    <g class="bar"><rect x="0" y="24" width="22" height="4" fill="url(#tc${uid})"/><rect x="19" y="22" width="28" height="9" rx="1.5" fill="${color}"/></g>
    <g class="bar"><rect x="-2" y="39" width="22" height="4" fill="url(#tr${uid})"/><rect x="16" y="37" width="38" height="9" rx="1.5" fill="${OFF}"/></g>
  </g></svg>`;
}

const ICONS = {
    play: 'M8 5v14l11-7z',
    pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
    vol: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z',
    mute: 'M3 9v6h4l5 5V4L7 9H3zm18.4 0L20 7.6 17.6 10 15.2 7.6 13.8 9l2.4 2.4-2.4 2.4 1.4 1.4 2.4-2.4 2.4 2.4 1.4-1.4-2.4-2.4z',
    expand: 'M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z',
    close: 'M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3z',
    prev: 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z',
    next: 'M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z',
    user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5 0-9 2.5-9 6v2h18v-2c0-3.5-4-6-9-6z',
    palm: 'M12 22V11c-1.5-2-4-3-7-2 1-2 4-3 6-2-1-2-3-3-5-3 2-1 5 0 6 2 1-2 4-3 6-2-2 0-4 1-5 3 2-1 5 0 6 2-3-1-5.5 0-7 2v11z',
    upload: 'M5 20h14v-2H5zm7-16-5 5h3v6h4V9h3z',
    edit: 'M3 17.2V21h3.8l11-11-3.8-3.8zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8z',
    swap: 'M7 7h11l-3-3 1.4-1.4L22 8l-5.6 5.4L15 12l3-3H7zm10 10H6l3 3-1.4 1.4L2 16l5.6-5.4L9 12l-3 3h11z',
};
const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

// Échappe un texte saisi avant de l'insérer dans du HTML
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Sauvegarde locale protégée (le navigateur peut la refuser)
const Store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; } },
    del(key) { try { localStorage.removeItem(key); } catch { /* rien */ } },
};
