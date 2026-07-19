<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

$user = current_user();
if (!$user) {
    json_response(['error' => 'Niet ingelogd.'], 401);
}

$file = plan_file_for_user($user['id']);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method === 'GET') {
        $state = read_json_file($file, ['state' => null]);
        json_response(['ok' => true, 'state' => $state['state'] ?? null]);
    }

    if ($method === 'POST') {
        $input = get_json_input();
        write_json_file($file, ['state' => $input['state'] ?? null, 'updated_at' => gmdate('c')]);
        json_response(['ok' => true]);
    }

    json_response(['error' => 'Methode niet toegestaan.'], 405);
} catch (Throwable $error) {
    json_response(['error' => $error->getMessage()], 500);
}

