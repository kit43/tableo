import {
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';

const standaloneFile = 'dist-standalone/index.html';

if (!existsSync(standaloneFile)) {
  throw new Error('Build standalone introuvable : dist-standalone/index.html');
}

const leftoverAssets = existsSync('dist-standalone/assets')
  ? readdirSync('dist-standalone/assets')
  : [];

if (leftoverAssets.length > 0) {
  throw new Error(
    `Le build standalone contient encore des assets externes : ${leftoverAssets.join(', ')}`
  );
}

const html = readFileSync(standaloneFile, 'utf8').replace(
  /<base href="\/" ?\/?>/i,
  '<base href="./" />'
);

writeFileSync('dist/standalone.html', html);
rmSync('dist-standalone', { recursive: true, force: true });

console.log('dist/standalone.html généré pour une ouverture locale par double-clic.');
