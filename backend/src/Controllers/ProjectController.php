<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Http;
use PDO;

/**
 * Portfolio projects CRUD endpoints.
 */
final class ProjectController
{
    public static function fetchAll(PDO $pdo, ?string $category = null): array
    {
        if ($category !== null && $category !== '' && strtolower($category) !== 'all') {
            $stmt = $pdo->prepare(
                'SELECT * FROM projects WHERE category = :category ORDER BY featured DESC, sort_order ASC, id DESC'
            );
            $stmt->execute(['category' => $category]);
            $rows = $stmt->fetchAll();
        } else {
            $rows = $pdo->query(
                'SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, id DESC'
            )->fetchAll();
        }

        return array_map([self::class, 'hydrate'], $rows);
    }

    public static function index(): never
    {
        $pdo = Database::connection();
        $category = isset($_GET['category']) ? trim((string) $_GET['category']) : null;
        Http::json(self::fetchAll($pdo, $category));
    }

    public static function show(string $slugOrId): never
    {
        $pdo = Database::connection();
        if (ctype_digit($slugOrId)) {
            $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = :id LIMIT 1');
            $stmt->execute(['id' => (int) $slugOrId]);
        } else {
            $stmt = $pdo->prepare('SELECT * FROM projects WHERE slug = :slug LIMIT 1');
            $stmt->execute(['slug' => $slugOrId]);
        }

        $row = $stmt->fetch();
        if (!$row) {
            Http::error('Project not found.', 404);
        }

        Http::json(self::hydrate($row));
    }

    public static function store(): never
    {
        Http::requireAdmin();
        $body = Http::jsonBody();

        $title = trim((string) ($body['title'] ?? ''));
        $subtitle = trim((string) ($body['subtitle'] ?? ''));
        $description = trim((string) ($body['description'] ?? ''));
        $category = trim((string) ($body['category'] ?? 'Full-Stack'));

        if ($title === '' || $description === '') {
            Http::error('Project title and description are required.', 422);
        }

        $slug = trim((string) ($body['slug'] ?? ''));
        if ($slug === '') {
            $slug = Http::slugify($title);
        }

        $techStack = $body['tech_stack'] ?? [];
        if (is_string($techStack)) {
            $techStack = array_values(array_filter(array_map('trim', explode(',', $techStack))));
        }

        $metrics = $body['metrics'] ?? [];
        if (is_string($metrics)) {
            $metrics = array_values(array_filter(array_map('trim', explode(',', $metrics))));
        }

        $pdo = Database::connection();

        // Ensure unique slug
        $check = $pdo->prepare('SELECT id FROM projects WHERE slug = :slug LIMIT 1');
        $check->execute(['slug' => $slug]);
        if ($check->fetch()) {
            $slug .= '-' . substr((string) time(), -4);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO projects (
                slug, title, subtitle, description, full_case_study, category,
                tech_stack, live_url, repo_url, gradient_from, gradient_to,
                metrics, featured, sort_order
            ) VALUES (
                :slug, :title, :subtitle, :description, :full_case_study, :category,
                :tech_stack, :live_url, :repo_url, :gradient_from, :gradient_to,
                :metrics, :featured, :sort_order
            )'
        );

        $stmt->execute([
            'slug'            => $slug,
            'title'           => $title,
            'subtitle'        => $subtitle !== '' ? $subtitle : $title,
            'description'     => $description,
            'full_case_study' => trim((string) ($body['full_case_study'] ?? '')) ?: null,
            'category'        => $category,
            'tech_stack'      => json_encode(array_values($techStack), JSON_UNESCAPED_UNICODE),
            'live_url'        => trim((string) ($body['live_url'] ?? '')) ?: null,
            'repo_url'        => trim((string) ($body['repo_url'] ?? '')) ?: null,
            'gradient_from'   => trim((string) ($body['gradient_from'] ?? '#6366f1')),
            'gradient_to'     => trim((string) ($body['gradient_to'] ?? '#06b6d4')),
            'metrics'         => json_encode(array_values($metrics), JSON_UNESCAPED_UNICODE),
            'featured'        => !empty($body['featured']) ? 1 : 0,
            'sort_order'      => (int) ($body['sort_order'] ?? 10),
        ]);

        $id = (int) $pdo->lastInsertId();
        $created = $pdo->prepare('SELECT * FROM projects WHERE id = :id');
        $created->execute(['id' => $id]);

        Http::json(self::hydrate($created->fetch()), 201);
    }

    public static function update(int $id): never
    {
        Http::requireAdmin();
        $body = Http::jsonBody();
        $pdo = Database::connection();

        $existing = $pdo->prepare('SELECT * FROM projects WHERE id = :id LIMIT 1');
        $existing->execute(['id' => $id]);
        if (!$existing->fetch()) {
            Http::error('Project not found.', 404);
        }

        $allowed = [
            'title', 'subtitle', 'description', 'full_case_study', 'category',
            'live_url', 'repo_url', 'gradient_from', 'gradient_to', 'featured', 'sort_order',
        ];

        $updates = [];
        $params = ['id' => $id];

        foreach ($allowed as $field) {
            if (array_key_exists($field, $body)) {
                $updates[] = "`{$field}` = :{$field}";
                if ($field === 'featured') {
                    $params[$field] = !empty($body[$field]) ? 1 : 0;
                } elseif ($field === 'sort_order') {
                    $params[$field] = (int) $body[$field];
                } else {
                    $params[$field] = $body[$field];
                }
            }
        }

        if (array_key_exists('tech_stack', $body)) {
            $ts = $body['tech_stack'];
            if (is_string($ts)) {
                $ts = array_values(array_filter(array_map('trim', explode(',', $ts))));
            }
            $updates[] = '`tech_stack` = :tech_stack';
            $params['tech_stack'] = json_encode(array_values((array) $ts), JSON_UNESCAPED_UNICODE);
        }

        if (array_key_exists('metrics', $body)) {
            $m = $body['metrics'];
            if (is_string($m)) {
                $m = array_values(array_filter(array_map('trim', explode(',', $m))));
            }
            $updates[] = '`metrics` = :metrics';
            $params['metrics'] = json_encode(array_values((array) $m), JSON_UNESCAPED_UNICODE);
        }

        if ($updates === []) {
            Http::error('No fields to update.', 422);
        }

        $sql = 'UPDATE projects SET ' . implode(', ', $updates) . ' WHERE id = :id';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        $updated = $pdo->prepare('SELECT * FROM projects WHERE id = :id LIMIT 1');
        $updated->execute(['id' => $id]);
        Http::json(self::hydrate($updated->fetch()));
    }

    public static function destroy(int $id): never
    {
        Http::requireAdmin();
        $pdo = Database::connection();

        $stmt = $pdo->prepare('DELETE FROM projects WHERE id = :id');
        $stmt->execute(['id' => $id]);

        if ($stmt->rowCount() === 0) {
            Http::error('Project not found.', 404);
        }

        Http::json(['deleted' => true, 'id' => $id]);
    }

    private static function hydrate(array $row): array
    {
        $row['id'] = (int) $row['id'];
        $row['featured'] = (bool) $row['featured'];
        $row['sort_order'] = (int) $row['sort_order'];
        $row['tech_stack'] = json_decode((string) ($row['tech_stack'] ?? '[]'), true) ?: [];
        $row['metrics'] = json_decode((string) ($row['metrics'] ?? '[]'), true) ?: [];
        return $row;
    }
}
