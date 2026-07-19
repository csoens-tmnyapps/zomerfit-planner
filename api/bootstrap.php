<?php

declare(strict_types=1);

const DATA_DIR = __DIR__ . '/../data';
const USERS_FILE = DATA_DIR . '/users.json';
const CODES_FILE = DATA_DIR . '/verification-codes.json';
const PLANS_DIR = DATA_DIR . '/plans';

function base_path(): string
{
    $script = $_SERVER['SCRIPT_NAME'] ?? '';
    $path = rtrim(dirname(dirname($script)), '/');
    return $path === '' ? '/' : $path;
}

function default_app_url(): string
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    $scheme = $https ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    return $scheme . '://' . $host . rtrim(base_path(), '/');
}

function app_config(): array
{
    $defaults = [
        'app_url' => getenv('APP_URL') ?: default_app_url(),
        'mail_from' => getenv('MAIL_FROM') ?: 'ZomerFit Planner <no-reply@' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . '>',
        'google_client_id' => getenv('GOOGLE_CLIENT_ID') ?: '',
        'google_client_secret' => getenv('GOOGLE_CLIENT_SECRET') ?: '',
        'apple_client_id' => getenv('APPLE_CLIENT_ID') ?: '',
        'apple_team_id' => getenv('APPLE_TEAM_ID') ?: '',
        'apple_key_id' => getenv('APPLE_KEY_ID') ?: '',
        'apple_private_key' => getenv('APPLE_PRIVATE_KEY') ?: '',
        'apple_client_secret' => getenv('APPLE_CLIENT_SECRET') ?: '',
    ];

    $generated = __DIR__ . '/config.generated.php';
    if (is_file($generated)) {
        $loaded = require $generated;
        if (is_array($loaded)) {
            $loaded = array_filter($loaded, fn ($value) => $value !== null && $value !== '');
            return array_merge($defaults, $loaded);
        }
    }

    return $defaults;
}

function start_app_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_set_cookie_params([
        'lifetime' => 60 * 60 * 24 * 30,
        'path' => base_path(),
        'secure' => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function ensure_data_files(): void
{
    foreach ([DATA_DIR, PLANS_DIR] as $dir) {
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }

    if (!is_file(USERS_FILE)) {
        write_json_file(USERS_FILE, ['users' => []]);
    }

    if (!is_file(CODES_FILE)) {
        write_json_file(CODES_FILE, ['codes' => []]);
    }
}

function json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function redirect_to_app(array $query = []): never
{
    $config = app_config();
    $url = rtrim((string) $config['app_url'], '/');
    if ($query) {
        $url .= '/?' . http_build_query($query);
    } else {
        $url .= '/';
    }
    header('Location: ' . $url, true, 302);
    exit;
}

function get_json_input(): array
{
    $raw = file_get_contents('php://input') ?: '';
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function read_json_file(string $file, array $fallback): array
{
    if (!is_file($file)) {
        return $fallback;
    }

    $handle = fopen($file, 'r');
    if (!$handle) {
        return $fallback;
    }

    flock($handle, LOCK_SH);
    $contents = stream_get_contents($handle) ?: '';
    flock($handle, LOCK_UN);
    fclose($handle);

    $decoded = json_decode($contents, true);
    return is_array($decoded) ? $decoded : $fallback;
}

function write_json_file(string $file, array $data): void
{
    $dir = dirname($file);
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }

    $handle = fopen($file, 'c+');
    if (!$handle) {
        throw new RuntimeException('Kan databestand niet openen.');
    }

    flock($handle, LOCK_EX);
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
}

function with_users(callable $callback): mixed
{
    ensure_data_files();
    $handle = fopen(USERS_FILE, 'c+');
    if (!$handle) {
        throw new RuntimeException('Kan gebruikersbestand niet openen.');
    }

    flock($handle, LOCK_EX);
    $contents = stream_get_contents($handle) ?: '';
    $data = json_decode($contents, true);
    if (!is_array($data) || !isset($data['users']) || !is_array($data['users'])) {
        $data = ['users' => []];
    }

    $result = $callback($data);
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);

    return $result;
}

function public_user(array $user): array
{
    return [
        'id' => $user['id'],
        'provider' => $user['provider'],
        'username' => $user['username'],
        'displayName' => $user['display_name'] ?? $user['username'],
        'email' => $user['email'] ?? '',
    ];
}

function current_user(): ?array
{
    start_app_session();
    $userId = $_SESSION['user_id'] ?? '';
    if (!$userId) {
        return null;
    }

    $data = read_json_file(USERS_FILE, ['users' => []]);
    foreach ($data['users'] ?? [] as $user) {
        if (($user['id'] ?? '') === $userId) {
            return $user;
        }
    }

    unset($_SESSION['user_id']);
    return null;
}

function set_current_user(array $user): void
{
    start_app_session();
    session_regenerate_id(true);
    $_SESSION['user_id'] = $user['id'];
}

function normalize_username(string $username): string
{
    return strtolower(trim($username));
}

function normalize_email(string $email): string
{
    return strtolower(trim($email));
}

function user_id(): string
{
    return bin2hex(random_bytes(16));
}

function provider_username(string $provider, string $email, array $users): string
{
    $base = preg_replace('/[^a-zA-Z0-9._-]+/', '', explode('@', $email)[0] ?: $provider);
    $base = $base ?: $provider;
    $candidate = $base;
    $index = 2;
    $taken = array_map(fn ($user) => strtolower((string) ($user['username'] ?? '')), $users);

    while (in_array(strtolower($candidate), $taken, true)) {
        $candidate = $base . $index;
        $index++;
    }

    return $candidate;
}

function plan_file_for_user(string $userId): string
{
    return PLANS_DIR . '/' . preg_replace('/[^a-f0-9]/', '', $userId) . '.json';
}

function http_post_form(string $url, array $data): array
{
    $body = http_build_query($data);

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded'],
            CURLOPT_TIMEOUT => 20,
        ]);
        $response = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);
    } else {
        $context = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
                'content' => $body,
                'timeout' => 20,
            ],
        ]);
        $response = file_get_contents($url, false, $context);
        $statusLine = $http_response_header[0] ?? 'HTTP/1.1 500';
        preg_match('/\s(\d{3})\s/', $statusLine, $matches);
        $status = (int) ($matches[1] ?? 500);
        $error = '';
    }

    if ($response === false || $status < 200 || $status >= 300) {
        throw new RuntimeException('OAuth token request mislukt. ' . $error);
    }

    $decoded = json_decode((string) $response, true);
    if (!is_array($decoded)) {
        throw new RuntimeException('OAuth antwoord is ongeldig.');
    }

    return $decoded;
}

