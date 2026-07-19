<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method === 'GET' && $action === 'session') {
        $user = current_user();
        json_response(['authenticated' => (bool) $user, 'user' => $user ? public_user($user) : null]);
    }

    if ($method !== 'POST') {
        json_response(['error' => 'Methode niet toegestaan.'], 405);
    }

    $input = get_json_input();

    if ($action === 'request-code') {
        $username = trim((string) ($input['username'] ?? ''));
        $normalizedUsername = normalize_username($username);
        $email = trim((string) ($input['email'] ?? ''));
        $normalizedEmail = normalize_email($email);

        if (strlen($normalizedUsername) < 3) {
            json_response(['error' => 'Gebruik minstens 3 tekens voor je username.'], 422);
        }
        if (!filter_var($normalizedEmail, FILTER_VALIDATE_EMAIL)) {
            json_response(['error' => 'Gebruik een geldig e-mailadres.'], 422);
        }

        $users = read_json_file(USERS_FILE, ['users' => []])['users'] ?? [];
        foreach ($users as $user) {
            if (($user['normalized_username'] ?? '') === $normalizedUsername) {
                json_response(['error' => 'Deze username bestaat al.'], 409);
            }
            if (($user['normalized_email'] ?? '') === $normalizedEmail) {
                json_response(['error' => 'Dit e-mailadres is al gebruikt.'], 409);
            }
        }

        $code = (string) random_int(100000, 999999);
        $codes = read_json_file(CODES_FILE, ['codes' => []]);
        $codes['codes'] = array_values(array_filter(
            $codes['codes'] ?? [],
            fn ($entry) => (int) ($entry['expires_at'] ?? 0) > time() && ($entry['normalized_email'] ?? '') !== $normalizedEmail
        ));
        $codes['codes'][] = [
            'normalized_username' => $normalizedUsername,
            'normalized_email' => $normalizedEmail,
            'code_hash' => password_hash($code, PASSWORD_DEFAULT),
            'expires_at' => time() + 10 * 60,
            'created_at' => gmdate('c'),
        ];
        write_json_file(CODES_FILE, $codes);

        $config = app_config();
        $subject = 'Je verificatiecode voor ZomerFit Planner';
        $message = "Welkom bij ZomerFit Planner.\n\nJe verificatiecode is: {$code}\n\nDeze code blijft 10 minuten geldig.";
        $headers = [
            'From: ' . $config['mail_from'],
            'Content-Type: text/plain; charset=UTF-8',
        ];

        if (!mail($email, $subject, $message, implode("\r\n", $headers))) {
            json_response(['error' => 'De e-mail kon niet verzonden worden. Controleer MAIL_FROM of je hostingmail.'], 500);
        }

        json_response(['ok' => true, 'message' => 'Er is een code naar je mailbox gestuurd.']);
    }

    if ($action === 'register') {
        $username = trim((string) ($input['username'] ?? ''));
        $normalizedUsername = normalize_username($username);
        $email = trim((string) ($input['email'] ?? ''));
        $normalizedEmail = normalize_email($email);
        $password = (string) ($input['password'] ?? '');
        $code = trim((string) ($input['code'] ?? ''));

        if (strlen($normalizedUsername) < 3 || strlen($password) < 6 || !filter_var($normalizedEmail, FILTER_VALIDATE_EMAIL)) {
            json_response(['error' => 'Controleer username, e-mail en password.'], 422);
        }

        $codes = read_json_file(CODES_FILE, ['codes' => []]);
        $matchedCode = null;
        foreach ($codes['codes'] ?? [] as $entry) {
            if (
                ($entry['normalized_username'] ?? '') === $normalizedUsername &&
                ($entry['normalized_email'] ?? '') === $normalizedEmail &&
                (int) ($entry['expires_at'] ?? 0) > time() &&
                password_verify($code, (string) ($entry['code_hash'] ?? ''))
            ) {
                $matchedCode = $entry;
                break;
            }
        }

        if (!$matchedCode) {
            json_response(['error' => 'De verificatiecode klopt niet of is verlopen.'], 422);
        }

        $createdUser = with_users(function (&$data) use ($username, $normalizedUsername, $email, $normalizedEmail, $password) {
            foreach ($data['users'] as $user) {
                if (($user['normalized_username'] ?? '') === $normalizedUsername) {
                    json_response(['error' => 'Deze username bestaat al.'], 409);
                }
                if (($user['normalized_email'] ?? '') === $normalizedEmail) {
                    json_response(['error' => 'Dit e-mailadres is al gebruikt.'], 409);
                }
            }

            $user = [
                'id' => user_id(),
                'provider' => 'password',
                'username' => $username,
                'normalized_username' => $normalizedUsername,
                'email' => $email,
                'normalized_email' => $normalizedEmail,
                'display_name' => $username,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'email_verified' => true,
                'created_at' => gmdate('c'),
                'updated_at' => gmdate('c'),
            ];
            $data['users'][] = $user;
            return $user;
        });

        $codes['codes'] = array_values(array_filter(
            $codes['codes'] ?? [],
            fn ($entry) => ($entry['normalized_email'] ?? '') !== $normalizedEmail
        ));
        write_json_file(CODES_FILE, $codes);

        set_current_user($createdUser);
        json_response(['ok' => true, 'message' => 'Je user is aangemaakt.', 'user' => public_user($createdUser)]);
    }

    if ($action === 'login') {
        $normalizedUsername = normalize_username((string) ($input['username'] ?? ''));
        $password = (string) ($input['password'] ?? '');
        $users = read_json_file(USERS_FILE, ['users' => []])['users'] ?? [];

        foreach ($users as $user) {
            if (($user['provider'] ?? '') === 'password' && ($user['normalized_username'] ?? '') === $normalizedUsername) {
                if (!password_verify($password, (string) ($user['password_hash'] ?? ''))) {
                    json_response(['error' => 'Password is niet juist.'], 401);
                }
                set_current_user($user);
                json_response(['ok' => true, 'user' => public_user($user)]);
            }
        }

        json_response(['error' => 'Geen account gevonden voor deze username.'], 404);
    }

    if ($action === 'logout') {
        start_app_session();
        $_SESSION = [];
        session_destroy();
        json_response(['ok' => true]);
    }

    json_response(['error' => 'Onbekende actie.'], 404);
} catch (Throwable $error) {
    json_response(['error' => $error->getMessage()], 500);
}

