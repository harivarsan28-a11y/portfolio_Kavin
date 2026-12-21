<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Http;

/**
 * Contact message submission and admin inbox endpoints.
 */
final class ContactController
{
    public static function store(): never
    {
        $body = Http::jsonBody();

        $name = trim((string) ($body['name'] ?? ''));
        $email = trim((string) ($body['email'] ?? ''));
        $subject = trim((string) ($body['subject'] ?? 'Project Inquiry'));
        $budget = trim((string) ($body['budget_range'] ?? ''));
        $message = trim((string) ($body['message'] ?? ''));

        if ($name === '' || mb_strlen($name) < 2) {
            Http::error('Please enter your name (at least 2 characters).', 422);
        }
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Http::error('Please provide a valid email address.', 422);
        }
        if ($message === '' || mb_strlen($message) < 10) {
            Http::error('Please write a message of at least 10 characters.', 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO contact_messages (name, email, subject, budget_range, message, status)
             VALUES (:name, :email, :subject, :budget_range, :message, :status)'
        );
        $stmt->execute([
            'name'         => $name,
            'email'        => $email,
            'subject'      => $subject !== '' ? $subject : 'Project Inquiry',
            'budget_range' => $budget !== '' ? $budget : null,
            'message'      => $message,
            'status'       => 'unread',
        ]);

        $id = (int) $pdo->lastInsertId();

        Http::json([
            'id'      => $id,
            'message' => 'Thanks for reaching out! Kavin will reply shortly.',
        ], 201);
    }

    public static function index(): never
    {
        Http::requireAdmin();
        $pdo = Database::connection();

        $rows = $pdo->query(
            'SELECT id, name, email, subject, budget_range, message, status, created_at
             FROM contact_messages
             ORDER BY created_at DESC, id DESC'
        )->fetchAll();

        Http::json($rows);
    }

    public static function updateStatus(int $id): never
    {
        Http::requireAdmin();
        $body = Http::jsonBody();
        $status = trim((string) ($body['status'] ?? ''));

        if (!in_array($status, ['unread', 'read', 'archived'], true)) {
            Http::error('Invalid status. Must be unread, read, or archived.', 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('UPDATE contact_messages SET status = :status WHERE id = :id');
        $stmt->execute(['status' => $status, 'id' => $id]);

        if ($stmt->rowCount() === 0) {
            $check = $pdo->prepare('SELECT id FROM contact_messages WHERE id = :id');
            $check->execute(['id' => $id]);
            if (!$check->fetch()) {
                Http::error('Message not found.', 404);
            }
        }

        Http::json(['id' => $id, 'status' => $status]);
    }

    public static function destroy(int $id): never
    {
        Http::requireAdmin();
        $pdo = Database::connection();

        $stmt = $pdo->prepare('DELETE FROM contact_messages WHERE id = :id');
        $stmt->execute(['id' => $id]);

        if ($stmt->rowCount() === 0) {
            Http::error('Message not found.', 404);
        }

        Http::json(['deleted' => true, 'id' => $id]);
    }
}
