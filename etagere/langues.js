// Langues de la bibliothèque : l'interface en français et en anglais.
// La langue vient de ?lang=, puis du dernier choix (localStorage), puis du navigateur ; français par défaut.
// Les textes d'un livre (titre, sous-titre, résumé…) sont pris dans fiche.traductions[langue] s'ils existent,
// sinon dans la langue du livre (fiche.langue). Le dos et la couverture restent dans la langue du livre.
export const LANGUES = ['fr', 'en'];
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

const T = {
  fr: {
    titrePage: 'La bibliothèque — dioramas en papier', marque: 'Dioramas en papier', titre: 'La bibliothèque',
    compte: (n, r) => `${n} livre${n > 1 ? 's' : ''} animé${n > 1 ? 's' : ''} · ${r} rayons`,
    chercher: 'Chercher un titre, un lieu, une époque…', tous: 'Tous', toutesLangues: 'Toutes les langues',
    familles: {
      evenement: { nom: 'Événements', un: 'Événement', sous: 'l’histoire en miniature', vide: 'Aucun événement pour l’instant' },
      lieu: { nom: 'Lieux', un: 'Lieu', sous: 'monuments et paysages', vide: 'Les premiers lieux arrivent bientôt' },
      science: { nom: 'Sciences', un: 'Science', sous: 'machines, vivant et cosmos', vide: 'Les premières expériences arrivent bientôt' },
      fiction: { nom: 'Fictions', un: 'Fiction', sous: 'contes, mythes et inventions', vide: 'Aucune fiction pour l’instant' },
    },
    livres: n => n ? `${n} livre${n > 1 ? 's' : ''}` : 'vide', rayonVide: 'Rayon vide', nRayons: k => `${k} rayons`,
    siecle: (n, av) => `${n}${n === 1 ? 'er' : 'e'} siècle${av ? ' av. J.-C.' : ''}`, siecles: (a, b, av) => `${a}${a === 1 ? 'er' : 'e'} – ${b}e siècle${av ? ' av. J.-C.' : ''}`, romains: true, de: (a, b) => `${a} – ${b}`,
    pied: 'Survolez un dos pour le lire · cliquez pour sortir le livre · molette pour parcourir les rayons',
    piedTactile: 'Touchez un dos pour sortir le livre · glissez pour parcourir les rayons',
    chargement: 'On ouvre la bibliothèque…', introuvable: 'Catalogue introuvable',
    chargeLivres: (n, k) => `On sort les livres des rayons… ${k} / ${n}`, preparation: 'On allume les lampes…',
    ouvreLivre: titre => `On ouvre « ${titre} »…`, deplie: 'Le décor se déplie…', echec: 'Ce diorama n’a pas pu s’ouvrir.',
    voirFilm: 'Version filmée', voir3d: 'Version 3D', filmPlutot: 'Cet appareil a eu du mal avec la 3D : voici le film du livre.', film3dEchec: 'La 3D n’a pas pu s’ouvrir : voici le film du livre.',
    lieu: 'Lieu', duree: 'Durée', livre: 'Livre', auteur: 'Auteur', licence: 'Licence', moteur: 'Moteur', langue: 'Langue',
    pages: n => n > 1 ? `${n} doubles pages` : 'une double page', version: v => `version ${v}`,
    sources: n => `Sources (${n})`, ouvrir: 'Ouvrir le livre', ranger: 'Remettre en place', deplier: 'Déplier ou replier la fiche',
    touches: 'Entrée pour ouvrir · Échap pour ranger', alt: t => `Le diorama « ${t} »`,
    texteTraduit: l => `livre en ${l} · fiche traduite`, texteOriginal: l => `livre en ${l}`, essai: 'épreuve',
    retour: '← La bibliothèque', creer: 'Créer un diorama →', coulisses: 'L’envers du décor →', voirCoulisses: 'Voir ses pièces dans l’atelier →', lireIntrouvable: 'Ce diorama n’existe pas dans la bibliothèque.',
  },
  en: {
    titrePage: 'The library — paper dioramas', marque: 'Paper dioramas', titre: 'The library',
    compte: (n, r) => `${n} animated book${n > 1 ? 's' : ''} · ${r} shelves`,
    chercher: 'Search a title, a place, an era…', tous: 'All', toutesLangues: 'All languages',
    familles: {
      evenement: { nom: 'Events', un: 'Event', sous: 'history in miniature', vide: 'No events yet' },
      lieu: { nom: 'Places', un: 'Place', sous: 'monuments and landscapes', vide: 'The first places are coming soon' },
      science: { nom: 'Science', un: 'Science', sous: 'machines, life and the cosmos', vide: 'The first experiments are coming soon' },
      fiction: { nom: 'Fiction', un: 'Fiction', sous: 'tales, myths and inventions', vide: 'No fiction yet' },
    },
    livres: n => n ? `${n} book${n > 1 ? 's' : ''}` : 'empty', rayonVide: 'Empty shelf', nRayons: k => `${k} shelves`,
    siecle: (n, av) => `${ord(n)} century${av ? ' BC' : ''}`, siecles: (a, b, av) => `${ord(a)} – ${ord(b)} century${av ? ' BC' : ''}`, romains: false, de: (a, b) => `${a} – ${b}`,
    pied: 'Hover a spine to read it · click to take the book out · scroll to browse the shelves',
    piedTactile: 'Tap a spine to take the book out · swipe to browse the shelves',
    chargement: 'Opening the library…', introuvable: 'Catalogue not found',
    chargeLivres: (n, k) => `Taking the books off the shelves… ${k} / ${n}`, preparation: 'Lighting the lamps…',
    ouvreLivre: titre => `Opening “${titre}”…`, deplie: 'The scenery unfolds…', echec: 'This diorama could not be opened.',
    voirFilm: 'Filmed version', voir3d: '3D version', filmPlutot: 'This device struggled with the 3D: here is the film of the book.', film3dEchec: 'The 3D could not open: here is the film of the book.',
    lieu: 'Place', duree: 'Length', livre: 'Book', auteur: 'Author', licence: 'Licence', moteur: 'Engine', langue: 'Language',
    pages: n => n > 1 ? `${n} spreads` : 'one spread', version: v => `version ${v}`,
    sources: n => `Sources (${n})`, ouvrir: 'Open the book', ranger: 'Put it back', deplier: 'Expand or collapse the card',
    touches: 'Enter to open · Esc to put back', alt: t => `The diorama “${t}”`,
    texteTraduit: l => `book in ${l} · translated card`, texteOriginal: l => `book in ${l}`, essai: 'proof',
    retour: '← The library', creer: 'Make a diorama →', coulisses: 'Behind the scenes →', voirCoulisses: 'See its pieces in the workshop →', lireIntrouvable: 'This diorama is not in the library.',
  },
};

