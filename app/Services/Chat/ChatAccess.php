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

    public const ALL = 'all';
    public const ALL_NAME = 'ყველა ობიექტზე';
    private ?array $unitsCache = null;

    /**
     * ხელმისაწვდომი ჩატები: [unitId => name]
     *  s{id} — ფილიალი (ადმინი/მენეჯერი ყველას ხედავს, თანამშრომელი — თავისას);
     *  all   — ყველა თანამშრომლის საერთო არხი (წერს ადმინისტრაცია, ყველა კითხულობს და ✅ აჭერს);
     *  g{id} — დახურული ჯგუფი (მხოლოდ წევრები).
     */
    public function units(): array
    {
        if ($this->unitsCache !== null) {
            return $this->unitsCache;
        }
        $br = [];
        foreach ($this->directory()['branches'] as $b) {
            $br[$b['id']] = $b['name'];
        }
        $out = $this->staff() ? $br : (isset($br[$this->unit]) ? [$this->unit => $br[$this->unit]] : []);
        // „ყველა ობიექტზე“: იქ დაწერილი ყველა ფილიალის ჩატში მიდის, ამიტომ თანამშრომელს ცალკე არ უჩანს (თავის ფილიალში ხედავს)
        if ($this->staff()) {
            $out[self::ALL] = self::ALL_NAME;
        }
        // 2026-12-16: პირადი ჩატი „თოი · ადმინისტრაცია“ — თანამშრომელს თავისი, ადმინს ყველა, სადაც მიმოწერაა
        // 2026-12-16: თოი ყველას აქვს — ადმინსაც და მენეჯერსაც (მათი პირადი ჩატი მხოლოდ მათთვისაა)
        $out[self::PERSON . $this->user->id] = self::PERSON_NAME;
        if ($this->role === 'admin') {
            $people = $this->people();
            $ids = \Illuminate\Support\Facades\DB::table('gm_chat_messages')->where('unit', 'like', self::PERSON . '%')
                ->distinct()->pluck('unit')->all();
            foreach ($ids as $pu) {
                $pid = (int) substr((string) $pu, 1);
                if (isset($people[$pid]) && $people[$pid]['role'] === 'employee') {
                    $out[self::PERSON . $pid] = $people[$pid]['name'];
                }
            }
        }
        $gs = \Illuminate\Support\Facades\DB::table('gm_chat_groups as g')->join('gm_chat_group_members as m', 'm.group_id', '=', 'g.id')
            ->where('m.user_id', (int) $this->user->id)->whereNull('g.archived_at')->get(['g.id', 'g.name']);
        foreach ($gs as $g) {
            $out['g' . $g->id] = $g->name;
        }
        return $this->unitsCache = $out;
    }

    public const PERSON = 'p';
    public const PERSON_NAME = 'თოი · პირადი დამხმარე';

    public static function kind(string $unit): string
    {
        return $unit === self::ALL ? 'all' : ($unit[0] === 'g' ? 'group' : ($unit[0] === self::PERSON ? 'person' : 'branch'));
    }

    /** 2026-12-16: ადმინს შეუძლია ნებისმიერ თანამშრომელთან პირადი ჩატის გახსნა (თუნდაც ჯერ ცარიელი იყოს) */
    private function canPerson(string $unit): bool
    {
        if (self::kind($unit) !== 'person' || !preg_match('/^p(\d{1,9})$/', $unit, $m)) {
            return false;
        }
        $pid = (int) $m[1];
        if ($pid === (int) $this->user->id) {
            return true;
        }
        if ($this->role === 'employee') {
            return $pid === (int) $this->user->id;
        }
        return $this->role === 'admin' && (($this->people()[$pid]['role'] ?? '') === 'employee');
    }

    /** მფლობელი: „ყველა ობიექტზე“ წერს და ჯგუფებს ქმნის/მართავს მხოლოდ ის */
    public function owner(): bool
    {
        return AiAssistant::canTeach($this->user);
    }

    /** ვის შეუძლია წერა: „ყველა ობიექტზე“ — მხოლოდ მფლობელი */
    public function canWrite(string $unit): bool
    {
        return $this->can($unit) && ($unit !== self::ALL || $this->owner());
    }

    /** ჯგუფის წევრები (users.id) */
    public static function groupMembers(int $groupId): array
    {
        return \Illuminate\Support\Facades\DB::table('gm_chat_group_members')->where('group_id', $groupId)->pluck('user_id')->map(fn ($x) => (int) $x)->all();
    }

    public function can(string $unit): bool
    {
        return array_key_exists($unit, $this->units()) || $this->canPerson($unit);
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

    /** ჩატის წევრები (ფილიალი: იქაური თანამშრომლები; ჯგუფი: წევრები; საერთო არხი: ყველა) */
    public function members(string $unit): array
    {
        if ($unit === self::ALL) {
            return array_keys($this->people());
        }
        if (self::kind($unit) === 'group') {
            return self::groupMembers((int) substr($unit, 1));
        }
        if (self::kind($unit) === 'person') {   // თანამშრომელი + ყველა ადმინი
            $pid = (int) substr($unit, 1);
            if (($this->people()[$pid]['role'] ?? 'employee') !== 'employee') {
                return [$pid];   // ადმინის/მენეჯერის თოი — მხოლოდ თვითონ
            }
            return array_values(array_unique(array_merge([$pid], array_keys(array_filter($this->people(), fn ($p) => $p['role'] === 'admin')))));
        }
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
