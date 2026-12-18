<?php
/* Product photo upload for Ahuja Infosystems (owner only, PIN protected). Saves /assets/products/<id>.jpg */
header('Content-Type: application/json'); header('Cache-Control: no-store');
const PIN_HASH = '$2y$10$hDKgE5leKTQDThTof..oTe5Dk3rAouMA/mmd9syryPG/iq.V7Q7WW';
$pin = (string)($_POST['pin'] ?? '');
if (!password_verify($pin, PIN_HASH)) { http_response_code(403); echo '{"ok":false,"err":"Wrong PIN"}'; exit; }
if (($_POST['action'] ?? '') === 'check') { echo '{"ok":true}'; exit; }
$id = preg_replace('/[^a-z0-9-]/', '', strtolower((string)($_POST['id'] ?? '')));
$cat = json_decode(@file_get_contents(__DIR__ . '/../assets/catalog.json'), true);
$ids = array_column($cat['products'] ?? [], 'id');
if (!$id || !in_array($id, $ids, true)) { echo '{"ok":false,"err":"Unknown product"}'; exit; }
$f = $_FILES['photo'] ?? null;
if (!$f || $f['error'] !== UPLOAD_ERR_OK || $f['size'] > 15 * 1048576) { echo '{"ok":false,"err":"Upload failed or file too big (max 15 MB)"}'; exit; }
$info = @getimagesize($f['tmp_name']);
if (!$info) { echo '{"ok":false,"err":"Not an image"}'; exit; }
$src = $info[2] === IMAGETYPE_PNG ? imagecreatefrompng($f['tmp_name']) : ($info[2] === IMAGETYPE_WEBP ? imagecreatefromwebp($f['tmp_name']) : imagecreatefromjpeg($f['tmp_name']));
if (!$src) { echo '{"ok":false,"err":"Use a JPG, PNG or WEBP photo"}'; exit; }
if (function_exists('exif_read_data') && $info[2] === IMAGETYPE_JPEG) { $ex = @exif_read_data($f['tmp_name']); $o = $ex['Orientation'] ?? 1; if ($o == 3) $src = imagerotate($src, 180, 0); elseif ($o == 6) $src = imagerotate($src, -90, 0); elseif ($o == 8) $src = imagerotate($src, 90, 0); }
/* square 900x900 on white, product centred */
$w = imagesx($src); $h = imagesy($src); $S = 900; $pad = 40; $sc = min(($S - 2 * $pad) / $w, ($S - 2 * $pad) / $h);
$nw = (int)round($w * $sc); $nh = (int)round($h * $sc);
$dst = imagecreatetruecolor($S, $S); imagefill($dst, 0, 0, imagecolorallocate($dst, 255, 255, 255));
imagecopyresampled($dst, $src, (int)(($S - $nw) / 2), (int)(($S - $nh) / 2), 0, 0, $nw, $nh, $w, $h);
$dir = __DIR__ . '/../assets/products'; if (!is_dir($dir)) mkdir($dir, 0755, true);
imagejpeg($dst, "$dir/$id.jpg", 85);
$list = json_decode(@file_get_contents("$dir/index.json"), true) ?: [];
$list[$id] = time(); file_put_contents("$dir/index.json", json_encode($list));
echo json_encode(['ok' => true, 'url' => "/assets/products/$id.jpg?v=" . time(), 'done' => count($list), 'total' => count($ids)]);
