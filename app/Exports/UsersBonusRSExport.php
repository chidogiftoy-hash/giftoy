<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use App\Models\User;
use Carbon\Carbon;

class UsersBonusRSExport implements FromCollection,WithHeadings, WithMapping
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
          	$user->personal_num . ' ',
            $user->name,
            $user->surname,
            $user->address,
            '268',
            '???',
            '7',
            number_format($user->bonus_balance / 0.784,2),
            '0',
            Carbon::today()->format('d.m.Y'),
            '20',
            number_format($user->bonus_balance / 0.784,2) - number_format(($user->bonus_balance / 0.784) - (($user->bonus_balance / 0.784) * 20 / 100),2),
            '0',
            '0',
            '0'
        ];
    }

    public function headings(): array
    {
        return [
          	'საიდენტიფიკაციო ნომერი (პირადი ნომერი)',
            'თანხის მიმღების სახელი/სამართლებრივი ფორმა',
            'თანხის მიმღების გვარი/დასახელება',
            'მისამართი',
            'პირის რეზიდენტობა (ქვეყანა)',
            'შემოსავლის მიმღებ პირთა კატეგორია',
            'განაცემის სახე',
            'განაცემი თანხა (ლარი)',
            'შეღავათის ოდენობა',
            'გაცემის თარიღი',
            'წყაროსთან დასაკავებელი გადასახადის განაკვეთი',
            'წყაროსთან დაკავებული გადასახადი (ლარი)',
            'სოციალური გადასახადი',
            'საერთაშორისო ხელშეკრულების საფუძველზე გათავისუფლებას დაქვემდებარებული გადასახადის თანხა (ლარი)',
            'ორმაგი დაბეგვრის თავიდან აცილების შესახებ ხელშეკრულების საფუძველზე ჩათვლას დაქვემდებარებული, უცხო ქვეყანაში გადახდილი გადასახადის თანხა / შესამცირებელი საშემოსავლო გადასახადი (ლარი)'
        ];
    }
}
