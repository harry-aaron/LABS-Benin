const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, 'public', 'index.html');

if (!fs.existsSync(targetPath)) {
  console.error('Fichier introuvable :', targetPath);
  process.exit(1);
}

// Sauvegarde de sécurité avant modification
const backupPath = targetPath + '.bak';
fs.copyFileSync(targetPath, backupPath);

let html = fs.readFileSync(targetPath, 'utf8');

// 1. Nettoie les caractères parasites après </html> et les doublons évidents de balises
html = html.replace(/<\/html>[\s\S]*$/i, '</html>\n');
html = html.replace(/~\s*$/gm, '');

// 2. Corrige ou ajoute les règles CSS de dimensionnement d'images et du logo
const cleanImageCss = `
    .logo-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 104px;
      height: 104px;
      border-radius: 50%;
      background: #ffffff;
      margin: 0 auto 12px;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
      border: 4px solid #c8e6c9;
      overflow: hidden;
    }
    .logo-badge img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .poster-img {
      width: 100%;
      max-height: 440px;
      object-fit: contain;
      display: block;
      border-radius: 8px;
    }
    .diversity-cover {
      width: 100%;
      height: 190px;
      object-fit: cover;
      display: block;
    }
    .product-img {
      width: 100%;
      height: 165px;
      object-fit: cover;
      display: block;
    }
    .cart-thumb {
      width: 50px;
      height: 50px;
      object-fit: cover;
      border-radius: 6px;
      display: block;
    }
`;

if (html.includes('</style>')) {
  // Remplace un éventuel bloc .logo-badge existant puis injecte les tailles d'images propres avant </style>
  html = html.replace(/\.logo-badge\s*\{[\s\S]*?\n\s*\}/g, '');
  html = html.replace(/\.logo-badge img\s*\{[\s\S]*?\n\s*\}/g, '');
  html = html.replace('</style>', `${cleanImageCss}\n  </style>`);
}

// 3. Vérifie que le badge logo dans <header> pointe vers /images/logo.jpeg
html = html.replace(
  /<div class="logo-badge">[\s\S]*?<\/div>/i,
  `<div class="logo-badge">\n      <img src="/images/logo.jpeg" alt="Logo LABS - Local Agri Breeding & Services" />\n    </div>`
);

// 4. S'assure que le lien WhatsApp existe bien s'il a été masqué ou retiré
if (!html.includes('id="whatsapp-order"')) {
  html = html.replace(
    /<\/section>(\s*<\/div>\s*<script>)/i,
    `  <a id="whatsapp-order" class="btn-wa" href="#" target="_blank" rel="noopener">Commander sur WhatsApp</a>\n    </section>$1`
  );
}

// 5. Répare les fermetures de fin de <script> si tronquées
html = html.replace(
  /(waLink\.href\s*=\s*`[^`]*`)\s*;?\s*\n?\s*(renderTableOfContents\(\);)/,
  '$1;\n      }\n\n      $2'
);

// Équilibre les accolades/parenthèses avant </script> si besoin
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/i);
if (scriptMatch) {
  let scriptBody = scriptMatch[1];
  const openBraces = (scriptBody.match(/\{/g) || []).length;
  const closeBraces = (scriptBody.match(/\}/g) || []).length;
  if (openBraces > closeBraces) {
    scriptBody += '\n' + '}'.repeat(openBraces - closeBraces) + '\n';
  }
  const openParens = (scriptBody.match(/\(/g) || []).length;
  const closeParens = (scriptBody.match(/\)/g) || []).length;
  if (openParens > closeParens) {
    scriptBody += ')'.repeat(openParens - closeParens) + ';\n';
  }
  html = html.replace(/<script>[\s\S]*?<\/script>/i, `<script>${scriptBody}</script>`);
}

fs.writeFileSync(targetPath, html, 'utf8');
console.log('Correction appliquee sur public/index.html (sauvegarde : public/index.html.bak)');