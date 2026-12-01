<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use App\Models\OrderDetail;

class OrderExport implements FromCollection,WithHeadings, WithMapping
{
    protected $order_id;
    public function __construct($orderId)
    {
        $this->order_id = $orderId;
    }
    /**
    * @return \Illuminate\Support\Collection
    */
    public function collection()
    {
        return OrderDetail::query()->whereNotNull('finished_at')->where('quantity','>',0)->where('order_id',$this->order_id)->get()->sortBy('product.barcode');
    }

    public function map($order): array
    {
        return [
          	$order->product->barcode . ' ',
            $order->product->title,
            $order->quantity,
        ];
    }

    public function headings(): array
    {
        return [
          	'შტრიხ-კოდი',
            'დასახელება',
            'რაოდენობა',
        ];
    }
}
