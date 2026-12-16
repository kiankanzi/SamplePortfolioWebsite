<?php
/*
  Ravand · روند: the "Work with us" form endpoint (PHP 8, cPanel).

  Validates the enquiry, saves it to MySQL (table `enquiries`, created on first use),
  and emails it to the team. Settings live outside the web root, in
  ~/ravand-config.php (one level above public_html); see deploy/ravand-config.sample.php.

  Answers JSON: 200 {ok:true}; 422 with the fields to fix; 429 when one visitor sends
  too many; 503 when not configured; 502 when the enquiry could be neither saved nor sent.
  Needs PHP 7.4 or newer with PDO MySQL and mbstring (standard on cPanel).
*/

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, ['ok' => false, 'error' => 'method_not_allowed']);
}

/* ---------- Settings ---------- */
$configFile = getenv('RAVAND_CONFIG') ?: dirname(__DIR__, 2) . '/ravand-config.php';
$config = is_file($configFile) ? require $configFile : null;
if (!is_array($config)) {
    error_log('[contact] settings file not found: ' . $configFile);
    reply(503, ['ok' => false, 'error' => 'not_configured']);
}

/* ---------- Input ---------- */
$body = json_decode((string) file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($body)) {
    reply(400, ['ok' => false, 'error' => 'invalid_json']);
}

$text = static fn ($v, int $max): string => is_string($v) ? mb_substr(trim($v), 0, $max) : '';
// Header-bound fields stay on one line, so they can never add mail headers.
$line = static fn (string $v): string => trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v));

$name = $line($text($body['name'] ?? '', 120));
$contact = $line($text($body['contact'] ?? '', 200));
$type = $line($text($body['type'] ?? '', 60));
$message = $text($body['message'] ?? '', 4000);
$lang = ($body['lang'] ?? '') === 'en' ? 'en' : 'fa';

// Bots fill the hidden field: answer as if sent and drop it.
if ($text($body['website'] ?? '', 200) !== '') {
    reply(200, ['ok' => true]);
}

$emailRe = '/^[^\s@<>"\',;]+@[^\s@<>"\',;]+\.[^\s@<>"\',;]+$/u';
$phoneRe = '/^[+\d۰-۹\s()\-]{8,}$/u';
$isEmail = preg_match($emailRe, $contact) === 1;

$errors = [];
if ($name === '') $errors[] = 'name';
if (!$isEmail && preg_match($phoneRe, $contact) !== 1) $errors[] = 'contact';
if (mb_strlen($message) < 10) $errors[] = 'message';
if ($errors) {
    reply(422, ['ok' => false, 'errors' => $errors]);
}

/* ---------- Save (and limit repeat sends) ---------- */
$ipHash = hash('sha256', ($config['salt'] ?? '') . ($_SERVER['REMOTE_ADDR'] ?? ''));
$id = null;
$pdo = null;
try {
    $pdo = new PDO(
        sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $config['db_host'] ?? 'localhost', $config['db_name'] ?? ''),
        (string) ($config['db_user'] ?? ''),
        (string) ($config['db_pass'] ?? ''),
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false],
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS enquiries (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            lang CHAR(2) NOT NULL,
            name VARCHAR(120) NOT NULL,
            contact VARCHAR(200) NOT NULL,
            project_type VARCHAR(60) NOT NULL DEFAULT \'\',
            message TEXT NOT NULL,
            ip_hash CHAR(64) NOT NULL,
            emailed TINYINT(1) NOT NULL DEFAULT 0,
            INDEX by_sender (ip_hash, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $recent = $pdo->prepare('SELECT COUNT(*) FROM enquiries WHERE ip_hash = ? AND created_at > NOW() - INTERVAL 1 HOUR');
    $recent->execute([$ipHash]);
    if ((int) $recent->fetchColumn() >= (int) ($config['max_per_hour'] ?? 5)) {
        reply(429, ['ok' => false, 'error' => 'too_many']);
    }
    $insert = $pdo->prepare('INSERT INTO enquiries (lang, name, contact, project_type, message, ip_hash) VALUES (?, ?, ?, ?, ?, ?)');
    $insert->execute([$lang, $name, $contact, $type, $message, $ipHash]);
    $id = (int) $pdo->lastInsertId();
} catch (Throwable $e) {
    error_log('[contact] database: ' . $e->getMessage());
    $pdo = null;
}

/* ---------- Email ---------- */
$to = (string) ($config['contact_to'] ?? 'support@ravand.dev');
$from = (string) ($config['mail_from'] ?? 'no-reply@ravand.dev');
$b64 = static fn (string $v): string => '=?UTF-8?B?' . base64_encode($v) . '?=';

$lines = [
    'Name: ' . $name,
    ($isEmail ? 'Email: ' : 'Phone: ') . $contact,
    'Project type: ' . ($type !== '' ? $type : '-'),
    'Language: ' . ($lang === 'en' ? 'English' : 'Persian'),
    '',
    $message,
    '',
    $id ? "Saved as enquiry #$id." : 'Not saved to the database (see the server error log).',
];
$headers = [
    'From: ' . $b64('Ravand website') . " <$from>",
    'Reply-To: ' . ($isEmail ? $b64($name) . " <$contact>" : $from),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
];
$sent = mail(
    $to,
    $b64('New enquiry: ' . $name . ($type !== '' ? " ($type)" : '')),
    chunk_split(base64_encode(implode("\r\n", $lines))),
    implode("\r\n", $headers),
    '-f' . $from,
);
if (!$sent) {
    error_log('[contact] mail() failed for enquiry ' . ($id ?? '(unsaved)'));
}
if ($sent && $pdo && $id) {
    $pdo->prepare('UPDATE enquiries SET emailed = 1 WHERE id = ?')->execute([$id]);
}

// Saved or sent is enough: either way the enquiry reaches the team.
if ($sent || $id) {
    reply(200, ['ok' => true]);
}
reply(502, ['ok' => false, 'error' => 'send_failed']);
