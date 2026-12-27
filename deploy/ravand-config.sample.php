<?php
/*
  Settings for the contact form (public_html/api/contact.php).

  Copy this file to your cPanel home folder, one level ABOVE public_html, as
  ravand-config.php (for example /home/youruser/ravand-config.php), then fill it in.
  Keeping it outside public_html means it can never be downloaded from the website.

  Database: create it with cPanel > MySQL Database Wizard (database, user, password,
  ALL PRIVILEGES). cPanel prefixes both names with your account name. The table is
  created automatically on the first enquiry.
  Email: create support@ravand.dev (to receive) and no-reply@ravand.dev (to send from)
  in cPanel > Email Accounts.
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
];
