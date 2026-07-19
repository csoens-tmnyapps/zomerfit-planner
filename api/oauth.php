<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

start_app_session();
$config = app_config();
$provider = $_GET['provider'] ?? '';

try {
    if (!in_array($provider, ['google', 'apple'], true)) {
        throw new RuntimeException('Onbekende loginprovider.');
    }

    $state = bin2hex(random_bytes(16));
    $nonce = bin2hex(random_bytes(16));
    $_SESSION['oauth_state'] = $state;
    $_SESSION['oauth_nonce'] = $nonce;
    $_SESSION['oauth_provider'] = $provider;

    $redirectUri = rtrim((string) $config['app_url'], '/') . '/api/oauth-callback.php';

    if ($provider === 'google') {
        if (empty($config['google_client_id']) || empty($config['google_client_secret'])) {
            throw new RuntimeException('Google OAuth is nog niet geconfigureerd.');
        }

        $url = 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query([
            'client_id' => $config['google_client_id'],
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'nonce' => $nonce,
            'prompt' => 'select_account',
        ]);
        header('Location: ' . $url, true, 302);
        exit;
    }

    if (empty($config['apple_client_id'])) {
        throw new RuntimeException('Apple OAuth is nog niet geconfigureerd.');
    }

    $url = 'https://appleid.apple.com/auth/authorize?' . http_build_query([
        'client_id' => $config['apple_client_id'],
        'redirect_uri' => $redirectUri,
        'response_type' => 'code id_token',
        'scope' => 'name email',
        'response_mode' => 'form_post',
        'state' => $state,
        'nonce' => $nonce,
    ]);
    header('Location: ' . $url, true, 302);
    exit;
} catch (Throwable $error) {
    redirect_to_app(['auth_error' => $error->getMessage()]);
}

