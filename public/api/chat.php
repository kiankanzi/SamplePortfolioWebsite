<?php
/*
  Ravand · روند: the chat assistant's endpoint. The site's chat posts a question here and
  gets the answer back as it is written.

  Takes  POST {conversation, request, message, lang}: two random 128-bit ids made by the
         page, the visitor's text (up to 600 characters) and "fa" or "en". Anything else in
         the request is ignored: the rules, the model, the limits and the earlier turns all
         come from this server.
  Gives  a stream of "data: {json}" lines: {text}, then {done, topic, more} or {error}.
         Refusals before that are plain JSON {error, retry} with a fitting status.
         error is "limit" (too many messages), "busy" (try again shortly) or "down".

  The API key never leaves the server, and reasons for failures go to the PHP error log only,
  as "[chat] ...". See chat-core.php for the parts and deploy/CHATBOT.md for the setup.
*/

declare(strict_types=1);

ini_set('display_errors', '0');
require __DIR__ . '/chat-core.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header_remove('X-Powered-By');

function chat_refuse(int $status, string $error, int $retry = 0): void
{
    http_response_code($status);
    if ($retry > 0) {
        header('Retry-After: ' . $retry);
    }
    echo json_encode(['error' => $error] + ($retry > 0 ? ['retry' => $retry] : []));
    exit;
}

/** Writes to the log, making sure the key is never part of it. */
function chat_log(string $line, array $s): void
{
    $key = (string) ($s['chat_api_key'] ?? '');
    error_log('[chat] ' . ($key === '' ? $line : str_replace($key, '(key)', $line)));
}

$s = [];
try {
    $s = chat_settings();

    /* ---------- Who may ask ---------- */
    // Browsers always say which site a request comes from. Only the listed ones may use this.
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    $sites = $s['chat_origins'] ?: ['https://' . ($_SERVER['HTTP_HOST'] ?? '')];
    header('Vary: Origin');
    if (!in_array($origin, $sites, true)) {
        chat_refuse(403, 'forbidden');
    }
    header('Access-Control-Allow-Origin: ' . $origin);
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if ($method === 'OPTIONS') {
        header('Access-Control-Allow-Methods: POST');
        header('Access-Control-Allow-Headers: Content-Type');
        header('Access-Control-Max-Age: 600');
        http_response_code(204);
        exit;
    }
    if ($method !== 'POST') {
        header('Allow: POST');
        chat_refuse(405, 'method');
    }

    /* ---------- What they ask ---------- */
    if (preg_match('~^application/json\s*(;|$)~i', (string) ($_SERVER['CONTENT_TYPE'] ?? '')) !== 1) {
        chat_refuse(415, 'type');
    }
    $raw = (string) file_get_contents('php://input', false, null, 0, 8193);
    if (strlen($raw) > 8192) {
        chat_refuse(413, 'size');
    }
    $in = json_decode($raw, true, 4);
    $id = '/^[a-f0-9]{32}$/D';
    $message = is_array($in) && is_string($in['message'] ?? null) ? $in['message'] : '';
    // Fails on text that is not valid UTF-8, which leaves nothing to answer.
    $message = trim((string) preg_replace('/[^\P{C}\n\x{200C}\x{200D}]+/u', ' ', str_replace(["\r\n", "\r"], "\n", $message)));
    if (
        preg_match('/^.{1,600}$/Dsu', $message) !== 1
        || preg_match($id, is_string($in['conversation'] ?? null) ? $in['conversation'] : '') !== 1
        || preg_match($id, is_string($in['request'] ?? null) ? $in['request'] : '') !== 1
    ) {
        chat_refuse(422, 'invalid');
    }
    $lang = ($in['lang'] ?? '') === 'en' ? 'en' : 'fa';

    /* ---------- Limits ---------- */
    chat_require_ready($s);
    $rules = chat_rules($known = chat_knowledge($s), $lang, $message);
    $dir = chat_dir($s);
    $total = $dir . '/limits/total.json';
    if (random_int(1, 40) === 1) {
        chat_tidy($dir, $s);
    }
    $wait = chat_count($dir . '/limits/' . chat_visitor($s) . '.json', [
        60 => (int) $s['chat_per_minute'],
        3600 => (int) $s['chat_per_hour'],
        86400 => (int) $s['chat_per_day'],
    ]);
    if ($wait > 0) {
        chat_refuse(429, 'limit', $wait);
    }

    /* ---------- The conversation ---------- */
    // Held until the answer is finished: one conversation gets one answer at a time.
    $open = chat_open($dir . '/talks/' . hash('sha256', $in['conversation']) . '.json', 5.0);
    if ($open === null) {
        chat_refuse(409, 'busy', 3);
    }
    [$file, $talk] = $open;
    $old = ($talk['at'] ?? 0) < time() - 3600 * max(1, (int) $s['chat_keep_hours']);
    $turns = $old || !is_array($talk['turns'] ?? null) ? [] : $talk['turns'];
    $last = $turns ? $turns[count($turns) - 1] : null;
    $again = $last !== null && $last['id'] === $in['request'];

    $slot = null;
    if (!$again || !$last['done']) {
        if ($again) {
            array_pop($turns);
        }
        if (chat_spent($total) >= (int) $s['chat_tokens_per_day'] || chat_count($total, [86400 => (int) $s['chat_total_per_day']]) > 0) {
            throw new ChatFault('down', 'the daily limit for all visitors is reached (chat_total_per_day, chat_tokens_per_day)');
        }
        $slot = chat_slot($dir, (int) $s['chat_parallel']);
        if ($slot === null) {
            chat_refuse(503, 'busy', 5);
        }
    }
} catch (ChatFault $e) {
    chat_log($e->getMessage(), $s);
    chat_refuse(503, $e->kind, $e->retry);
} catch (Throwable $e) {
    chat_log('unexpected: ' . $e->getMessage() . ' at line ' . $e->getLine(), $s);
    chat_refuse(500, 'down');
}

