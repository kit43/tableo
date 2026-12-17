<?php
declare(strict_types=1);

return [
    // Secret partagé avec l'API Node, long et aléatoire (32+ caractères).
    'secret' => 'remplacer-par-un-secret-long-et-aleatoire',

    // Dossier réel : docroot de uploads.tableo.ca.
    'upload_dir' => dirname(__DIR__) . '/uploads',

    // URL publique du dossier uploads.
    'public_base' => 'https://uploads.tableo.ca/uploads',

    // Origines autorisées à appeler l'upload.
    'allowed_origins' => [
        'https://tableo.ca',
        'https://www.tableo.ca',
    ],
];