function http_get_json(string $url): array
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 20,
        ]);
        $response = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);
    } else {
        $response = file_get_contents($url);
        $status = $response === false ? 500 : 200;
        $error = '';
    }

    if ($response === false || $status < 200 || $status >= 300) {
        throw new RuntimeException('Publieke OAuth-sleutels konden niet worden opgehaald. ' . $error);
    }

    $decoded = json_decode((string) $response, true);
    if (!is_array($decoded)) {
        throw new RuntimeException('Publieke OAuth-sleutels zijn ongeldig.');
    }

    return $decoded;
}

function base64url_encode(string $value): string
{
    return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
}

function base64url_decode(string $value): string
{
    $padding = strlen($value) % 4;
    if ($padding) {
        $value .= str_repeat('=', 4 - $padding);
    }
    return base64_decode(strtr($value, '-_', '+/')) ?: '';
}

function decode_jwt_payload(string $jwt): array
{
    $parts = explode('.', $jwt);
    if (count($parts) < 2) {
        throw new RuntimeException('Identity token ontbreekt of is ongeldig.');
    }

    $payload = json_decode(base64url_decode($parts[1]), true);
    if (!is_array($payload)) {
        throw new RuntimeException('Identity token payload is ongeldig.');
    }

    return $payload;
}

function decode_jwt_header(string $jwt): array
{
    $parts = explode('.', $jwt);
    if (count($parts) < 2) {
        throw new RuntimeException('Identity token ontbreekt of is ongeldig.');
    }

    $header = json_decode(base64url_decode($parts[0]), true);
    if (!is_array($header)) {
        throw new RuntimeException('Identity token header is ongeldig.');
    }

    return $header;
}

function asn1_length(int $length): string
{
    if ($length < 128) {
        return chr($length);
    }

    $bytes = '';
    while ($length > 0) {
        $bytes = chr($length & 0xff) . $bytes;
        $length >>= 8;
    }

    return chr(0x80 | strlen($bytes)) . $bytes;
}

function asn1_integer(string $value): string
{
    $value = ltrim($value, "\x00");
    if ($value === '') {
        $value = "\x00";
    }
    if ((ord($value[0]) & 0x80) !== 0) {
        $value = "\x00" . $value;
    }
    return "\x02" . asn1_length(strlen($value)) . $value;
}

function asn1_sequence(string $value): string
{
    return "\x30" . asn1_length(strlen($value)) . $value;
}

function rsa_jwk_to_pem(array $jwk): string
{
    if (($jwk['kty'] ?? '') !== 'RSA' || empty($jwk['n']) || empty($jwk['e'])) {
        throw new RuntimeException('OAuth publieke sleutel is ongeldig.');
    }

    $modulus = base64url_decode((string) $jwk['n']);
    $exponent = base64url_decode((string) $jwk['e']);
    $rsaPublicKey = asn1_sequence(asn1_integer($modulus) . asn1_integer($exponent));
    $rsaEncryptionOid = "\x06\x09\x2a\x86\x48\x86\xf7\x0d\x01\x01\x01\x05\x00";
    $algorithm = asn1_sequence($rsaEncryptionOid);
    $bitString = "\x03" . asn1_length(strlen($rsaPublicKey) + 1) . "\x00" . $rsaPublicKey;
    $subjectPublicKeyInfo = asn1_sequence($algorithm . $bitString);

    return "-----BEGIN PUBLIC KEY-----\n"
        . chunk_split(base64_encode($subjectPublicKeyInfo), 64, "\n")
        . "-----END PUBLIC KEY-----\n";
}

