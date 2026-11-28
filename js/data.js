/*
<-------------------------------------------------------------------------------------->
|                                                                                      |
|   _____ _  __   ____  __     ELYX RP  -  Site des HUD  -  v1.0                       |
|  | ____| | \ \ / /\ \/ /     --------------------------------------                  |
|  |  _| | |  \ V /  \  /      Fichier : js/data.js                                    |
|  | |___| |___| |   /  \      Rôle    : Catalogue                                     |
|  |_____|_____|_|  /_/\_\                                                             |
|                                                                                      |
|  > Liste des HUD et visuels, étapes et astuces du chargement.                        |
|                                                                                      |
|  Propriété de ELYX & Seven  -  Tous droits réservés                                  |
<-------------------------------------------------------------------------------------->
*/

// Catalogue de tous les HUD et visuels ELYX montrés sur le site.
// Chaque entrée : fichier vidéo (dossier media/), titre, description, touche éventuelle.

const ELYX_DATA = {
    hud: [
        { f: 'inventaire', t: 'Inventaire', d: 'Panneau compact centré, équipement symétrique, logo du serveur, vie sous la carte, faim et soif à droite.', k: 'TAB' },
        { f: 'menu_f5_a', t: 'Menu joueur — grille', d: 'Le menu F5 en tuiles, avec l’option « Ne pas déranger ».', k: 'F5' },
        { f: 'menu_f5_b', t: 'Menu joueur — liste', d: 'Le menu F5 en liste verticale, navigation aux flèches.', k: 'F5' },
        { f: 'notifs', t: 'Notifications', d: 'Les alertes en jeu : argent, messages, statuts.' },
    ],
    annonces: [
        { f: '01_ouverture', t: 'Ouverture d’entreprise', d: 'Annonce animée quand une entreprise ouvre ses portes.', c: 'Entreprises' },
        { f: '02_fermeture', t: 'Fermeture d’entreprise', d: 'La même en version fermeture.', c: 'Entreprises' },
        { f: '03_pastille', t: 'Pastille entreprise', d: 'Petit rappel discret en haut de l’écran.', c: 'Entreprises' },
        { f: '11_entreprises', t: 'Entreprises ouvertes', d: 'La liste des entreprises en service.', c: 'Entreprises' },
        { f: '12_commande', t: 'Commande', d: 'Annonce de commande ou de livraison.', c: 'Entreprises' },
        { f: '04_weazel_jt', t: 'Weazel News — JT', d: 'Bandeau du journal télévisé.', c: 'Médias' },
        { f: '05_flash_info', t: 'Flash info', d: 'L’info urgente qui coupe tout.', c: 'Médias' },
        { f: '06_gouv_sceau', t: 'Gouvernement — sceau', d: 'Communiqué officiel avec le sceau.', c: 'Gouvernement' },
        { f: '07_gouv_bandeau', t: 'Gouvernement — bandeau', d: 'Décret en bandeau plein écran.', c: 'Gouvernement' },
        { f: '08_lspd', t: 'Avis de recherche LSPD', d: 'Fiche de recherche de la police.', c: 'Police' },
        { f: '09_fib', t: 'FIB', d: 'Alerte fédérale.', c: 'Police' },
        { f: '10_file', t: 'File d’annonces', d: 'Plusieurs annonces qui s’empilent proprement.', c: 'Système' },
        { f: '13_historique', t: 'Historique', d: 'Retrouver les annonces passées.', c: 'Système' },
        { f: '14_dnd', t: 'Ne pas déranger', d: 'Les annonces se mettent en sourdine.', c: 'Système' },
    ],
    telephone: [
        { f: '13c_telephone_apps_fivem', t: 'Téléphone — applis', d: 'InstaPic, Birdy, Trendy, DarkChat et l’appli Annonces.' },
        { f: '13b_telephone_historique', t: 'Appli Annonces', d: 'L’historique des annonces depuis le téléphone.' },
        { f: '14b_tuto_ne_pas_deranger', t: 'Tuto « Ne pas déranger »', d: 'Activer le mode depuis le menu F5, étape par étape.', k: 'F5' },
    ],
    tablettes: [
        { f: 'tablet_ent', t: 'Tablette entreprise', d: 'Membres, grades, finances, service — pour les patrons.', k: 'F6' },
        { f: 'tablet_gang', t: 'Tablette organisation', d: 'La version cartels et gangs, contenu différent.', k: 'F7' },
        { f: 'tablet_gestion_grades', t: 'Gestion des grades', d: 'Permissions par grade, ajout, suppression, renvoi.', k: 'F6' },
    ],
    identite: [
        { f: 'ELYX_logo_anime_rouge', t: 'Logo — rouge officiel', d: 'Le logo « Vitesse » animé, couleur officielle.' },
        { f: 'ELYX_logo_anime_vert', t: 'Logo — vert', d: 'Déclinaison verte.' },
        { f: 'ELYX_logo_anime_jaune', t: 'Logo — jaune', d: 'Déclinaison jaune.' },
        { f: 'ELYX_logo_anime_bleu', t: 'Logo — bleu', d: 'Déclinaison bleue.' },
        { f: 'ELYX_ecran_chargement', t: 'Écran de chargement', d: 'La connexion au serveur en jeu.' },
        { f: 'ELYX_banniere_animee', t: 'Bannière', d: 'Bannière animée pour Discord et réseaux.' },
        { f: 'ELYX_drapeau_anime', t: 'Drapeau', d: 'Le drapeau ELYX qui flotte.' },
        { f: 'ELYX_ecran_coma', t: 'Écran de coma', d: 'Quand ton perso tombe au sol.' },
        { f: 'ELYX_patch_notes_anime', t: 'Patch notes', d: 'Modèle animé pour les mises à jour Discord.' },
        { f: 'ELYX_carte_identite_anime', t: 'Carte d’identité', d: 'La carte officielle de l’État de Leonida.' },
        { f: 'ELYX_permis_anime', t: 'Permis de conduire', d: 'Catégories et points.' },
    ],
};

