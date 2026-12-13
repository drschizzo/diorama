// La fiche en feuillet, commune à la bibliothèque et à l'envers du décor (styles : theme.css).
// Sur un téléphone en portrait elle monte du bas ; sa poignée la déplie ou la replie d'un toucher (ou d'un clic, ou au
// clavier), et tirée vers le bas elle se replie puis se ferme.

// la fiche monte du bas : le même critère que la feuille de style (max-width: 900px, portrait)
export const feuilletBas = () => innerWidth <= 900 && innerHeight > innerWidth;

// hauteur que couvre la fiche en bas d'écran, repliée (pour cadrer la scène au-dessus) ; 0 quand elle est sur le côté
export const hauteurFeuillet = () => feuilletBas() ? Math.min(innerHeight * .56, 540) + 8 : 0;

export function poignee(fiche, fermer) {
  const tire = { id: null, y0: 0, dy: 0, glisse: false };
  const lacher = () => { fiche.classList.remove('tire'); fiche.style.removeProperty('--tire'); };
  fiche.addEventListener('pointerdown', e => { if (!e.target.closest('.poignee')) return; tire.id = e.pointerId; tire.y0 = e.clientY; tire.dy = 0; e.target.setPointerCapture(e.pointerId); });
  fiche.addEventListener('pointermove', e => { if (e.pointerId !== tire.id) return; tire.dy = e.clientY - tire.y0;
    if (Math.abs(tire.dy) > 4) { fiche.classList.add('tire'); fiche.style.setProperty('--tire', Math.max(-40, tire.dy) + 'px'); } });
  fiche.addEventListener('pointerup', e => { if (e.pointerId !== tire.id) return; tire.id = null; const dy = tire.dy; lacher();
    if (Math.abs(dy) < 6) return;   // un simple toucher : le clic s'en charge (souris et clavier compris)
    tire.glisse = true; setTimeout(() => { tire.glisse = false; }, 0);
    if (dy < -30) fiche.classList.add('deplie');
    else if (dy > 60) { if (fiche.classList.contains('deplie')) fiche.classList.remove('deplie'); else fermer(); } });
  fiche.addEventListener('click', e => { if (e.target.closest('.poignee') && !tire.glisse) fiche.classList.toggle('deplie'); });
  fiche.addEventListener('pointercancel', () => { tire.id = null; lacher(); });
}
