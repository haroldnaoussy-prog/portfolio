// Animation de l'accueil : des points en 3D forment un serveur, une base de données, un réseau, puis HN.
// La souris repousse les points, et un ressort les ramène à leur place.
const zone = document.getElementById('accueil');
const scene = zone.querySelector('.scene');
const toile = zone.querySelector('canvas');
const ctx = toile.getContext('2d');
const choix = [...zone.querySelectorAll('.formes button')];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NB = innerWidth < 720 ? 750 : 1300;

const hasard = (min, max) => min + Math.random() * (max - min);
const entre = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const boule = (centre, rayon) => {
  const a = hasard(0, 2 * Math.PI), z = hasard(-1, 1), r = Math.sqrt(1 - z * z);
  return [centre[0] + rayon * r * Math.cos(a), centre[1] + rayon * r * Math.sin(a), centre[2] + rayon * z];
};
// Point au hasard sur le contour d'un rectangle
const contour = (x, y, l, h, z) => {
  const t = hasard(0, 2 * (l + h));
  if (t < l) return [x + t, y, z];
  if (t < l + h) return [x + l, y + t - l, z];
  if (t < 2 * l + h) return [x + t - l - h, y + h, z];
  return [x, y + t - 2 * l - h, z];
};

const NOEUDS = [[0, 0, 0], [-1, -.55, .3], [.1, -1, -.35], [1, -.5, .25], [.95, .6, -.3], [-.1, 1, .35], [-.95, .55, -.25]];
const LIENS = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [3, 4], [5, 6]];
let lettres = [];

// Chaque forme renvoie la position [x, y, z] du point numéro i, entre -1 et 1
const FORMES = {
  serveur: i => {
    if (i % 10 < 6) return contour(-.7, -1 + (i % 5) * .41, 1.4, .34, .5);
    if (i % 10 < 7) return [.35 + (i % 3) * .12, -.83 + (i % 5) * .41, .5];
    if (i % 10 < 9) return contour(-.7, -1, 1.4, 1.98, hasard(-.5, .5));
    return contour(-.7, -1, 1.4, 1.98, -.5);
  },
  base: i => {
    const a = hasard(0, 2 * Math.PI);
    if (i % 10 < 7) return [.85 * Math.cos(a), [-.95, -.32, .32, .95][i % 4], .85 * Math.sin(a)];
    const r = i % 10 < 8 ? .85 * Math.sqrt(Math.random()) : .85;
    return [r * Math.cos(a), r < .85 ? -.95 : hasard(-.95, .95), r * Math.sin(a)];
  },
  reseau: i => {
    if (i % 10 < 3) return boule(NOEUDS[0], .3);
    if (i % 10 < 7) return boule(NOEUDS[1 + i % 6], .17);
    const [a, b] = LIENS[i % LIENS.length];
    return entre(NOEUDS[a], NOEUDS[b], Math.random());
  },
  initiales: i => {
    const [x, y] = lettres[Math.floor(i * lettres.length / NB)];
    return [x, y, hasard(-.05, .05)];
  }
};

// Les initiales sont écrites sur une image cachée, dont on relève les pixels remplis
const lireLettres = () => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.canvas.width = c.canvas.height = 200;
  c.font = '600 230px "Barlow Condensed", sans-serif';
  c.textAlign = 'center';
  c.fillText('HN', 100, 181);
  const px = c.getImageData(0, 0, 200, 200).data;
  lettres = [];
  for (let y = 0; y < 200; y += 4) for (let x = 0; x < 200; x += 4)
    if (px[(y * 200 + x) * 4 + 3] > 128) lettres.push([(x - 100) / 88, (y - 100) / 88]);
};

// p : position en 3D, but : position à atteindre, d : écart créé par la souris, v : vitesse de cet écart
const points = Array.from({ length: NB }, () => ({
  p: boule([0, 0, 0], 2.6), but: [0, 0, 0], dx: 0, dy: 0, vx: 0, vy: 0,
  allure: hasard(.025, .07), taille: hasard(1, 2.5)
}));

let forme;
const former = nom => {
  forme = nom;
  points.forEach((pt, i) => { pt.but = FORMES[nom](i); if (calme) pt.p = pt.but; });
  choix.forEach(b => b.setAttribute('aria-pressed', b.value === nom));
  if (calme) dessiner(0);
};

let largeur, hauteur, cx, cy, rayon;
const mesurer = () => {
  const z = zone.getBoundingClientRect(), s = scene.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
  [largeur, hauteur] = [z.width, z.height];
  toile.width = largeur * dpr; toile.height = hauteur * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx = s.left - z.left + s.width / 2; cy = s.top - z.top + s.height / 2;
  rayon = Math.min(s.width, s.height) * .36;
  if (calme) dessiner(0);
};

