<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Configuration upload absente.']);
    exit;
}

/** @var array{secret:string,upload_dir:string,public_base:string,allowed_origins:string[]} $config */
$config = require $configFile;
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin !== '' && in_array($origin, $config['allowed_origins'], true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Authorization, Content-Type');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function fail(int $status, string $message): never
{
    http_response_code($status);
    echo json_encode(['ok' => false, 'error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fail(405, 'Méthode non autorisée.');
}

$authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if (!preg_match('/^Bearer\s+(\d+)\.([a-f0-9]{64})$/i', $authorization, $matches)) {
    fail(401, 'Jeton upload manquant ou invalide.');
}

$expiry = (int) $matches[1];
if ($expiry < time()) {
    fail(401, 'Jeton upload expiré.');
}

$expected = hash_hmac('sha256', (string) $expiry, $config['secret']);
if (!hash_equals($expected, strtolower($matches[2]))) {
    fail(401, 'Signature upload invalide.');
}

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    fail(400, 'Aucun fichier reçu.');
}

$file = $_FILES['file'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    fail(400, 'Échec du transfert du fichier.');
}
if (($file['size'] ?? 0) > 8 * 1024 * 1024) {
    fail(413, 'Image trop lourde : 8 Mo maximum.');
}

$info = @getimagesize($file['tmp_name']);
if ($info === false) {
    fail(400, 'Fichier image invalide.');
}

$allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
if (!in_array($info['mime'], $allowedMimes, true)) {
    fail(400, 'Format non pris en charge. Utilisez JPEG, PNG ou WebP.');
}

$source = @imagecreatefromstring(file_get_contents($file['tmp_name']));
if ($source === false) {
    fail(400, 'Image illisible.');
}

$width = imagesx($source);
$height = imagesy($source);
$maxSize = 1600;
$ratio = min(1, $maxSize / $width, $maxSize / $height);
$newWidth = max(1, (int) round($width * $ratio));
$newHeight = max(1, (int) round($height * $ratio));

$canvas = imagecreatetruecolor($newWidth, $newHeight);
if ($canvas === false) {
    fail(500, 'Préparation image impossible.');
}

if ($info['mime'] === 'image/jpeg') {
    imagefill($canvas, 0, 0, imagecolorallocate($canvas, 255, 255, 255));
} else {
    imagealphablending($canvas, false);
    imagesavealpha($canvas, true);
    $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
    imagefill($canvas, 0, 0, $transparent);
    imagealphablending($canvas, true);
}

imagecopyresampled($canvas, $source, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
imagedestroy($source);

$year = gmdate('Y');
$month = gmdate('m');
$directory = rtrim($config['upload_dir'], '/') . '/' . $year . '/' . $month;
if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
    fail(500, 'Dossier upload inaccessible.');
}

$webpAvailable = function_exists('imagewebp');
$filename = bin2hex(random_bytes(16)) . ($webpAvailable ? '.webp' : '.jpg');
$target = $directory . '/' . $filename;

if ($webpAvailable) {
    $saved = imagewebp($canvas, $target, 82);
} else {
    $saved = imagejpeg($canvas, $target, 86);
}
imagedestroy($canvas);

if (!$saved) {
    fail(500, 'Enregistrement image impossible.');
}

$publicBase = rtrim($config['public_base'], '/');
$url = $publicBase . '/' . $year . '/' . $month . '/' . $filename;

echo json_encode([
    'ok' => true,
    'url' => $url,
    'path' => $year . '/' . $month . '/' . $filename,
    'mime' => $webpAvailable ? 'image/webp' : 'image/jpeg',
    'width' => $newWidth,
    'height' => $newHeight,
    'bytes' => filesize($target) ?: 0,
], JSON_UNESCAPED_UNICODE);
