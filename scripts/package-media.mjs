import {
  copyFileSync,
  existsSync,
  mkdirSync,
  rmSync,
} from 'node:fs';

const output = 'o2switch-media';

if (!existsSync('o2switch/upload.php')) {
  throw new Error('Fichiers o2switch introuvables.');
}

rmSync(output, { recursive: true, force: true });
mkdirSync(`${output}/api`, { recursive: true });
mkdirSync(`${output}/uploads`, { recursive: true });

copyFileSync('o2switch/upload.php', `${output}/api/upload.php`);
copyFileSync(
  'o2switch/config.example.php',
  `${output}/api/config.example.php`
);
copyFileSync('o2switch/api.htaccess', `${output}/api/.htaccess`);
copyFileSync('o2switch/uploads.htaccess', `${output}/uploads/.htaccess`);

console.log(
  'Dossier médias prêt : o2switch-media. Ce dossier devient le docroot de uploads.tableo.ca.'
);