const souris = { x: -999, y: -999 };
zone.addEventListener('pointermove', e => {
  const z = zone.getBoundingClientRect();
  souris.x = e.clientX - z.left; souris.y = e.clientY - z.top;
});
zone.addEventListener('pointerleave', () => souris.x = souris.y = -999);

// Câbles en fond : trois courbes traversées par des paquets de données, effacées derrière le texte
const cables = (t, couleur) => {
  const bord = largeur > 1080 ? largeur * .42 : 0;
  const visible = x => bord ? Math.min(1, Math.max(0, (x - bord) / 220)) : 1;
  for (let n = 0; n < 3; n++) {
    const y = x => cy + (n - 1) * rayon * .75 + Math.sin(x / 260 + t * .25 + n * 2) * 34 + Math.sin(x / 610 - t * .15) * 26;
    ctx.strokeStyle = ctx.fillStyle = couleur; ctx.lineWidth = 1;
    for (let x = bord; x <= largeur; x += 16) {
      ctx.globalAlpha = .26 * visible(x);
      ctx.beginPath(); ctx.moveTo(x, y(x)); ctx.lineTo(x + 16, y(x + 16)); ctx.stroke();
    }
    for (let k = 0; k < 16; k++) {
      const x = bord + (t * (80 + n * 25) + n * 500) % (largeur - bord + 100) - k * 5;
      ctx.globalAlpha = .85 * (1 - k / 16) * visible(x);
      ctx.fillRect(x, y(x) - 1, 4, 2.5);
    }
  }
};

let angle = 0, pente = 0;
function dessiner(t) {
  const clair = document.documentElement.dataset.theme === 'light';
  const [normal, vif] = clair ? ['#0a6b5e', '#b5402a'] : ['#5fe0c6', '#ff9676'];
  ctx.clearRect(0, 0, largeur, hauteur);
  cables(t, normal);

  // La forme se balance et s'incline légèrement vers la souris
  const suivie = souris.x > -999;
  const ampleur = forme === 'initiales' ? .4 : 1;
  angle += ((Math.sin(t * .45) * .6 + (suivie ? (souris.x - cx) / largeur * .7 : 0)) * ampleur - angle) * .05;
  pente += (-.22 + (suivie ? (cy - souris.y) / hauteur * .4 : 0) - pente) * .05;
  const ca = Math.cos(angle), sa = Math.sin(angle), cp = Math.cos(pente), sp = Math.sin(pente);

  for (const pt of points) {
    if (!calme) pt.p = entre(pt.p, pt.but, pt.allure);
    const [x, y, z] = pt.p;
    const x1 = x * ca + z * sa, z1 = z * ca - x * sa;
    const y1 = y * cp + z1 * sp, z2 = z1 * cp - y * sp;
    const zoom = 3.4 / (3.4 - z2);
    const px = cx + x1 * rayon * zoom, py = cy + y1 * rayon * zoom;

    const ex = px + pt.dx - souris.x, ey = py + pt.dy - souris.y, dist = Math.hypot(ex, ey) || 1;
    if (dist < 120) { const f = (1 - dist / 120) * 3.2; pt.vx += ex / dist * f; pt.vy += ey / dist * f; }
    pt.vx = (pt.vx - pt.dx * .03) * .88; pt.vy = (pt.vy - pt.dy * .03) * .88;
    pt.dx += pt.vx; pt.dy += pt.vy;

    ctx.globalAlpha = Math.min(1, Math.max(.16, .62 + z2 * .5));
    ctx.fillStyle = Math.hypot(pt.dx, pt.dy) > 14 ? vif : normal;
    ctx.beginPath();
    ctx.arc(px + pt.dx, py + pt.dy, pt.taille * zoom, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// L'animation s'arrête quand l'accueil n'est plus à l'écran
let image;
const boucle = ms => { dessiner(ms / 1000); image = requestAnimationFrame(boucle); };
new ResizeObserver(mesurer).observe(zone);
mesurer();
document.fonts.load('600 230px "Barlow Condensed"').finally(() => {
  lireLettres();
  const noms = choix.map(b => b.value);
  let n = 0, minuteur;
  former(noms[n]);
  choix.forEach(b => b.addEventListener('click', () => { clearInterval(minuteur); former(b.value); }));
  if (calme) return;
  minuteur = setInterval(() => former(noms[n = (n + 1) % noms.length]), 6000);
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(image);
    if (e.isIntersecting) image = requestAnimationFrame(boucle);
  }).observe(zone);
});
new MutationObserver(() => calme && dessiner(0)).observe(document.documentElement, { attributeFilter: ['data-theme'] });
