<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

start_app_session();
$config = app_config();
$provider = $_SESSION['oauth_provider'] ?? '';
$expectedState = $_SESSION['oauth_state'] ?? '';
$expectedNonce = $_SESSION['oauth_nonce'] ?? '';
$input = array_merge($_GET, $_POST);

try {
    if (!in_array($provider, ['google', 'apple'], true)) {
        throw new RuntimeException('Loginprovider ontbreekt.');
    }

    if (!$expectedState || !hash_equals((string) $expectedState, (string) ($input['state'] ?? ''))) {
        throw new RuntimeException('OAuth state klopt niet.');
    }

    if (!empty($input['error'])) {
        throw new RuntimeException('OAuth login geannuleerd of geweigerd.');
    }

    $code = (string) ($input['code'] ?? '');
    if ($code === '') {
        throw new RuntimeException('OAuth code ontbreekt.');
    }

    $redirectUri = rtrim((string) $config['app_url'], '/') . '/api/oauth-callback.php';

    if ($provider === 'google') {
        $clientId = (string) $config['google_client_id'];
        $tokens = http_post_form('https://oauth2.googleapis.com/token', [
            'client_id' => $clientId,
            'client_secret' => $config['google_client_secret'],
            'code' => $code,
            'grant_type' => 'authorization_code',
            'redirect_uri' => $redirectUri,
        ]);
        $payload = verified_id_payload((string) ($tokens['id_token'] ?? ''), 'google', $clientId);
    } else {
        $clientId = (string) $config['apple_client_id'];
        $tokens = http_post_form('https://appleid.apple.com/auth/token', [
            'client_id' => $clientId,
            'client_secret' => apple_client_secret($config),
            'code' => $code,
            'grant_type' => 'authorization_code',
            'redirect_uri' => $redirectUri,
        ]);
        $idToken = (string) ($tokens['id_token'] ?? ($input['id_token'] ?? ''));
        $payload = verified_id_payload($idToken, 'apple', $clientId);
    }

    if ($expectedNonce && isset($payload['nonce']) && !hash_equals((string) $expectedNonce, (string) $payload['nonce'])) {
        throw new RuntimeException('OAuth nonce klopt niet.');
    }

    $providerId = (string) ($payload['sub'] ?? '');
    $email = (string) ($payload['email'] ?? '');
    if ($providerId === '' || $email === '') {
        throw new RuntimeException('OAuth profiel mist e-mailadres.');
    }

    $normalizedEmail = normalize_email($email);
    $name = $email;
    if ($provider === 'google' && !empty($payload['name'])) {
        $name = (string) $payload['name'];
    }

    $user = with_users(function (&$data) use ($provider, $providerId, $email, $normalizedEmail, $name) {
        foreach ($data['users'] as &$existing) {
            if (($existing['provider'] ?? '') === $provider && ($existing['provider_id'] ?? '') === $providerId) {
                $existing['email'] = $email;
                $existing['normalized_email'] = $normalizedEmail;
                $existing['display_name'] = $existing['display_name'] ?? $name;
                $existing['updated_at'] = gmdate('c');
                return $existing;
            }
        }
        unset($existing);

        foreach ($data['users'] as &$existing) {
            if (($existing['normalized_email'] ?? '') === $normalizedEmail) {
                $existing['provider'] = $existing['provider'] ?? $provider;
                $existing['linked_providers'][$provider] = $providerId;
                $existing['updated_at'] = gmdate('c');
                return $existing;
            }
        }
        unset($existing);

        $username = provider_username($provider, $email, $data['users']);
        $user = [
            'id' => user_id(),
            'provider' => $provider,
            'provider_id' => $providerId,
            'username' => $username,
            'normalized_username' => normalize_username($username),
            'email' => $email,
            'normalized_email' => $normalizedEmail,
            'display_name' => $name,
            'email_verified' => true,
            'created_at' => gmdate('c'),
            'updated_at' => gmdate('c'),
        ];
        $data['users'][] = $user;
        return $user;
    });

    unset($_SESSION['oauth_state'], $_SESSION['oauth_nonce'], $_SESSION['oauth_provider']);
    set_current_user($user);
    redirect_to_app(['auth' => 'success']);
} catch (Throwable $error) {
    unset($_SESSION['oauth_state'], $_SESSION['oauth_nonce'], $_SESSION['oauth_provider']);
    redirect_to_app(['auth_error' => $error->getMessage()]);
}