function choisir() {
  const q = new URLSearchParams(location.search).get('lang');
  let s = null; try { s = localStorage.getItem('bibliotheque-langue'); } catch {}
  const nav = (navigator.languages || [navigator.language]).map(l => String(l).slice(0, 2));
  return [q, s, ...nav].find(l => LANGUES.includes(l)) || 'fr';
}
export const L = choisir();
export const t = T[L];
export function changerLangue(l) {
  try { localStorage.setItem('bibliotheque-langue', l); } catch {}
  const u = new URL(location.href); u.searchParams.set('lang', l); location.href = u.href;
}
// nom d'une langue dans la langue de l'interface : « anglais », “French”
export const nomLangue = code => { try { return new Intl.DisplayNames([L], { type: 'language' }).of(code); } catch { return code; } };
// champ d'une fiche dans la langue de l'interface, si traduit
export const tr = (d, champ) => d.traductions?.[L]?.[champ] ?? d[champ];
export const traduit = d => d.langue !== L && !!d.traductions?.[L];
// tous les textes d'une fiche, toutes langues confondues (recherche)
export const textes = d => [d, ...Object.values(d.traductions || {})].flatMap(x => [x.titre, x.sousTitre, x.lieu, x.date, x.resume, ...(x.tags || [])]);
// remplit les éléments statiques de la page : data-t="clé" (texte) et data-t-placeholder="clé"
export function traduirePage() {
  document.documentElement.lang = L;
  for (const el of document.querySelectorAll('[data-t]')) { const v = t[el.dataset.t]; if (typeof v === 'string') el.textContent = v; }
  for (const el of document.querySelectorAll('[data-t-placeholder]')) el.placeholder = t[el.dataset.tPlaceholder];
  if (t.titrePage && document.body.dataset.page === 'bibliotheque') document.title = t.titrePage;
  for (const el of document.querySelectorAll('[data-langues]')) {
    el.innerHTML = LANGUES.map(l => `<button data-l="${l}" class="${l === L ? 'actif' : ''}" lang="${l}">${l.toUpperCase()}</button>`).join('');
    el.onclick = e => { const l = e.target.dataset?.l; if (l && l !== L) changerLangue(l); };
  }
}
