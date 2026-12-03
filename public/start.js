const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const rootDir = __dirname;
const serverPath = path.join(rootDir, 'server.js');
const indexHtmlPath = path.join(rootDir, 'public', 'index.html');

if (!fs.existsSync(serverPath)) {
  console.error('Erreur : server.js introuvable.');
  process.exit(1);
}

if (!fs.existsSync(indexHtmlPath)) {
  console.error('Erreur : public/index.html introuvable.');
  process.exit(1);
}

// Sauvegarde avant toute modification
const backupHtmlPath = indexHtmlPath + '.bak';

if (!fs.existsSync(backupHtmlPath)) {
  fs.copyFileSync(indexHtmlPath, backupHtmlPath);
}

// Nettoyage prudent du HTML
let html = fs.readFileSync(indexHtmlPath, 'utf8');
html = html.replace(/<\/html>[\s\S]*$/i, '</html>\n');
html = html.replace(/~\s*$/gm, '');

fs.writeFileSync(indexHtmlPath, html, 'utf8');

console.log('Vérification terminée.');
console.log('Démarrage de LABS...');

const child = spawn(process.execPath, [serverPath], {
  cwd: rootDir,
  stdio: 'inherit'
});

child.on('error', (error) => {
  console.error('Erreur de démarrage :', error.message);
});

child.on('exit', (code) => {
  console.log(`Serveur arrêté (code ${code}).`);
});