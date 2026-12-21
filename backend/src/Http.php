<?php

declare(strict_types=1);

namespace App;

/**
 * HTTP request/response, CORS, validation, and admin auth helpers.
 */
final class Http
{
    public static function sendCorsHeaders(): void
    {
        $allowedOrigin = Env::get('CORS_ORIGIN', 'http://localhost:3000');
        $requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';

        if ($allowedOrigin === '*') {
            header('Access-Control-Allow-Origin: *');
        } elseif ($requestOrigin !== '' && in_array($requestOrigin, array_map('trim', explode(',', $allowedOrigin)), true)) {
            header("Access-Control-Allow-Origin: {$requestOrigin}");
            header('Vary: Origin');
        } else {
            header("Access-Control-Allow-Origin: {$allowedOrigin}");
        }

        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Admin-Token');
        header('Access-Control-Max-Age: 86400');
        header('Content-Type: application/json; charset=utf-8');

        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }

    public static function json(mixed $data, int $status = 200): never
    {
        http_response_code($status);
        echo json_encode([
            'ok'   => $status >= 200 && $status < 300,
            'data' => $data,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function error(string $message, int $status = 400, array $extra = []): never
    {
        http_response_code($status);
        echo json_encode(array_merge([
            'ok'      => false,
            'error'   => $message,
        ], $extra), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function jsonBody(): array
    {
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') {
            return [];
        }

        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            self::error('Invalid JSON request payload.', 400);
        }

        return $decoded;
    }

    public static function requireAdmin(): void
    {
        $expected = Env::get('ADMIN_TOKEN');
        if ($expected === '') {
            self::error('Admin access is not configured: set ADMIN_TOKEN in backend/.env.', 503);
        }
        $provided = $_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '';

        if ($provided === '' && isset($_SERVER['HTTP_AUTHORIZATION'])) {
            if (preg_match('/^Bearer\s+(.+)$/i', $_SERVER['HTTP_AUTHORIZATION'], $matches)) {
                $provided = trim($matches[1]);
            }
        }

        if ($provided === '' || !hash_equals($expected, $provided)) {
            self::error('Unauthorized: valid admin token required.', 401);
        }
    }

    public static function slugify(string $text): string
    {
        $slug = strtolower(trim($text));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
        return trim($slug, '-') ?: ('project-' . time());
    }
}
