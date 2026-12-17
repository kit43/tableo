import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
} from 'node:fs';

const output = 'o2switch-upload';

if (!existsSync('dist/index.html')) {
  throw new Error('Lance d’abord `npm run build`.');
}

rmSync(output, { recursive: true, force: true });
cpSync('dist', output, { recursive: true });

// Le standalone sert uniquement à l’ouverture locale par double-clic.
rmSync(`${output}/standalone.html`, { force: true });

mkdirSync(`${output}/api`, { recursive: true });
mkdirSync(`${output}/uploads`, { recursive: true });

copyFileSync('o2switch/upload.php', `${output}/api/upload.php`);
copyFileSync(
  'o2switch/config.example.php',
  `${output}/api/config.example.php`
);
copyFileSync('o2switch/api.htaccess', `${output}/api/.htaccess`);
copyFileSync('o2switch/uploads.htaccess', `${output}/uploads/.htaccess`);

console.log(`Dossier prêt : ${output}/`);
console.log('Sur le serveur, renommer api/config.example.php en api/config.php puis renseigner le secret.');
