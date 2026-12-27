<?php
/*
  Ravand · روند: the "Work with us" form endpoint (PHP 8, cPanel).

  Validates the enquiry, saves it to MySQL (table `enquiries`, created on first use),
  and emails it to the team. Settings live outside the web root, in
  ~/ravand-config.php (one level above public_html); see deploy/ravand-config.sample.php.

  The email goes out through the sending mailbox's own SMTP login (smtp_* settings). Without
  them, or if that fails, it falls back to PHP's mail(), which many shared hosts block or
  drop without a word. Every failure is written to the PHP error log as "[contact] ...".

  Answers JSON: 200 {ok:true}; 422 with the fields to fix; 429 when one visitor sends
  too many; 503 when not configured; 502 when the enquiry could be neither saved nor sent.
  Needs PHP 7.4 or newer. Saving to the database also needs the pdo_mysql extension;
  without it the enquiry is still emailed.
*/

declare(strict_types=1);

// Notices belong in the error log; printed here they would break the JSON answer.
ini_set('display_errors', '0');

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

// Counts characters, not bytes, with PCRE: some hosts ship PHP without mbstring.
$text = static fn ($v, int $max): string => is_string($v) && preg_match('/^.{0,' . $max . '}/su', trim($v), $m) ? $m[0] : '';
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
if (preg_match_all('/./su', $message) < 10) $errors[] = 'message';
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

/*
  Hands a finished message to the mail server, signed in as smtp_user, over TLS.
  Returns '' when the server accepted it, otherwise the step that failed and the answer.
*/
function smtp_send(array $config, string $from, string $to, string $message): string
{
    $host = (string) ($config['smtp_host'] ?? 'localhost');
    // The certificate is issued for the public name, also when we connect to localhost.
    $tls = ['peer_name' => (string) ($config['smtp_name'] ?? $host), 'verify_peer' => true, 'verify_peer_name' => true];
    // PHP explains a refused certificate in warnings only, so collect them for the log.
    $warnings = [];
    set_error_handler(static function (int $level, string $text) use (&$warnings): bool {
        $warnings[] = trim((string) preg_replace('/^\w+\(\): |\s+/', ' ', $text));
        return true;
    });
    $socket = stream_socket_client(
        'ssl://' . $host . ':' . (int) ($config['smtp_port'] ?? 465),
        $code,
        $reason,
        8,
        STREAM_CLIENT_CONNECT,
        stream_context_create(['ssl' => $tls]),
    );
    restore_error_handler();
    if (!$socket) {
        return 'connect: ' . ($warnings[0] ?? ($reason ?: 'no answer'));
    }
    stream_set_timeout($socket, 8);

    $steps = [
        ['greeting', null, 220],
        ['EHLO', 'EHLO ' . substr((string) strrchr($from, '@'), 1), 250],
        ['AUTH', 'AUTH LOGIN', 334],
        ['user name', base64_encode((string) ($config['smtp_user'] ?? $from)), 334],
        ['password', base64_encode((string) $config['smtp_pass']), 235],
        ['sender', "MAIL FROM:<$from>", 250],
        ['recipient', "RCPT TO:<$to>", 250],
        ['DATA', 'DATA', 354],
        ['message', preg_replace('/^\./m', '..', $message) . "\r\n.", 250],
    ];
    $problem = '';
    foreach ($steps as [$step, $command, $expected]) {
        if ($command !== null) {
            fwrite($socket, $command . "\r\n");
        }
        // Long answers come as several lines, "250-..."; the last one is "250 ...".
        do {
            $answer = (string) fgets($socket, 1024);
        } while (substr($answer, 3, 1) === '-');
        if ((int) $answer !== $expected) {
            $problem = $step . ': ' . (trim($answer) ?: 'no answer');
            break;
        }
    }
    @fwrite($socket, "QUIT\r\n");
    fclose($socket);
    return $problem;
}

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
$subject = $b64('New enquiry: ' . $name . ($type !== '' ? " ($type)" : ''));
$content = chunk_split(base64_encode(implode("\r\n", $lines)));
$ref = $id ? "enquiry #$id" : 'an unsaved enquiry';
$sent = false;

if (($config['smtp_pass'] ?? '') !== '') {
    $all = array_merge(
        ['Date: ' . date('r'), "To: <$to>", 'Subject: ' . $subject, 'Message-ID: <' . bin2hex(random_bytes(12)) . strrchr($from, '@') . '>'],
        $headers,
    );
    $problem = smtp_send($config, $from, $to, implode("\r\n", $all) . "\r\n\r\n" . $content);
    $sent = $problem === '';
    if (!$sent) {
        error_log("[contact] SMTP failed for $ref at $problem");
    }
}
// PHP 8 removes mail() altogether where the host disables it, so ask first.
if (!$sent) {
    $sent = function_exists('mail') && mail($to, $subject, $content, implode("\r\n", $headers), '-f' . $from);
    if (!$sent) {
        error_log("[contact] mail() is blocked or failed for $ref");
    }
}
if ($sent && $pdo && $id) {
    $pdo->prepare('UPDATE enquiries SET emailed = 1 WHERE id = ?')->execute([$id]);
}

// Saved or sent is enough: either way the enquiry reaches the team.
if ($sent || $id) {
    reply(200, ['ok' => true]);
}
reply(502, ['ok' => false, 'error' => 'send_failed']);
