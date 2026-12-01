<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class InventoryDifferenceExport implements
    FromCollection,
    WithHeadings,
    WithMapping,
    ShouldAutoSize,
    WithStyles
{
    protected $products;

    public function __construct(Collection $products)
    {
        $this->products = $products;
    }

    public function collection()
    {
        return $this->products;
    }

    public function headings(): array
    {
        return [
//            '#',
            'შტრიხ-კოდი',
            'დასახელება',
//            'სისტემური რაოდენობა',
//            'ფაქტიური რაოდენობა',
            'რაოდენობა',
//            'თანამშრომელი',
//            'ტელეფონი',
//            'საწყობი',
//            'აღწერის თარიღი',
        ];
    }

    public function map($product): array
    {
        static $index = 0;

        $index++;

        return [
//            $index,

            $product->barcode.' ',
            $product->title,


//            $product->system_qty,
//
//            $product->actual_qty,

            abs($product->difference),

//            trim($product->user_name ?? ''),
//
//            $product->user_tel ?? '',
//
//            $product->stock_address ?? '',
//
//            $product->created_at
//                ? \Carbon\Carbon::parse($product->created_at)
//                ->format('d.m.Y H:i')
//                : '',
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => [
                    'bold' => true
                ]
            ],
        ];
    }
}