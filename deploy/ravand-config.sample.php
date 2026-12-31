<?php
/*
  Settings for the contact form and the chat assistant (public_html/api/).

  Copy this file to your cPanel home folder, one level ABOVE public_html, as
  ravand-config.php (for example /home/youruser/ravand-config.php), then fill it in.
  Keeping it outside public_html means it can never be downloaded from the website.

  Database: create it with cPanel > MySQL Database Wizard (database, user, password,
  ALL PRIVILEGES). cPanel prefixes both names with your account name. The table is
  created automatically on the first enquiry.
  Email: create support@ravand.dev (to receive) and no-reply@ravand.dev (to send from)
  in cPanel > Email Accounts.
  Chat: see deploy/CHATBOT.md. Type the API key into the copy on the server only. Never put it
  in this sample, in the repository or in a message.
*/

return [
    'db_host' => 'localhost',
    'db_name' => 'youruser_ravand',
    'db_user' => 'youruser_ravand',
    'db_pass' => 'the database user password',

    'contact_to' => 'support@ravand.dev',   // where enquiries are sent
    'mail_from' => 'no-reply@ravand.dev',   // a mailbox on this domain

    // The login of the mailbox above, so the mail server accepts what the form sends.
    'smtp_host' => 'localhost',             // the mail server runs on the same machine
    'smtp_name' => 'mail.ravand.dev',       // the name on its certificate
    'smtp_port' => 465,
    'smtp_user' => 'no-reply@ravand.dev',
    'smtp_pass' => 'the password of the no-reply mailbox',

    'max_per_hour' => 5,                    // enquiries one visitor can send per hour
    'salt' => 'replace with a long random string', // makes stored visitor IPs unreadable

    /* ---------- Chat assistant ---------- */

    // ParsPack AI Studio, or any API that follows OpenAI's chat completions format.
    'chat_api_url' => 'https://ai.parspack.com/v1',
    'chat_api_key' => '',                    // the key made in the AI Studio panel
    'chat_model' => 'deepseek/deepseek-v4-flash', // the exact ID shown on the panel's Models page

    // The only sites whose pages may use the assistant, without a slash at the end.
    'chat_origins' => ['https://ravand.dev'],

    // How much one visitor may ask. Many phones share one address, so don't set these too low.
    'chat_per_minute' => 10,
    'chat_per_hour' => 60,
    'chat_per_day' => 200,
    // The ceiling for everyone together, which is also the ceiling on cost.
    'chat_total_per_day' => 500,             // questions
    'chat_tokens_per_day' => 2000000,        // tokens, in and out

    // These are fine as they are. Remove the slashes to change one.
    // 'chat_max_tokens' => 900,             // the longest answer
    // 'chat_timeout' => 60,                 // seconds to wait for one answer
    // 'chat_parallel' => 5,                 // answers being written at the same time
    // 'chat_keep_hours' => 6,               // when conversations are deleted
    // 'chat_temperature' => 0.3,            // lower keeps closer to the facts
    // 'chat_extra' => ['thinking' => ['type' => 'disabled'], 'stream_options' => ['include_usage' => true]],
    // 'chat_knowledge' => __DIR__ . '/ravand-chat-knowledge.md',
    // 'chat_dir' => __DIR__ . '/ravand-chat',
    // 'chat_ip_header' => '',               // only behind a CDN: the header it puts the visitor's address in
];