/* ---------- Answer ---------- */
// Nothing on the way may hold the text back until the end.
ini_set('zlib.output_compression', '0');
if (function_exists('apache_setenv')) {
    apache_setenv('no-gzip', '1');
}
while (ob_get_level() > 0) {
    ob_end_clean();
}
header('Content-Type: text/event-stream; charset=utf-8');
header('X-Accel-Buffering: no');
ignore_user_abort(true);
if (function_exists('set_time_limit')) {
    set_time_limit(2 * max(10, (int) $s['chat_timeout']) + 30);
}

$sentAt = 0.0;
$send = static function (string $data) use (&$sentAt): void {
    // Apache holds a PHP answer back until it has 4 KB of it, so writes are filled up to that
    // with an empty comment line, at most twice a second.
    $now = microtime(true);
    if ($now - $sentAt > 0.45) {
        $data .= ':' . str_repeat(' ', 4096) . "\n\n";
        $sentAt = $now;
    }
    echo $data;
    flush();
};
$say = static function (array $data) use ($send): void {
    $send('data: ' . json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) . "\n\n");
};
// The same request again, because the page lost the connection: the answer is already here.
if ($again && $last['done']) {
    $say(['text' => $last['a']]);
    $say(['done' => true, 'topic' => $last['topic'], 'more' => $last['more']]);
    exit;
}

// Sending something now and then is how PHP finds out that the visitor has gone.
$alive = static function () use ($send, &$sentAt): bool {
    if (microtime(true) - $sentAt > 1.5) {
        $send('');
    }
    return connection_aborted() === 0;
};

$asked = implode("\n", array_merge(array_column($turns, 'q'), [$message]));
$filter = new ChatFilter($known, $asked, CHAT_LINES[$lang]['figure']);
$keep = static function (string $topic, bool $more, bool $done) use (&$turns, $filter, $file, $in, $message, $s): void {
    $turns[] = ['id' => $in['request'], 'q' => $message, 'a' => trim($filter->shown), 'topic' => $topic, 'more' => $more, 'done' => $done];
    try {
        chat_write($file, ['at' => time(), 'turns' => array_slice($turns, -20)]);
    } catch (ChatFault $e) {
        chat_log($e->getMessage(), $s);
    }
};

$messages = chat_messages($rules, $turns, $message);
$tokens = 0;
try {
    $r = chat_ask($s, $messages, static function (string $text) use ($filter, $say): void {
        $out = $filter->add($text);
        if ($out !== '') {
            $say(['text' => $out]);
        }
    }, $alive);
    $tokens = $r['tokens'];
    if (!$r['gone']) {
        $out = $filter->add('', true);
        if ($out !== '') {
            $say(['text' => $out]);
        }
        if (trim($filter->shown) === '') {
            throw new ChatFault('busy', 'provider: nothing left of the answer after filtering');
        }
    }
    $topic = $filter->topic ?: chat_topic($message);
    $more = $r['finish'] === 'length';
    if ($filter->blocked > 0) {
        chat_log('left out ' . $filter->blocked . ' sentence(s) with a figure that is not in the knowledge file', $s);
    }
    if (trim($filter->shown) !== '') {
        // An answer cut short by the visitor still belongs to the conversation.
        $keep($topic, $more, !$r['gone']);
    }
    if (!$r['gone']) {
        $say(['done' => true, 'topic' => $topic, 'more' => $more]);
    }
} catch (ChatFault $e) {
    chat_log($e->getMessage(), $s);
    if ($e->kind === 'declined') {
        $filter->shown = CHAT_LINES[$lang]['declined'];
        $say(['text' => $filter->shown]);
        $keep('other', false, true);
        $say(['done' => true, 'topic' => 'other', 'more' => false]);
    } else {
        $say(['error' => $e->kind]);
    }
} catch (Throwable $e) {
    chat_log('unexpected: ' . $e->getMessage() . ' in ' . basename($e->getFile()) . ':' . $e->getLine(), $s);
    $say(['error' => 'down']);
}

/* ---------- Count what it cost ---------- */
if ($tokens === 0 && $filter->shown !== '') {
    // Without the provider's own count: a letter of Persian is about half a token.
    $length = strlen((string) json_encode($messages, JSON_UNESCAPED_UNICODE)) + strlen($filter->shown);
    $tokens = (int) ceil($length / 3);
}
if ($tokens > 0) {
    try {
        chat_spend($total, $tokens);
    } catch (ChatFault $e) {
        chat_log($e->getMessage(), $s);
    }
}
