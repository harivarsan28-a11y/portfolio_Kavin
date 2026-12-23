<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Http;

/**
 * Portfolio overview, profile, skills, and experience endpoints.
 */
final class PortfolioController
{
    public static function overview(): never
    {
        $pdo = Database::connection();

        $profile = $pdo->query('SELECT * FROM profile WHERE id = 1 LIMIT 1')->fetch() ?: null;

        $projects = ProjectController::fetchAll($pdo);

        $skills = $pdo->query(
            'SELECT id, name, category, proficiency, years_used, sort_order
             FROM skills
             ORDER BY category ASC, sort_order ASC, id ASC'
        )->fetchAll();

        $experiencesRaw = $pdo->query(
            'SELECT id, role, company, location, period, is_current, summary, highlights, sort_order
             FROM experiences
             ORDER BY sort_order ASC, id ASC'
        )->fetchAll();

        $experiences = array_map(static function (array $row): array {
            $row['is_current'] = (bool) $row['is_current'];
            $row['highlights'] = json_decode((string) ($row['highlights'] ?? '[]'), true) ?: [];
            return $row;
        }, $experiencesRaw);

        Http::json([
            'profile'     => $profile,
            'projects'    => $projects,
            'skills'      => $skills,
            'experiences' => $experiences,
        ]);
    }

    public static function getProfile(): never
    {
        $pdo = Database::connection();
        $profile = $pdo->query('SELECT * FROM profile WHERE id = 1 LIMIT 1')->fetch();
        if (!$profile) {
            Http::error('Profile not found.', 404);
        }
        Http::json($profile);
    }

    public static function updateProfile(): never
    {
        Http::requireAdmin();
        $body = Http::jsonBody();
        $pdo = Database::connection();

        $fields = [
            'full_name', 'tagline', 'headline', 'bio', 'location', 'email',
            'availability_status', 'github_url', 'linkedin_url', 'instagram_url',
            'resume_url', 'years_experience', 'projects_completed', 'happy_clients',
        ];

        $updates = [];
        $params = [];

        foreach ($fields as $field) {
            if (array_key_exists($field, $body)) {
                $updates[] = "`{$field}` = :{$field}";
                $params[$field] = $body[$field];
            }
        }

        if ($updates === []) {
            Http::error('No valid profile fields provided.', 422);
        }

        $sql = 'UPDATE profile SET ' . implode(', ', $updates) . ' WHERE id = 1';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        $profile = $pdo->query('SELECT * FROM profile WHERE id = 1 LIMIT 1')->fetch();
        Http::json($profile);
    }

    public static function getSkills(): never
    {
        $pdo = Database::connection();
        $skills = $pdo->query(
            'SELECT id, name, category, proficiency, years_used, sort_order
             FROM skills
             ORDER BY category ASC, sort_order ASC, id ASC'
        )->fetchAll();

        Http::json($skills);
    }

    public static function getExperiences(): never
    {
        $pdo = Database::connection();
        $rows = $pdo->query(
            'SELECT id, role, company, location, period, is_current, summary, highlights, sort_order
             FROM experiences
             ORDER BY sort_order ASC, id ASC'
        )->fetchAll();

        $experiences = array_map(static function (array $row): array {
            $row['is_current'] = (bool) $row['is_current'];
            $row['highlights'] = json_decode((string) ($row['highlights'] ?? '[]'), true) ?: [];
            return $row;
        }, $rows);

        Http::json($experiences);
    }
}
