<?php
declare(strict_types=1);

// Configure CONTACT_FROM_EMAIL on the cPanel server; see docs/cpanel-handover.md.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, bool $ok): void {
    http_response_code($status);
    echo json_encode(['ok' => $ok]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false);
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) respond(413, false);

// Browser submissions are restricted to the production site. Server-side rate
// limiting and mail delivery configuration must be supplied by the host.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (!in_array($origin, ['https://wordcounterhere.com', 'https://www.wordcounterhere.com'], true)) respond(403, false);

$name = trim(is_string($_POST['name'] ?? null) ? $_POST['name'] : '');
$email = trim(is_string($_POST['email'] ?? null) ? $_POST['email'] : '');
$message = trim(is_string($_POST['message'] ?? null) ? $_POST['message'] : '');
$website = trim(is_string($_POST['website'] ?? null) ? $_POST['website'] : '');
if ($website !== '') respond(400, false);
if ($name === '' || strlen($name) > 400 || preg_match('/[\r\n\x00-\x1F]/', $name)) respond(400, false);
if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $email)) respond(400, false);
if (strlen($message) < 10 || strlen($message) > 20000 || str_contains($message, "\0")) respond(400, false);

$from = getenv('CONTACT_FROM_EMAIL');
if (!is_string($from) || !filter_var($from, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $from)) respond(503, false);
$headers = "From: {$from}\r\nReply-To: {$email}\r\nContent-Type: text/plain; charset=UTF-8";
$body = "Name: {$name}\nEmail: {$email}\n\nMessage:\n{$message}\n";
$sent = mail('omegapitechnologies@gmail.com', 'WordCounterHere contact message', $body, $headers);
respond($sent ? 200 : 503, $sent);