function verify_jwt_signature(string $jwt, string $jwksUrl): void
{
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) {
        throw new RuntimeException('Identity token is ongeldig.');
    }

    $header = decode_jwt_header($jwt);
    if (($header['alg'] ?? '') !== 'RS256' || empty($header['kid'])) {
        throw new RuntimeException('Identity token gebruikt een onverwacht algoritme.');
    }

    $jwks = http_get_json($jwksUrl);
    foreach ($jwks['keys'] ?? [] as $jwk) {
        if (($jwk['kid'] ?? '') !== $header['kid']) {
            continue;
        }

        $pem = rsa_jwk_to_pem($jwk);
        $signature = base64url_decode($parts[2]);
        $signedData = $parts[0] . '.' . $parts[1];
        $valid = openssl_verify($signedData, $signature, $pem, OPENSSL_ALGO_SHA256);
        if ($valid === 1) {
            return;
        }
        throw new RuntimeException('Identity token handtekening klopt niet.');
    }

    throw new RuntimeException('OAuth publieke sleutel niet gevonden.');
}

function validate_id_payload(array $payload, string $provider, string $clientId): void
{
    $allowedIssuers = $provider === 'google'
        ? ['accounts.google.com', 'https://accounts.google.com']
        : ['https://appleid.apple.com'];
    if (!in_array((string) ($payload['iss'] ?? ''), $allowedIssuers, true)) {
        throw new RuntimeException('Identity token issuer klopt niet.');
    }
    if (($payload['aud'] ?? '') !== $clientId) {
        throw new RuntimeException('Identity token audience klopt niet.');
    }
    if ((int) ($payload['exp'] ?? 0) < time()) {
        throw new RuntimeException('Identity token is verlopen.');
    }
}

function verified_id_payload(string $jwt, string $provider, string $clientId): array
{
    $jwksUrl = $provider === 'google'
        ? 'https://www.googleapis.com/oauth2/v3/certs'
        : 'https://appleid.apple.com/auth/keys';
    verify_jwt_signature($jwt, $jwksUrl);
    $payload = decode_jwt_payload($jwt);
    validate_id_payload($payload, $provider, $clientId);
    return $payload;
}

function der_signature_to_raw(string $der): string
{
    $offset = 0;
    if (ord($der[$offset++]) !== 0x30) {
        throw new RuntimeException('Apple client secret signature is ongeldig.');
    }

    $sequenceLength = ord($der[$offset++]);
    if ($sequenceLength & 0x80) {
        $lengthBytes = $sequenceLength & 0x7f;
        $sequenceLength = 0;
        for ($i = 0; $i < $lengthBytes; $i++) {
            $sequenceLength = ($sequenceLength << 8) + ord($der[$offset++]);
        }
    }

    $values = [];
    for ($part = 0; $part < 2; $part++) {
        if (ord($der[$offset++]) !== 0x02) {
            throw new RuntimeException('Apple client secret signature is ongeldig.');
        }
        $length = ord($der[$offset++]);
        $value = substr($der, $offset, $length);
        $offset += $length;
        $value = ltrim($value, "\x00");
        $values[] = str_pad($value, 32, "\x00", STR_PAD_LEFT);
    }

    return $values[0] . $values[1];
}

function apple_client_secret(array $config): string
{
    if (!empty($config['apple_client_secret'])) {
        return (string) $config['apple_client_secret'];
    }

    foreach (['apple_team_id', 'apple_key_id', 'apple_client_id', 'apple_private_key'] as $key) {
        if (empty($config[$key])) {
            throw new RuntimeException('Apple OAuth configuratie ontbreekt.');
        }
    }

    $now = time();
    $header = ['alg' => 'ES256', 'kid' => $config['apple_key_id']];
    $claims = [
        'iss' => $config['apple_team_id'],
        'iat' => $now,
        'exp' => $now + 60 * 60 * 24 * 30,
        'aud' => 'https://appleid.apple.com',
        'sub' => $config['apple_client_id'],
    ];
    $unsigned = base64url_encode(json_encode($header)) . '.' . base64url_encode(json_encode($claims));
    $privateKey = str_replace('\n', "\n", (string) $config['apple_private_key']);

    if (!openssl_sign($unsigned, $signature, $privateKey, OPENSSL_ALGO_SHA256)) {
        throw new RuntimeException('Apple client secret kon niet ondertekend worden.');
    }

    return $unsigned . '.' . base64url_encode(der_signature_to_raw($signature));
}

ensure_data_files();
