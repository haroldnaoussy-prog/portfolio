// Thème clair ou sombre : le choix du visiteur est gardé dans son navigateur
const racine = document.documentElement;
try { racine.dataset.theme = localStorage.getItem('theme') || racine.dataset.theme || 'dark'; } catch { }
document.getElementById('theme').addEventListener('click', () => {
  racine.dataset.theme = racine.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', racine.dataset.theme); } catch { }
});

// Menu mobile : il se referme quand on choisit une section
const menu = document.getElementById('menu');
menu.addEventListener('click', e => { if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover(); });

// Filtres : chaque bouton porte une valeur, chaque élément filtré la liste de ses étiquettes
document.querySelectorAll('.filtres').forEach(barre => {
  const elements = document.querySelectorAll(barre.dataset.cible);
  barre.addEventListener('click', e => {
    const bouton = e.target.closest('button');
    if (!bouton) return;
    barre.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === bouton));
    elements.forEach(el => el.hidden = bouton.value !== '' && !el.dataset.tags.split(' ').includes(bouton.value));
  });
});

// Épreuve E5 : un lien vers #r10 ouvre directement la fiche R10
const ouvrirFiche = () => {
  const fiche = location.hash && document.getElementById(location.hash.slice(1));
  if (fiche && fiche.tagName === 'DETAILS') { fiche.hidden = false; fiche.open = true; fiche.scrollIntoView(); }
};
addEventListener('hashchange', ouvrirFiche);
ouvrirFiche();

// Accueil : le schéma d'incident se joue une fois quand il arrive à l'écran, puis le visiteur choisit l'étape
const incident = document.querySelector('.incident');
if (incident) {
  const boutons = [...incident.querySelectorAll('.etapes button')];
  const afficher = n => {
    incident.dataset.etape = n;
    boutons.forEach(b => b.setAttribute('aria-pressed', b.value === String(n)));
  };
  let minuteur;
  boutons.forEach(b => b.addEventListener('click', () => { clearInterval(minuteur); afficher(b.value); }));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let n = 1;
    afficher(n);
    new IntersectionObserver(([e], veilleur) => {
      if (!e.isIntersecting) return;
      veilleur.disconnect();
      minuteur = setInterval(() => { afficher(++n); if (n === 4) clearInterval(minuteur); }, 3500);
    }, { threshold: .6 }).observe(incident);
  }
}
