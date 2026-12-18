<?php

error_log("Upload audio request received");

$uploadDir = 'uploads/'; // Storage directory
$allowedTypes = ['audio/mpeg', 'audio/mp3'];
$maxFileSize = 20 * 1024 * 1024; // 20MB max

function generateUniqueCode($length = 5) {
    $characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    $code = '';
    for ($i = 0; $i < $length; $i++) {
        $code .= $characters[rand(0, strlen($characters) - 1)];
    }
    return $code;
}

function respondWithError($message, $code = 400) {
    header('Content-Type: application/json');
    http_response_code($code);
    echo json_encode(['error' => $message]);
    exit;
}

// Log data request
error_log("Request data: " . print_r($_POST, true));
error_log("Files data: " . print_r($_FILES, true));

if (!isset($_FILES['audio'])) {
    respondWithError('No file uploaded');
}

$file = $_FILES['audio'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    switch ($file['error']) {
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE:
            respondWithError('File size too large');
            break;
        case UPLOAD_ERR_PARTIAL:
            respondWithError('File only partially uploaded');
            break;
        case UPLOAD_ERR_NO_FILE:
            respondWithError('No file uploaded');
            break;
        default:
            respondWithError('Error during upload');
    }
}

if ($file['size'] > $maxFileSize) {
    respondWithError('File exceeds maximum size (20MB)');
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$fileType = $finfo->file($file['tmp_name']);

error_log("File type: " . $fileType);

if (!in_array($fileType, $allowedTypes)) {
    respondWithError('Invalid file type. Please upload MP3 file');
}

if (!file_exists($uploadDir)) {
    if (!mkdir($uploadDir, 0777, true)) {
        error_log("Failed to create directory: " . $uploadDir);
        respondWithError('Failed to create upload directory', 500);
    }
    chmod($uploadDir, 0777); 
}

$fileCode = generateUniqueCode();
$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$newFilename = $fileCode . '.' . $extension;
$targetPath = $uploadDir . $newFilename;

error_log("Attempting to move file to: " . $targetPath);

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    error_log("Failed to move uploaded file. PHP error: " . (error_get_last() ? error_get_last()['message'] : 'Unknown error'));
    respondWithError('Failed to save file', 500);
}

header('Content-Type: application/json');
echo json_encode([
    'success' => true,
    'fileCode' => $fileCode,
    'filename' => $newFilename
]);
?>