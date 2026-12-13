<?php

namespace App\Services\Chat;

use App\Models\User;
use App\Services\Hr\HrDirectory;

/**
 * 2026-12-14: ვინ რომელ ჩატს ხედავს — HR-ის იგივე წესით (HrDirectory):
 *  - ადმინი და მენეჯერი: ყველა გამოქვეყნებული ფილიალის ჩატი;
 *  - თანამშრომელი: მხოლოდ თავისი ფილიალის (users.stock_id) ჩატი.
 * თანამშრომლის ხედში ადმინისტრატორის როლის მქონეთა სახელი არ ჩანს — „ადმინისტრატორი“ (როგორც ძველ ჩატში).
 */
class ChatAccess
{
    public User $user;
    public string $role;   // admin | manager | employee
    public string $unit;   // საკუთარი ფილიალი "s{id}" ან ''

    private ?array $dir = null;

    public function __construct(User $user, string $role)
    {
        $this->user = $user;
        $this->role = $role;
        $this->unit = $user->stock_id ? 's' . $user->stock_id : '';
    }

    public static function for(?User $user): ?self
    {
        $role = HrDirectory::roleOf($user);
        return $role ? new self($user, $role) : null;
    }

    public function staff(): bool
    {
        return $this->role === 'admin' || $this->role === 'manager';
    }

    public function directory(): array
    {
        return $this->dir ??= HrDirectory::cached();
    }

    /** ხელმისაწვდომი ჩატები: [unitId => name] */
    public function units(): array
    {
        $all = [];
        foreach ($this->directory()['branches'] as $b) {
            $all[$b['id']] = $b['name'];
        }
        if ($this->staff()) {
            return $all;
        }
        return isset($all[$this->unit]) ? [$this->unit => $all[$this->unit]] : [];
    }

    public function can(string $unit): bool
    {
        return array_key_exists($unit, $this->units());
    }

    /** users.id => ['name','role','unit'] */
    public function people(): array
    {
        $out = [];
        foreach ($this->directory()['employees'] as $e) {
            $out[(int) substr($e['id'], 1)] = [
                'name' => trim($e['firstName'] . ' ' . $e['lastName']),
                'role' => $e['role'],
                'unit' => $e['unitId'],
            ];
        }
        return $out;
    }

    /** ჩატის წევრები (ამ ფილიალის თანამშრომლები) */
    public function members(string $unit): array
    {
        return array_keys(array_filter($this->people(), fn ($p) => $p['unit'] === $unit && $p['role'] === 'employee'));
    }

    /** ავტორის სახელი მნახველისთვის */
    public function authorName(?int $authorId, ?string $authorRole): string
    {
        if (!$authorId) {
            return '';
        }
        if ($authorId === (int) $this->user->id) {
            return 'შენ';
        }
        if (!$this->staff() && $authorRole === 'admin') {
            return 'ადმინისტრატორი';
        }
        return $this->people()[$authorId]['name'] ?? ('#' . $authorId);
    }
}
