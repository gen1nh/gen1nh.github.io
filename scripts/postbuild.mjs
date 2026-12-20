import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// Ensure GitHub Pages serves all static files without Jekyll processing
fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

// Generate dist/cases/index.html with dedicated SEO metadata for /cases/
const casesHtml = indexHtml
  .replace(
    /<title>.*?<\/title>/,
    '<title>Cases, Genisson Souza Santana, UI/UX Designer</title>'
  )
  .replace(
    /<meta name="description" content="[^"]*">/,
    '<meta name="description" content="Dois cases curtos de Genisson Souza Santana: o Gestor, app de campo do Grupo José Augusto Vieira, e o Pincel Guia, estúdio gratuito de pintura de miniaturas.">'
  )
  .replace(
    /<link rel="canonical" href="[^"]*">/,
    '<link rel="canonical" href="https://gen1nh.github.io/cases/">'
  )
  .replace(
    /<meta property="og:title" content="[^"]*">/,
    '<meta property="og:title" content="Cases, Genisson Souza Santana, UI/UX Designer">'
  )
  .replace(
    /<meta property="og:description" content="[^"]*">/,
    '<meta property="og:description" content="O Gestor, do planejamento na planilha ao módulo completo no app, e o Pincel Guia, estúdio gratuito para quem pinta miniatura.">'
  )
  .replace(
    /<meta property="og:url" content="[^"]*">/,
    '<meta property="og:url" content="https://gen1nh.github.io/cases/">'
  )
  .replace(
    /<meta name="twitter:title" content="[^"]*">/,
    '<meta name="twitter:title" content="Cases, Genisson Souza Santana, UI/UX Designer">'
  )
  .replace(
    /<meta name="twitter:description" content="[^"]*">/,
    '<meta name="twitter:description" content="O Gestor e o Pincel Guia, dois cases curtos de processo, decisão e tela.">'
  );

fs.mkdirSync(path.join(distDir, 'cases'), { recursive: true });
fs.writeFileSync(path.join(distDir, 'cases', 'index.html'), casesHtml);
console.log('Generated dist/cases/index.html and dist/.nojekyll');
