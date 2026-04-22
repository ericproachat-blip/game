const path = require('path');
const fs = require('fs');
const PptxGenJS = require('pptxgenjs');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'docs');
const outFile = path.join(outDir, 'Presentation-Jeu-Match3.pptx');

const screenshot = path.join(root, 'screenshot.png');
const bg = path.join(root, 'public', 'assets', 'bg.png');
const logo = path.join(root, 'public', 'assets', 'logo.png');
const star = path.join(root, 'public', 'assets', 'star.png');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'Equipe Projet Match-3';
pptx.company = 'Template Phaser React TS';
pptx.subject = 'Presentation du jeu Match-3';
pptx.title = 'Presentation du jeu Match-3';
pptx.lang = 'fr-FR';
pptx.theme = {
  headFontFace: 'Aptos Display',
  bodyFontFace: 'Aptos'
};

function addHeader(slide, title) {
  slide.background = { color: '0F172A' };
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.8,
    fill: { color: '1D4ED8' },
    line: { color: '1D4ED8' }
  });
  slide.addText(title, {
    x: 0.6,
    y: 0.16,
    w: 12.1,
    h: 0.4,
    fontSize: 20,
    bold: true,
    color: 'FFFFFF'
  });
}

// Slide 1: Title
{
  const slide = pptx.addSlide();
  addHeader(slide, 'Jeu Match-3 - Presentation');

  slide.addText('Prototype realise avec Phaser 4 + React + TypeScript', {
    x: 0.8,
    y: 1.4,
    w: 12,
    h: 0.8,
    fontSize: 26,
    bold: true,
    color: 'E2E8F0',
    align: 'center'
  });

  slide.addText('Objectif: expliquer le jeu, ses regles, et la progression des niveaux.', {
    x: 1.2,
    y: 2.35,
    w: 11,
    h: 0.6,
    fontSize: 16,
    color: 'CBD5E1',
    align: 'center'
  });

  if (fs.existsSync(logo)) {
    slide.addImage({ path: logo, x: 5.1, y: 3.3, w: 3.1, h: 1.8 });
  }
}

// Slide 2: Pitch
{
  const slide = pptx.addSlide();
  addHeader(slide, '1. Concept du jeu');

  slide.addText('Pitch', {
    x: 0.8,
    y: 1.2,
    w: 2,
    h: 0.4,
    fontSize: 20,
    bold: true,
    color: '93C5FD'
  });

  slide.addText('Le joueur echange deux tuiles voisines pour aligner 3 tuiles identiques ou plus.', {
    x: 0.9,
    y: 1.75,
    w: 7.2,
    h: 0.9,
    fontSize: 16,
    color: 'E2E8F0'
  });

  slide.addText('Chaque combinaison rapporte des points.\nLe but est d atteindre le score cible avec un nombre limite de coups.', {
    x: 0.9,
    y: 2.65,
    w: 7.2,
    h: 1.2,
    fontSize: 16,
    color: 'E2E8F0'
  });

  slide.addShape(pptx.ShapeType.roundRect, {
    x: 8.4,
    y: 1.45,
    w: 4.1,
    h: 3.0,
    fill: { color: '1E293B' },
    line: { color: '334155', pt: 1.2 },
    radius: 0.12
  });

  slide.addText('Stack technique', {
    x: 8.7,
    y: 1.75,
    w: 3.5,
    h: 0.4,
    fontSize: 16,
    bold: true,
    color: 'F8FAFC'
  });
  slide.addText('• Phaser 4\n• React 19\n• TypeScript\n• Vite', {
    x: 8.75,
    y: 2.2,
    w: 3.2,
    h: 1.9,
    fontSize: 14,
    color: 'CBD5E1'
  });
}

// Slide 3: Rules
{
  const slide = pptx.addSlide();
  addHeader(slide, '2. Regles du jeu');

  const rules = [
    '1) Cliquer sur une tuile, puis sur une tuile voisine pour les echanger.',
    '2) Un coup est valide seulement s il cree une combinaison.',
    '3) Une combinaison = 3 tuiles identiques (ou plus) en ligne horizontale/verticale.',
    '4) Les tuiles combinees disparaissent, les tuiles au-dessus tombent (gravite).',
    '5) Les cascades peuvent creer des combinaisons bonus.',
    '6) 10 points par tuile detruite.',
    '7) Victoire: score cible atteint avant la fin des coups disponibles.'
  ];

  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.8,
    y: 1.1,
    w: 12,
    h: 5.6,
    fill: { color: '111827' },
    line: { color: '374151', pt: 1 },
    radius: 0.08
  });

  slide.addText(rules.join('\n'), {
    x: 1.1,
    y: 1.45,
    w: 11.2,
    h: 5.0,
    fontSize: 16,
    color: 'E5E7EB',
    breakLine: true
  });
}

