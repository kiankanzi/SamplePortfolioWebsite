<?php
/*
  Checks the chat assistant on the real server, with the real key. Keep it in the cPanel home
  folder, one level ABOVE public_html, and run it over SSH or in cPanel > Terminal:

    php ravand-chat-check.php                      settings, key, model and one real answer
    php ravand-chat-check.php https://ravand.dev   the same, then the live site's own endpoint

  It uses the website's own code for the call, so a pass here means the server can really reach
  the provider. It asks one or two short questions, which cost a little, and never prints the key.
*/

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
ini_set('error_log', '');
ini_set('display_errors', 'stderr');

$failed = 0;
$line = static function (string $mark, string $what, string $more = ''): void {
    echo str_pad($mark, 6), $what, $more === '' ? '' : ': ' . $more, "\n";
};
$ok = static function (bool $good, string $what, string $more = '') use (&$failed, $line): bool {
    $failed += $good ? 0 : 1;
    $line($good ? 'ok' : 'FAIL', $what, $more);
    return $good;
};
$finish = static function () use (&$failed): void {
    echo "\n", $failed === 0 ? 'All checks passed.' : $failed . ' check(s) failed.', "\n";
    exit($failed === 0 ? 0 : 1);
};

$core = getenv('RAVAND_CORE') ?: __DIR__ . '/public_html/api/chat-core.php';
if (!$ok(is_file($core), 'website code found', $core)) {
    $finish();
}
require $core;

/* ---------- This server ---------- */
$ok(PHP_VERSION_ID >= 70400, 'PHP 7.4 or newer', PHP_VERSION . ' (here; the website may be set to another version in MultiPHP Manager)');
$ok(function_exists('curl_init'), 'curl extension');
try {
    $s = chat_settings();
    $ok(true, 'settings file', $s['file']);
    if (((int) fileperms($s['file']) & 077) !== 0) {
        $line('note', 'other accounts on this server may be able to read the settings', 'run  chmod 600 ' . $s['file']);
    }
    chat_require_ready($s);
    $ok(true, 'key, model and address are filled in', $s['chat_model'] . ' at ' . $s['chat_api_url']);
    $ok($s['chat_origins'] !== [], 'chat_origins', implode(', ', $s['chat_origins']) ?: 'empty, so the address of each request is trusted');
    $facts = chat_knowledge($s);
    $ok(true, 'facts file', strlen($facts) . ' bytes');
    $dir = chat_dir($s);
    $probe = $dir . '/check.tmp';
    $ok(@file_put_contents($probe, 'x') === 1 && unlink($probe), 'data folder can be written', $dir);
} catch (ChatFault $e) {
    $ok(false, $e->getMessage());
    $finish();
}

/* ---------- The provider ---------- */
$get = static function (string $url, array $options = []): array {
    $curl = curl_init($url);
    // The given options come last: returning the text and receiving it in pieces exclude each other.
    curl_setopt_array($curl, array_replace([CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 30, CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_USERAGENT => 'php-chat-client'], $options));
    $body = curl_exec($curl);
    return [(int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE), (string) $body, curl_error($curl)];
};
[$status, $body, $wrong] = $get(rtrim($s['chat_api_url'], '/') . '/models', [CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $s['chat_api_key']]]);
if ($wrong !== '') {
    $ok(false, 'this server can reach the provider', $wrong);
    $finish();
}
if ($ok($status === 200, 'the key is accepted', 'HTTP ' . $status . ($status === 200 ? '' : ' ' . chat_provider_fault($status, $body)[1]))) {
    $ids = array_column(json_decode($body, true)['data'] ?? [], 'id');
    if (!in_array($s['chat_model'], $ids, true)) {
        $line('note', 'chat_model is not among the ' . count($ids) . ' models of the provider', 'copy the exact ID from its panel');
    } else {
        $ok(true, 'chat_model is one of the provider\'s ' . count($ids) . ' models (whether this key may use it shows below)');
    }
}

$question = 'یک فروشگاه اینترنتی کوچک می‌خواهم. از کجا شروع کنیم و هزینه‌اش چقدر است؟';
$filter = new ChatFilter($facts, $question, CHAT_LINES['fa']['figure']);
$start = microtime(true);
$first = 0.0;
$pieces = 0;
try {
    $r = chat_ask($s, chat_messages(chat_rules($facts, 'fa', $question), [], $question), static function (string $text) use (&$first, &$pieces, $start, $filter): void {
        $first = $first ?: microtime(true) - $start;
        $pieces++;
        $filter->add($text);
    }, static function (): bool {
        return true;
    });
    $filter->add('', true);
    $ok(trim($filter->shown) !== '', 'a real answer arrived', sprintf('first words after %.1f s, complete after %.1f s, %d pieces, %d tokens, finish "%s", model "%s"', $first, microtime(true) - $start, $pieces, $r['tokens'], $r['finish'], $r['model']));
    $ok($pieces > 1, 'the provider streams');
    $line($filter->topic === '' ? 'note' : 'ok', 'topic tag', $filter->topic ?: 'left out by the model; the server guesses it from the question');
    if ($filter->blocked > 0) {
        $line('note', 'the model made up a price or a time, which was removed');
    }
    echo "\n      ", $question, "\n      ", str_replace("\n", "\n      ", trim($filter->shown)), "\n\n";
} catch (ChatFault $e) {
    $ok(false, 'a real answer arrived', $e->getMessage());
}

/* ---------- The website itself ---------- */
$site = rtrim((string) ($argv[1] ?? ''), '/');
if ($site !== '') {
    $post = static function (string $origin) use ($get, $site, &$first, &$start): array {
        $first = 0.0;
        $start = microtime(true);
        $all = '';
        $r = $get($site . '/api/chat.php', [
            CURLOPT_TIMEOUT => 100,
            CURLOPT_POSTFIELDS => json_encode(['conversation' => bin2hex(random_bytes(16)), 'request' => bin2hex(random_bytes(16)), 'message' => 'Which kinds of websites do you build, and how does a project go from start to launch?', 'lang' => 'en']),
            CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Origin: ' . $origin],
            CURLOPT_WRITEFUNCTION => static function ($curl, string $piece) use (&$first, &$start, &$all): int {
                $all .= $piece;
                if ($first === 0.0 && strpos($all, '{"text"') !== false) {
                    $first = microtime(true) - $start;
                }
                return strlen($piece);
            },
        ]);
        return [$r[0], $all, $r[2]];
    };
    [$status, $body, $wrong] = $post($site);
    $took = microtime(true) - $start;
    $good = $ok($status === 200 && strpos($body, '"done":true') !== false, 'the live endpoint answers', $wrong ?: 'HTTP ' . $status . ' ' . ($status === 200 ? '' : substr(trim(strip_tags($body)), 0, 200)));
    if ($good) {
        $line($took - $first > 0.3 ? 'ok' : 'note', $took - $first > 0.3 ? 'answers appear while they are written' : 'this server sends each answer in one go; the chat works, but the first words come later', sprintf('first words after %.1f s, complete after %.1f s', $first, $took));
    }
    $ok(strpos($body, $s['chat_api_key']) === false, 'the key is not in the answer');
    $ok($post('https://example.com')[0] === 403, 'other websites are refused');
    $ok(in_array($get($site . '/api/chat-core.php')[0], [403, 404], true), 'chat-core.php cannot be opened');
    $ok(!in_array($get($site . '/ravand-config.php')[0], [200], true), 'ravand-config.php is not inside public_html');
}
$finish();
