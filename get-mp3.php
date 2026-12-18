<?php
if (!isset($_GET['code'])) {
    header('HTTP/1.0 404 Not Found');
    echo 'File not found';
    exit;
}

$code = $_GET['code'];
if (!preg_match('/^[A-Z0-9]{5}$/', $code)) {
    header('HTTP/1.0 404 Not Found');
    echo 'Invalid code format';
    exit;
}

$uploadDir = 'uploads/';
$files = glob($uploadDir . $code . '.*');

if (empty($files)) {
    header('HTTP/1.0 404 Not Found');
    echo 'File not found';
    exit;
}

$filePath = $files[0];
if (!file_exists($filePath)) {
    header('HTTP/1.0 404 Not Found');
    echo 'File not found';
    exit;
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($filePath);

header('Content-Type: ' . $mimeType);
header('Content-Length: ' . filesize($filePath));
header('Content-Disposition: inline; filename="' . basename($filePath) . '"');
header('Accept-Ranges: bytes');

readfile($filePath);
?>