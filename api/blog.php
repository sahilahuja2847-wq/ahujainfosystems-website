<?php
/* Server-rendered blog: /blog/p/<slug>/ and /blog-sitemap.xml from the Drive "Ahuja Blog Posts" folder (via Apps Script). */
date_default_timezone_set('Asia/Kolkata');
const GS = 'https://script.google.com/macros/s/AKfycbzomxgjr9Tj5J8AAo2hURJBYnqTki9I2lNboL8bhfSd5Lm9APwIbt-MltEUlccOEJD8/exec';
const SITE = 'https://ahujainfosystems.in';
$C = __DIR__ . '/data/blogcache'; if (!is_dir($C)) @mkdir($C, 0750, true);
function gs($payload, $key, $ttl) {
  global $C; $f = "$C/" . md5($key) . '.json';
  if (is_file($f) && time() - filemtime($f) < $ttl) return json_decode(file_get_contents($f), true);
  $ch = curl_init(GS);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($payload), CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => 20, CURLOPT_HTTPHEADER => ['Content-Type: text/plain']]);
  $r = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  $j = json_decode((string)$r, true);
  if ($code === 200 && !empty($j['ok'])) { file_put_contents($f, json_encode($j)); return $j; }
  return is_file($f) ? json_decode(file_get_contents($f), true) : null; // stale copy if Google is slow
}
$e = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
/* posts stored on this server (content/blog/*.json) come first; Drive posts via Apps Script are added after */
function localPosts() { $L = [];
  foreach (glob(__DIR__ . '/../content/blog/*.json') ?: [] as $f) { $p = json_decode(file_get_contents($f), true);
    if ($p && !empty($p['slug']) && ($p['status'] ?? '') !== 'draft' && ($p['date'] ?? '') <= date('Y-m-d')) $L[$p['slug']] = $p; }
  return $L; }
function allList() { $L = []; foreach (localPosts() as $p) $L[$p['slug']] = ['slug' => $p['slug'], 'title' => $p['title'], 'desc' => $p['desc'] ?? '', 'date' => $p['date'] ?? '', 'cat' => $p['cat'] ?? 'Guides', 'cover' => $p['cover'] ?? ''];
  $j = gs(['action' => 'blog_list'], 'list', 3600); foreach (($j['posts'] ?? []) as $p) if (!isset($L[$p['slug']])) $L[$p['slug']] = $p;
  $L = array_values($L); usort($L, fn($a, $b) => strcmp($b['date'], $a['date'])); return $L; }

if (isset($_GET['sitemap'])) {
  header('Content-Type: application/xml; charset=utf-8');
  echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
  foreach (allList() as $p) echo '  <url><loc>' . SITE . '/blog/p/' . $e($p['slug']) . '/</loc><lastmod>' . $e($p['date']) . "</lastmod></url>\n";
  echo "</urlset>\n"; exit;
}
if (isset($_GET['list'])) { header('Content-Type: application/json'); echo json_encode(['ok' => true, 'posts' => allList()]); exit; }

$slug = preg_replace('/[^a-z0-9-]/', '', strtolower((string)($_GET['s'] ?? '')));
$loc = localPosts(); $p = $loc[$slug] ?? null;
if (!$p && $slug) { $j = gs(['action' => 'blog_get', 'slug' => $slug], 'p_' . $slug, 3600); $p = $j['post'] ?? null; }
if (!$p) { http_response_code(404); header('Location: /blog/', true, 302); exit; }

$url = SITE . "/blog/p/$slug/";
$title = mb_substr($p['title'], 0, 70); $desc = $p['desc'] ?: mb_substr(trim(strip_tags($p['html'])), 0, 155);
$img = !empty($p['cover']) && preg_match('#^https://#', $p['cover']) ? $p['cover'] : SITE . '/assets/og.png';
/* keep only safe tags from the article */
$body = preg_replace('#<(script|style|iframe|object|embed)[\s\S]*?</\1>#i', '', (string)$p['html']);
$body = preg_replace('/\son\w+\s*=\s*("[^"]*"|\'[^\']*\'|\S+)/i', '', $body);
$body = strip_tags($body, '<h2><h3><p><ul><ol><li><b><strong><em><i><a><br><table><thead><tbody><tr><th><td><figure><img><figcaption><blockquote>');
$date = $e($p['date'] ?? ''); $cat = $e($p['cat'] ?? 'Guides');
$schema = json_encode(['@context' => 'https://schema.org', '@graph' => [
  ['@type' => 'BreadcrumbList', 'itemListElement' => [
    ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => SITE . '/'],
    ['@type' => 'ListItem', 'position' => 2, 'name' => 'Blog', 'item' => SITE . '/blog/'],
    ['@type' => 'ListItem', 'position' => 3, 'name' => $p['title'], 'item' => $url]]],
  ['@type' => 'BlogPosting', 'headline' => $p['title'], 'description' => $desc, 'datePublished' => $p['date'] ?? '', 'dateModified' => $p['date'] ?? '',
   'mainEntityOfPage' => $url, 'image' => $img, 'keywords' => implode(', ', (array)($p['keywords'] ?? [])), 'inLanguage' => ($p['lang'] ?? 'en') === 'hi' ? 'hi-IN' : 'en-IN',
   'author' => ['@type' => 'Organization', 'name' => 'Ahuja Infosystems', 'url' => SITE . '/about/'],
   'publisher' => ['@type' => 'Organization', 'name' => 'Ahuja Infosystems', 'logo' => ['@type' => 'ImageObject', 'url' => SITE . '/assets/logo.svg']]]]], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
$main = '<nav class="bc" aria-label="Breadcrumb"><a href="/">Home</a> <span>›</span> <a href="/blog/">Blog</a> <span>›</span> <span>' . $e(mb_strimwidth($p['title'], 0, 48, '…')) . '</span></nav>'
  . '<article class="sec art"><div class="in"><p class="kick">' . $cat . ' · ' . $date . '</p><h1>' . $e($p['title']) . '</h1>'
  . ($p['desc'] ? '<p class="lead">' . $e($p['desc']) . '</p>' : '') . '<div class="abody">' . $body . '</div>'
  . '<p style="margin-top:28px"><a class="btn" href="/quote/">Get an instant price</a> <a class="btn ghost" href="#chat">Ask Riya</a></p></div></article>';
$t = file_get_contents(__DIR__ . '/blog-template.html');
header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: public, max-age=600');
echo strtr($t, ['{{TITLE}}' => $e($title), '{{DESC}}' => $e(mb_substr($desc, 0, 158)), '{{URL}}' => $url, '{{IMG}}' => $e($img), '{{SCHEMA}}' => $schema, '{{MAIN}}' => $main]);
