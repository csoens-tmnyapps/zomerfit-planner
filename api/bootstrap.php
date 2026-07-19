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

function plan_file_for_user(string $userId): string
{
    return PLANS_DIR . '/' . preg_replace('/[^a-f0-9]/', '', $userId) . '.json';
}

ensure_data_files();
