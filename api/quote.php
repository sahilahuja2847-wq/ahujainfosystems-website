<?php
/* Quotation made by Riya: printable / downloadable (PDF via print, JPG via html2canvas). */
$id = preg_replace('/[^0-9a-f-]/', '', (string)($_GET['q'] ?? ''));
$f = __DIR__ . "/data/quotes/$id.json";
if (!$id || !is_file($f)) { http_response_code(404); echo 'Quotation not found. Please ask Riya again on ahujainfosystems.in'; exit; }
$Q = json_decode(file_get_contents($f), true);
$e = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$r = fn($n) => '₹' . number_format((float)$n);
$disc = max(0, $Q['list_total'] - $Q['final']);
header('X-Robots-Tag: noindex'); header('Content-Type: text/html; charset=utf-8');
?><!DOCTYPE html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Quotation <?= $e($Q['id']) ?> – Ahuja Infosystems</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#E2E8F0;font:14px/1.5 Arial,Helvetica,sans-serif;color:#0F172A}
.bar{position:sticky;top:0;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:10px;background:#0F172A}
.bar a,.bar button{min-height:44px;padding:0 16px;border:0;border-radius:10px;background:#0369A1;color:#fff;font:700 14px Arial;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.bar .g{background:transparent;border:1.5px solid #38BDF8;color:#BAE6FD}
#doc{max-width:820px;margin:16px auto;background:#fff;padding:28px 30px;border-radius:6px}
.hd{display:flex;justify-content:space-between;gap:16px;border-bottom:3px solid #0369A1;padding-bottom:12px}
.hd h1{font-size:20px;margin:0;letter-spacing:1px}.hd p{margin:2px 0;color:#475569;font-size:12.5px}
.qt{text-align:right}.qt b{font-size:18px;color:#0369A1}
.to{display:flex;justify-content:space-between;margin:14px 0;font-size:13px}
table{width:100%;border-collapse:collapse;font-size:13px}th{background:#0F172A;color:#fff;text-align:left;padding:8px}td{padding:8px;border-bottom:1px solid #E2E8F0;vertical-align:top}
td.n,th.n{text-align:right;white-space:nowrap}td small{color:#64748B}
.tot{margin-left:auto;width:min(100%,320px);margin-top:12px}.tot div{display:flex;justify-content:space-between;padding:5px 0}
.tot .off{color:#C2410C}.tot .fin{border-top:2px solid #0F172A;font-size:17px;font-weight:700;padding-top:8px}
.nt{margin-top:18px;font-size:12px;color:#334155;background:#F8FAFC;border-radius:8px;padding:12px 14px}.nt li{margin:3px 0}
.ft{margin-top:16px;text-align:center;font-size:11.5px;color:#64748B}
@media print{.bar{display:none}body{background:#fff}#doc{margin:0;max-width:none;padding:0}@page{size:A4;margin:12mm}}
@media(max-width:560px){#doc{padding:16px}.hd{flex-direction:column}.qt{text-align:left}th:nth-child(3),td:nth-child(3){display:none}}
</style></head><body>
<div class="bar"><button onclick="window.print()">Download PDF</button><button id="img" class="g" type="button">Save as image</button><a class="g" href="/#chat">Back to chat</a></div>
<div id="doc">
<div class="hd"><div><h1>AHUJA INFOSYSTEMS</h1><p>CCTV · Networking · IT — since 2019</p><p>Shop No. 44, Omaxe Galleria, Main GT Road, Sonipat, Haryana 131001</p><p>ahujainfosystems.in · ahujainfosystems2847@gmail.com</p></div>
<div class="qt"><b>QUOTATION</b><p>No. <?= $e($Q['id']) ?></p><p>Date: <?= $e($Q['date']) ?></p><p>Valid for 7 days</p></div></div>
<div class="to"><div><b>For:</b> <?= $e($Q['name'] ?: 'Customer') ?><?= $Q['city'] ? ', ' . $e($Q['city']) : '' ?></div><div><b><?= $e($Q['title']) ?></b></div></div>
<table><thead><tr><th>#</th><th>Item</th><th class="n">Rate</th><th class="n">Qty</th><th class="n">Amount</th></tr></thead><tbody>
<?php foreach ($Q['rows'] as $i => $row): ?><tr><td><?= $i + 1 ?></td><td><?= $e($row['item']) ?><?= $row['desc'] ? '<br><small>' . $e($row['desc']) . '</small>' : '' ?></td>
<td class="n"><?= $row['rate'] === null ? 'Included' : $r($row['rate']) ?></td><td class="n"><?= (int)$row['qty'] ?></td><td class="n"><?= $row['amt'] === null ? 'Included' : $r($row['amt']) ?></td></tr><?php endforeach; ?>
</tbody></table>
<div class="tot"><div><span>Total (incl. GST)</span><span><?= $r($Q['list_total']) ?></span></div>
<?php if ($disc > 0): ?><div class="off"><span>Offer discount (6% deal)</span><span>− <?= $r($disc) ?></span></div><?php endif; ?>
<div class="fin"><span>You pay</span><span><?= $r($Q['final']) ?></span></div></div>
<div class="nt"><b>Terms</b><ul>
<li>All prices include 18% GST. Genuine products with company warranty; GST invoice provided.</li>
<li>Installation and labour are charged as per site and confirmed before work.</li>
<li>Prepaid only: 50% advance to confirm (UPI: Q620905397@ybl), balance before dispatch. No EMI or cash on delivery.</li>
<li>Free 5MP camera on orders above ₹50,000 (instead of 6% off, subject to availability). Stock and final price confirmed by our team.</li>
</ul></div>
<p class="ft">Questions? Chat with Riya on ahujainfosystems.in or email ahujainfosystems2847@gmail.com</p>
</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
<script>document.getElementById('img').onclick=function(){if(!window.html2canvas){alert('Please try again in a moment.');return}
html2canvas(document.getElementById('doc'),{scale:2,backgroundColor:'#ffffff'}).then(function(c){var a=document.createElement('a');a.download='Ahuja-Quotation-<?= $e($Q['id']) ?>.jpg';a.href=c.toDataURL('image/jpeg',0.92);a.click()})};</script>
</body></html>
