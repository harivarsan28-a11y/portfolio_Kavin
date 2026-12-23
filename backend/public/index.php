<?php

declare(strict_types=1);

use App\Controllers\ContactController;
use App\Controllers\PortfolioController;
use App\Controllers\ProjectController;
use App\Database;
use App\Env;
use App\Http;

require_once __DIR__ . '/../src/Env.php';
require_once __DIR__ . '/../src/Http.php';
require_once __DIR__ . '/../src/Database.php';
require_once __DIR__ . '/../src/Controllers/PortfolioController.php';
require_once __DIR__ . '/../src/Controllers/ProjectController.php';
require_once __DIR__ . '/../src/Controllers/ContactController.php';

Env::load(__DIR__ . '/../.env');
Http::sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = rtrim($uriPath, '/') ?: '/';

try {
    // Health check
    if ($path === '/api/health' && $method === 'GET') {
        $dbConnected = false;
        $dbError = null;
        try {
            Database::connection()->query('SELECT 1');
            $dbConnected = true;
        } catch (\Throwable $e) {
            $dbError = $e->getMessage();
        }

        Http::json([
            'status'       => 'ok',
            'service'      => 'kavin-portfolio-php-api',
            'php_version'  => PHP_VERSION,
            'db_connected' => $dbConnected,
            'db_error'     => $dbError,
        ]);
    }

    // Super Admin Login
    if ($path === '/api/admin/login' && $method === 'POST') {
        $body = Http::jsonBody();
        $email = trim((string) ($body['email'] ?? ''));
        $password = trim((string) ($body['password'] ?? ''));

        $expectedEmail = Env::get('ADMIN_EMAIL');
        $expectedPass = Env::get('ADMIN_PASSWORD');
        $token = Env::get('ADMIN_TOKEN');

        // No built-in defaults: admin access stays locked until backend/.env sets all three.
        if ($expectedEmail === '' || $expectedPass === '' || $token === '') {
            Http::error('Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_TOKEN in backend/.env.', 503);
        }

        if (
            strcasecmp($email, $expectedEmail) === 0 &&
            hash_equals($expectedPass, $password)
        ) {
            Http::json([
                'authenticated' => true,
                'role'          => 'super_admin',
                'email'         => $expectedEmail,
                'token'         => $token,
            ]);
        }

        Http::error('Invalid Super Admin email or password.', 401);
    }

    // Combined portfolio overview
    if ($path === '/api/portfolio' && $method === 'GET') {
        PortfolioController::overview();
    }

    // Profile
    if ($path === '/api/profile') {
        if ($method === 'GET') {
            PortfolioController::getProfile();
        }
        if ($method === 'PUT' || $method === 'PATCH') {
            PortfolioController::updateProfile();
        }
    }

    // Skills & Experiences
    if ($path === '/api/skills' && $method === 'GET') {
        PortfolioController::getSkills();
    }
    if ($path === '/api/experience' && $method === 'GET') {
        PortfolioController::getExperiences();
    }

    // Projects
    if ($path === '/api/projects') {
        if ($method === 'GET') {
            ProjectController::index();
        }
        if ($method === 'POST') {
            ProjectController::store();
        }
    }

    if (preg_match('#^/api/projects/([^/]+)$#', $path, $matches)) {
        $identifier = urldecode($matches[1]);
        if ($method === 'GET') {
            ProjectController::show($identifier);
        }
        if (($method === 'PUT' || $method === 'PATCH') && ctype_digit($identifier)) {
            ProjectController::update((int) $identifier);
        }
        if ($method === 'DELETE' && ctype_digit($identifier)) {
            ProjectController::destroy((int) $identifier);
        }
    }

    // Contact messages (supports both /api/contact and /api/messages)
    if (($path === '/api/messages' || $path === '/api/contact')) {
        if ($method === 'POST') {
            ContactController::store();
        }
        if ($method === 'GET') {
            ContactController::index();
        }
    }

    if (preg_match('#^/api/messages/(\d+)$#', $path, $matches)) {
        $id = (int) $matches[1];
        if ($method === 'PATCH' || $method === 'PUT') {
            ContactController::updateStatus($id);
        }
        if ($method === 'DELETE') {
            ContactController::destroy($id);
        }
    }

    Http::error("Route not found: {$method} {$path}", 404);
} catch (\Throwable $e) {
    Http::error('Internal server error.', 500, [
        'detail' => $e->getMessage(),
    ]);
}
