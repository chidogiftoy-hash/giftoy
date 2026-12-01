<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use App\Models\User;

class UsersBonusBankExport implements FromCollection,WithHeadings, WithMapping
{
    public function __construct()
    {

    }
    /**
    * @return \Illuminate\Support\Collection
    */
    public function collection()
    {
        return User::query()->where('bonus_balance','>',0)->get();
    }

    public function map($user): array
    {
        return [
          	$user->iban_code . ' ',
            'BAGAGE22',
            $user->full_name,
            'მომსახურების ანაზღაურება',
            $user->bonus_balance
        ];
    }

    public function headings(): array
    {
        return [
          	'მიმღების ანგარიშის ნომერი',
            'მიმღების ბანკის კოდი',
            'მიმღების დასახელება',
            'მიმღების დანიშნულება',
            'გადასარიცხი თანხა',
            'მიმღების საიდენტიფიკაციო კოდი(არასავალდებულო)',
        ];
    }
}
