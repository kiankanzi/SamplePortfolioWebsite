# Chat assistant: setup on ParsPack cPanel

The assistant is part of the static site plus two PHP files. It needs no Node.js, no Vercel and no database on the server.

```
/home/youruser/
├── ravand-config.php            settings and the API key        (you make it, never in Git)
├── ravand-chat-knowledge.md     what the assistant may say      (copy from deploy/)
├── ravand-chat-check.php        a test to run over SSH          (copy from deploy/)
├── ravand-chat/                 conversations and counters      (made by itself)
└── public_html/                 the contents of out/
    ├── .htaccess
    └── api/  chat.php  chat-core.php  contact.php
```

The browser talks to `/api/chat.php` only. That file adds the rules, the facts and the earlier turns, and calls the provider with the key.

## 1. What the server needs

- PHP 7.4 or newer; 8.1 or newer is better. Set it for the domain in cPanel > MultiPHP Manager.
- Extensions, in cPanel > Select PHP Version > Extensions (or ask support): **curl** for the assistant, **pdo_mysql** for the contact form.
- Outgoing HTTPS (port 443) to `ai.parspack.com`.

## 2. Get the API key

1. Sign in at `my.parspack.com` and open **AI Studio** in the side menu.
2. Make sure the account has credit. ParsPack holds 1 dollar when the service is switched on and gives it back if it isn't used within 24 hours.
3. Open **مدل‌ها** (Models), find the model and copy its exact ID from its details. The sample settings use `deepseek/deepseek-v4-flash`, the ID in ParsPack's own guides. Prices are shown on the same page. The list shows every model, also those a restricted key may not use.
4. Open **کلیدهای API** > **ایجاد کلید API**. Give it a name and set:
   - a **budget limit**, so a mistake can never cost more than that;
   - **only this model**;
   - **only your server's IP** (cPanel shows it as Shared IP Address; outgoing calls can use another one, so if step 5 says `disallowed_ip`, correct it).
5. Press **ایجاد کلید** and copy the key. It is shown once.

Put the key in `ravand-config.php` on the server and nowhere else: not in Git, a message, an email or a screenshot. If it ever leaks, delete it in the panel and make a new one.

## 3. Upload

1. On your computer: `npm ci && npm run build`. Upload the **contents** of `out/`, with the hidden `.htaccess`, to `public_html/`.
2. Copy `deploy/ravand-chat-knowledge.md` and `deploy/ravand-chat-check.php` to the home folder, one level **above** `public_html`.

## 4. Settings

Open `ravand-config.php` in the home folder (the contact form already uses it) and add the "Chat assistant" lines from `deploy/ravand-config.sample.php`, before the closing `];`. Fill in:

| Setting | Value |
| --- | --- |
| `chat_api_key` | the key from step 2 |
| `chat_model` | the exact model ID from the panel |
| `chat_origins` | `['https://ravand.dev']` |

Keep `salt` as it is. If it still has the sample text, replace it with a long random string.

Permissions:

| File | Permission |
| --- | --- |
| `ravand-config.php` | 600 |
| `ravand-chat-knowledge.md`, `ravand-chat-check.php` | 600 |
| `ravand-chat/` | made by PHP as 700 |
| files in `public_html` | 644 |
| folders in `public_html` | 755 |

```bash
chmod 600 ~/ravand-config.php ~/ravand-chat-knowledge.md ~/ravand-chat-check.php
```

## 5. Test on the server

In cPanel > Terminal, or over SSH:

```bash
php ~/ravand-chat-check.php https://ravand.dev
```

It checks PHP, the settings and the folder, then the key, the model and one real answer from ParsPack, then the live site's endpoint. It ends with "All checks passed." or names what is wrong. It asks two short questions, which cost a little, and never prints the key.

The assistant is ready for visitors when this passes **and** a question typed on the site itself is answered, on a computer and on a phone.

## 6. When something is wrong

Visitors only see a short message. The reason is in the PHP error log, usually `public_html/api/error_log` or cPanel > Errors, on lines that start with `[chat]`.

| In the log | What to do |
| --- | --- |
| `settings file not found` | `ravand-config.php` must be directly above `public_html` |
| `chat_api_key is not filled in` | the key is empty or still a placeholder |
| `HTTP 401` | wrong or deleted key |
| `HTTP 402 insufficient_balance` | add credit in the ParsPack panel. |
| `HTTP 403 disallowed_ip` | allow this server's IP on the key |
| `HTTP 400 model_not_allowed`, `HTTP 404 model_not_found` | correct `chat_model`, or allow it on the key |
| `HTTP 429 rate_limit_exceeded` | a request, token or budget limit of the key is reached |
| `asking again without chat_extra` | the model doesn't know an optional setting; put `'chat_extra' => []` in the settings to save the extra call |
| `spent all of chat_max_tokens on thinking` | choose a model that can answer without thinking, or raise `chat_max_tokens` |
| `connection failed` | outgoing HTTPS to the provider is blocked; ask the host |
| `the daily limit for all visitors is reached` | raise `chat_total_per_day` or `chat_tokens_per_day` if the visits are genuine |
| visitors get "a lot of messages" too early | many people share one address. Raise `chat_per_minute` and `chat_per_hour`. Behind a CDN every visitor can seem to come from the CDN: set `chat_ip_header` to the header it puts the real address in |
| nothing at all, and the chat says "not available" | a firewall rule (ModSecurity) may be blocking `/api/chat.php`; ask the host |

## Changing what it knows

Edit `ravand-chat-knowledge.md` on the server and save. The next question uses it. Write only what every visitor may hear. The assistant is told to say it doesn't know the rest, and the server removes any price or length of time that is not in that file.

To let it speak for another company, replace the file. The rules name no company.

## How it protects itself

- The key, the rules, the model and the limits are read on the server. Anything like them in a request is ignored.
- Requests must come from a page of `chat_origins`, be JSON, and stay under 8 KB and 600 letters.
- The server keeps the conversation, so a visitor cannot put words into the assistant's mouth. It is deleted after `chat_keep_hours`.
- Limits per visitor (minute, hour, day), for everyone together (questions and tokens a day), and on answers written at the same time. Visitors' addresses are stored only as salted hashes.
- Sending the same question again after a lost connection returns the stored answer and is not paid for twice. Leaving or pressing stop ends the call.
- Questions go to ParsPack and the maker of the model. Mention this in your privacy text if you have one.

The Origin check stops other websites, not a person with a script; the limits and the key's own budget are what cap the cost.

## Another provider

Any API in OpenAI's chat completions format works: change `chat_api_url`, `chat_api_key` and `chat_model`. Use one whose terms cover the country your server and business are in.

ParsPack's documentation: [keys and address](https://docs.parspack.com/ai-studio/api-keys/), [models](https://docs.parspack.com/ai-studio/ai-models/), [errors](https://docs.parspack.com/ai-studio/common-error-codes/api-errors/).