// Slide 4: Level design
{
  const slide = pptx.addSlide();
  addHeader(slide, '3. Progression et difficulte');

  slide.addText('Niveaux configures', {
    x: 0.9,
    y: 1.2,
    w: 4,
    h: 0.5,
    fontSize: 18,
    bold: true,
    color: '93C5FD'
  });

  const rows = [
    [{ text: 'Niveau', options: { bold: true, color: '0F172A' } }, { text: 'Grille', options: { bold: true, color: '0F172A' } }, { text: 'Score cible', options: { bold: true, color: '0F172A' } }, { text: 'Coups max', options: { bold: true, color: '0F172A' } }],
    ['1', '6x6', '1000', '25'],
    ['2', '6x6', '1500', '22'],
    ['3', '7x7', '2000', '20'],
    ['4', '7x7', '2500', '18'],
    ['5', '8x8', '3000', '20']
  ];

  slide.addTable(rows, {
    x: 0.9,
    y: 1.9,
    w: 7.6,
    h: 3.6,
    border: { type: 'solid', color: '94A3B8', pt: 1 },
    fill: 'E2E8F0',
    color: '0F172A',
    fontSize: 14,
    rowH: 0.52
  });

  slide.addShape(pptx.ShapeType.roundRect, {
    x: 9.0,
    y: 1.9,
    w: 3.4,
    h: 3.8,
    fill: { color: '1E293B' },
    line: { color: '334155', pt: 1 },
    radius: 0.08
  });

  slide.addText('Ce qui augmente:', {
    x: 9.25,
    y: 2.15,
    w: 3,
    h: 0.4,
    fontSize: 14,
    bold: true,
    color: 'F8FAFC'
  });

  slide.addText('• Taille de grille\n• Score a atteindre\n• Pression sur le nombre de coups', {
    x: 9.25,
    y: 2.55,
    w: 2.9,
    h: 1.8,
    fontSize: 13,
    color: 'CBD5E1'
  });
}

// Slide 5: Capture ecran principale
{
  const slide = pptx.addSlide();
  addHeader(slide, '4. Capture d ecran - Vue de jeu');

  slide.addText('Capture du projet (template / interface de jeu)', {
    x: 0.9,
    y: 1.1,
    w: 8,
    h: 0.5,
    fontSize: 15,
    color: 'CBD5E1'
  });

  if (fs.existsSync(screenshot)) {
    slide.addImage({ path: screenshot, x: 0.9, y: 1.7, w: 11.5, h: 4.8 });
  } else {
    slide.addText('Image screenshot.png introuvable', {
      x: 1,
      y: 2,
      w: 10,
      h: 1,
      fontSize: 20,
      color: 'FCA5A5'
    });
  }
}

// Slide 6: Elements visuels utilises
{
  const slide = pptx.addSlide();
  addHeader(slide, '5. Captures et elements graphiques');

  slide.addText('Assets utilises dans le jeu', {
    x: 0.9,
    y: 1.1,
    w: 4,
    h: 0.4,
    fontSize: 16,
    color: 'CBD5E1'
  });

  if (fs.existsSync(bg)) {
    slide.addText('Fond', { x: 0.9, y: 1.55, w: 2, h: 0.3, fontSize: 13, color: 'E2E8F0' });
    slide.addImage({ path: bg, x: 0.9, y: 1.9, w: 4.0, h: 2.4 });
  }

  if (fs.existsSync(logo)) {
    slide.addText('Logo', { x: 5.3, y: 1.55, w: 2, h: 0.3, fontSize: 13, color: 'E2E8F0' });
    slide.addImage({ path: logo, x: 5.3, y: 1.9, w: 3.2, h: 2.0 });
  }

  if (fs.existsSync(star)) {
    slide.addText('Sprite etoile', { x: 9.0, y: 1.55, w: 3, h: 0.3, fontSize: 13, color: 'E2E8F0' });
    slide.addImage({ path: star, x: 9.2, y: 2.1, w: 2.2, h: 2.2 });
  }

  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.9,
    y: 4.7,
    w: 11.5,
    h: 1.7,
    fill: { color: '1E293B' },
    line: { color: '334155', pt: 1 },
    radius: 0.08
  });

  slide.addText('Astuce demo: montrer un enchainement de combinaisons + cascade en live pour rendre la presentation plus impactante.', {
    x: 1.2,
    y: 5.18,
    w: 10.9,
    h: 1.0,
    fontSize: 15,
    color: 'F8FAFC'
  });
}

// Slide 7: Conclusion
{
  const slide = pptx.addSlide();
  addHeader(slide, '6. Conclusion');

  slide.addText('Le jeu Match-3 est pret pour:', {
    x: 0.9,
    y: 1.4,
    w: 6,
    h: 0.5,
    fontSize: 22,
    bold: true,
    color: 'E2E8F0'
  });

  slide.addText('• Publication sur GitHub Pages\n• Demonstration projet\n• Ajout de nouvelles mecaniques (bonus, combos, effets)', {
    x: 1.1,
    y: 2.05,
    w: 8.4,
    h: 2.0,
    fontSize: 18,
    color: 'BFDBFE'
  });

  slide.addText('Merci !', {
    x: 9.4,
    y: 5.3,
    w: 2.8,
    h: 0.7,
    fontSize: 34,
    bold: true,
    color: 'F8FAFC',
    align: 'right'
  });
}

pptx.writeFile({ fileName: outFile })
  .then(() => {
    console.log(`Presentation generated: ${outFile}`);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
