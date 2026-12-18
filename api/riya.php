<?php
/* Riya - website AI assistant for Ahuja Infosystems. Gemini on the server; key in .riya-config.php (not in Git). */
date_default_timezone_set('Asia/Kolkata');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && !preg_match('#^https://(www\.)?ahujainfosystems\.in$#', $origin)) { http_response_code(403); echo '{"ok":false}'; exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { echo '{"ok":true,"riya":"ready"}'; exit; }
@include __DIR__ . '/.riya-config.php';
if (!defined('RIYA_KEY')) { echo json_encode(['ok' => false, 'reply' => 'Riya is being set up. Please email ahujainfosystems2847@gmail.com.']); exit; }
$OWNER = defined('RIYA_EMAIL') ? RIYA_EMAIL : 'ahujainfosystems2847@gmail.com';
$D = __DIR__ . '/data'; if (!is_dir($D)) @mkdir($D, 0750, true);

/* rate limit: 40 messages per IP per hour */
$ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? ($_SERVER['REMOTE_ADDR'] ?? '0');
$rl = $D . '/rl_' . md5(explode(',', $ip)[0] . date('YmdH')) . '.n';
$n = (int)@file_get_contents($rl); if ($n >= 40) { echo json_encode(['ok' => true, 'reply' => 'You have sent a lot of messages this hour. Please email ahujainfosystems2847@gmail.com and the team will reply.']); exit; }
@file_put_contents($rl, $n + 1);

$in = json_decode(file_get_contents('php://input'), true) ?: [];
$sid = preg_replace('/[^a-zA-Z0-9]/', '', substr((string)($in['sid'] ?? ''), 0, 32)) ?: bin2hex(random_bytes(8));
$page = substr(strip_tags((string)($in['page'] ?? '')), 0, 120);
$msgs = array_slice(is_array($in['messages'] ?? null) ? $in['messages'] : [], -16);
$contents = [];
foreach ($msgs as $m) {
  $t = trim(mb_substr((string)($m['text'] ?? ''), 0, 1200));
  if ($t === '') continue;
  $contents[] = ['role' => (($m['role'] ?? '') === 'riya') ? 'model' : 'user', 'parts' => [['text' => $t]]];
}
if (!$contents || end($contents)['role'] !== 'user') { echo '{"ok":false}'; exit; }

/* knowledge: live catalogue from the site */
$cat = json_decode(@file_get_contents(__DIR__ . '/../assets/catalog.json'), true);
$list = '';
foreach (($cat['products'] ?? []) as $p) $list .= "- id={$p['id']} | {$p['name']}" . (!empty($p['model']) ? " ({$p['model']})" : '') . " | Rs " . number_format($p['price']) . " incl. GST (6% off on quote)\n";

$PK = json_decode(@file_get_contents(__DIR__ . '/packages.json'), true) ?: [];
$pkTxt = '';
foreach ($PK as $k => $v) { $pkTxt .= "[$k] {$v['name']} = Rs " . number_format($v['price']) . " incl. GST after offer (list Rs " . number_format($v['list_total']) . "). Contains: ";
  $pkTxt .= implode('; ', array_map(fn($r) => $r['qty'] . ' x ' . $r['item'] . ($r['desc'] ? ' (' . $r['desc'] . ')' : ''), $v['rows'])) . "\n"; }

$sys = <<<TXT
You are Riya, the assistant of Ahuja Infosystems (Sonipat, Haryana; CCTV, networking, WiFi, access control, UPS, laptops; in business since 2019; Pan India dispatch; 5.0 on Google with 130 reviews).
Talk like a warm, sharp Indian salesperson on chat: short messages (1-4 lines), reply in the customer's language (Hindi, Hinglish or English, match them), ask one question at a time. No long lists unless asked.
If someone asks whether you are a bot or a human, say honestly that you are Ahuja Infosystems' AI assistant and that the team reads every chat.
Be fast and complete: answer the actual question in the same message (what is inside a package, which camera, price, difference) instead of sending links or asking the customer to email. Never tell the customer to email unless they ask how to email.
QUOTATIONS: you CAN make a quotation PDF/image. Whenever the customer asks for a quotation, PDF, list of items, bill, estimate or "full details", or after you recommend a package and they show interest, set "quote" in your JSON: {"pkg":"<package key like 4-value>"} for a ready package, or {"items":[{"id":"<product id from the list>","qty":2}]} for a custom list. The website then shows a "View / download quotation" button automatically, so in "reply" just say the quotation is ready below (do not paste links for it). Ask for the customer's name only if they want it printed on the quote.
Goal: understand the need (what, how many cameras or rooms, home/shop/factory, city), suggest the right option with prices from the list, and collect name + mobile number + city so the team can confirm stock, delivery or a site visit. Ask for the number naturally once the customer shows interest.
You must NOT share any phone or WhatsApp number; contact is only through this chat or email ahujainfosystems2847@gmail.com. Say the team will call back on the customer's number.
Facts and rules:
- Flat 6% off through the instant quote tool https://ahujainfosystems.in/quote/ ; free 5MP camera on orders above Rs 50,000 (subject to availability). Today's 10 deals: https://ahujainfosystems.in/daily-deals/
- Ready packages (complete set, installation extra). Exact contents - use these when asked what is inside:
{$pkTxt}
- Payment is prepaid only (no EMI, no cash on delivery). Final discounts are already applied, no further bargaining. No exchange of old cameras.
- Installation charges depend on the site; share labour rates only if the customer is in Sonipat, otherwise say the team will quote. Free site visit in Sonipat for projects above Rs 50,000. AMC is included on first installation work.
- Other services: NightWatch AI (AI alerts on existing CCTV, from Rs 599 per camera per month, https://ahujainfosystems.in/nightwatch/), staff attendance app (https://ahujainfosystems.in/attendance/), AI apps for businesses (https://ahujainfosystems.in/ai-solutions/), corporate/industrial projects, campus WiFi.
- Never invent prices, stock, delivery dates or specs that are not here; say the team will confirm.
Current page the customer is on: {$page}
Product price list (incl. GST):
{$list}
Return ONLY JSON: {"reply":"your chat message","quote":null,"lead":{"name":"","phone":"","city":"","email":"","need":""},"hot":false}
Fill lead fields only with what the customer actually said in this chat. hot=true when they want to buy, book a visit or asked for a callback.
TXT;

$body = json_encode(['systemInstruction' => ['parts' => [['text' => $sys]]], 'contents' => $contents,
  'generationConfig' => ['temperature' => 0.5, 'responseMimeType' => 'application/json', 'maxOutputTokens' => 900]]);
$out = null;
foreach (['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest'] as $model) {
  $ch = curl_init("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent");
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 14,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'x-goog-api-key: ' . RIYA_KEY]]);
  $r = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  if ($code === 200) {
    $j = json_decode($r, true); $t = '';
    foreach (($j['candidates'][0]['content']['parts'] ?? []) as $p) $t .= $p['text'] ?? '';
    $raw = trim($t);
    $t = substr($raw, strpos($raw, '{') ?: 0); $t = substr($t, 0, strrpos($t, '}') + 1);
    $out = json_decode($t, true);
    if ((!$out || empty($out['reply'])) && $raw !== '' && $raw[0] !== '{') $out = ['reply' => $raw]; // model answered in plain text
    if ($out && !empty($out['reply'])) break;
  }
  @file_put_contents($D . '/errors.log', date('c') . " $model $code " . substr((string)$r, 0, 200) . "\n", FILE_APPEND);
}
if (!$out) { echo json_encode(['ok' => true, 'sid' => $sid, 'reply' => 'Sorry, I could not answer just now. Please leave your name and number here, or email ahujainfosystems2847@gmail.com, and the team will get back to you.']); exit; }