// Étapes du chargement (texte affiché, fichier simulé, poids dans la durée)
const LOAD_STEPS = [
    ['Connexion au serveur ELYX RP', 'handshake · fr-01.elyx-rp', 1.2],
    ['Vérification de la whitelist', 'license:steam · ok', 1.4],
    ['Téléchargement des ressources', 'elyx_hud · elyx_phone · elyx_tablet', 3.2],
    ['Chargement des véhicules', 'stream/vehicles · 412 modèles', 2.2],
    ['Chargement de Vice City', 'map/leonida · ocean_drive', 3.0],
    ['Synchronisation des joueurs', 'onesync · sessions', 1.8],
    ['Préparation de ton personnage', 'identity · inventaire', 2.0],
    ['Bienvenue', 'prêt', 1.0],
];

const LOAD_TIPS = [
    ['ASTUCE', 'Appuie sur F5 pour ouvrir ton menu joueur et activer « Ne pas déranger ».'],
    ['ENTREPRISE', 'Les patrons gèrent grades, finances et membres depuis la tablette, touche F6.'],
    ['RÈGLE', 'Ici on écrit des histoires : reste dans ton personnage, même quand ça tourne mal.'],
    ['TÉLÉPHONE', 'L’appli Annonces garde l’historique de tout ce qui s’est passé en ville.'],
    ['ORGANISATION', 'Les organisations ont leur propre tablette, touche F7, si ton grade le permet.'],
    ['CONSEIL', 'Ta carte d’identité et ton permis sont dans ton profil, garde-les sur toi.'],
];

const BIRTH_PLACES = ['Vice City', 'Port Gellhorn', 'Leonida Keys', 'Ambrosia', 'Grassrivers', 'Mount Kalaga'];