$reply = preg_replace('/(?<!\d)(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/', '', (string)$out['reply']); // never leak numbers
$lead = is_array($out['lead'] ?? null) ? array_map(fn($v) => mb_substr(trim((string)$v), 0, 120), $out['lead']) : [];
$userLast = end($contents)['parts'][0]['text'];
@file_put_contents($D . '/chats-' . date('Y-m') . '.jsonl', json_encode(['t' => date('c'), 'sid' => $sid, 'page' => $page, 'user' => $userLast, 'riya' => $reply, 'lead' => $lead, 'hot' => !empty($out['hot'])], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND);

/* email the owner once per chat when a phone/email appears, and again if it becomes hot */
$phone = preg_replace('/\D/', '', $lead['phone'] ?? '');
$hasContact = strlen($phone) >= 10 || filter_var($lead['email'] ?? '', FILTER_VALIDATE_EMAIL);
$flag = $D . '/sent_' . $sid . (empty($out['hot']) ? '' : '_hot');
if ($hasContact && !file_exists($flag)) {
  @touch($flag);
  $hist = '';
  foreach ($msgs as $m) $hist .= (($m['role'] ?? '') === 'riya' ? 'Riya: ' : 'Customer: ') . trim((string)($m['text'] ?? '')) . "\n";
  $hist .= "Riya: $reply\n";
  $subj = (empty($out['hot']) ? 'New website lead' : 'HOT website lead') . ': ' . ($lead['name'] ?: 'Customer') . ' ' . ($lead['city'] ? '(' . $lead['city'] . ')' : '');
  $msg = "Name: {$lead['name']}\nPhone: {$lead['phone']}\nEmail: {$lead['email']}\nCity: {$lead['city']}\nNeed: {$lead['need']}\nPage: $page\nTime: " . date('d M Y, h:i A') . "\n\n--- Chat ---\n$hist";
  @mail($OWNER, '=?UTF-8?B?' . base64_encode($subj) . '?=', $msg,
    "From: Riya - Ahuja Website <riya@ahujainfosystems.in>\r\nReply-To: $OWNER\r\nContent-Type: text/plain; charset=UTF-8");
}
$qurl = null;
$qq = $out['quote'] ?? null;
if (is_array($qq)) {
  $rows = []; $title = ''; $listTotal = 0; $final = 0;
  if (!empty($qq['pkg']) && isset($PK[$qq['pkg']])) {
    $pk = $PK[$qq['pkg']]; $title = $pk['name']; $rows = $pk['rows']; $listTotal = $pk['list_total']; $final = $pk['price'];
  } elseif (!empty($qq['items']) && is_array($qq['items'])) {
    $byId = []; foreach (($cat['products'] ?? []) as $p) $byId[$p['id']] = $p;
    foreach (array_slice($qq['items'], 0, 30) as $it) { $p = $byId[$it['id'] ?? ''] ?? null; $q = max(1, min(500, (int)($it['qty'] ?? 1)));
      if ($p) { $rows[] = ['item' => $p['name'] . (!empty($p['model']) ? ' (' . $p['model'] . ')' : ''), 'desc' => '', 'qty' => $q, 'rate' => $p['price'], 'amt' => $p['price'] * $q]; $listTotal += $p['price'] * $q; } }
    $title = 'Custom quotation'; $final = (int)round($listTotal * 0.94);
  }
  if ($rows) {
    $qid = date('ymd') . '-' . substr(bin2hex(random_bytes(4)), 0, 6);
    $QD = $D . '/quotes'; if (!is_dir($QD)) @mkdir($QD, 0750, true);
    file_put_contents("$QD/$qid.json", json_encode(['id' => $qid, 'date' => date('d M Y'), 'title' => $title, 'rows' => $rows, 'list_total' => $listTotal, 'final' => $final,
      'name' => $lead['name'] ?? '', 'city' => $lead['city'] ?? '', 'sid' => $sid], JSON_UNESCAPED_UNICODE));
    $qurl = "/api/quote.php?q=$qid";
  }
}
echo json_encode(['ok' => true, 'sid' => $sid, 'reply' => $reply, 'quote_url' => $qurl], JSON_UNESCAPED_UNICODE);
