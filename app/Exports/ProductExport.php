<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithDrawings;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

class ProductExport implements FromCollection, WithHeadings, WithMapping, WithDrawings, WithEvents
{
    protected $stock_id;
    protected $is_photo;
    protected $code;
    protected $is_seo;
    protected $quantity_from;
    protected $quantity_to;
    protected $price;
	protected $title;
	protected $categoryId;
	protected $is_min_qty;
	protected $level_id;
	protected $from_stock_id;

    protected $rows = [];

    public function __construct(
	    $stockId,
	    $isPhoto,
	    $code,
	    $isSeo,
	    $quantityFrom,
	    $quantityTo,
	    $price,
	    $title,
	    $categoryId,
	    $isMinQty = null,
	    $levelId = null,
	    $fromStockId = null
	) {
	    $this->stock_id = $stockId;
	    $this->is_photo = $isPhoto;
	    $this->code = $code;
	    $this->is_seo = $isSeo;
	    $this->quantity_from = $quantityFrom;
	    $this->quantity_to = $quantityTo;
	    $this->price = $price;
	    $this->title = $title;
	    $this->category_id = $categoryId;
	
	    // 🔥 დამატებული
	    $this->is_min_qty = $isMinQty;
	    $this->level_id = $levelId;
	    $this->from_stock_id = $fromStockId;
	}

    public function collection()
    {
        $products = Product::query()->where('is_hidden', 0);

		// filters
		if ($this->title) {
		    $products->where('title', 'LIKE', "%{$this->title}%");
		}
		
		if ($this->code) {
		    $products->where('barcode', $this->code);
		}
		
		if ($this->price) {
		    $products->where('price', $this->price);
		}
		
		// photo
		if ($this->is_photo == 1) {
		    $products->whereNotNull('img');
		}
		if ($this->is_photo == 2) {
		    $products->whereNull('img');
		}
		
		// min qty
		if ($this->is_min_qty == 1) {
		    $products->whereNotNull('min_quantity');
		}
		if ($this->is_min_qty == 2) {
		    $products->whereNull('min_quantity');
		}
		
		// seo
		if ($this->is_seo == 1) {
		    $products->whereNotNull('meta_title')
		        ->whereNotNull('meta_description')
		        ->whereNotNull('meta_keywords');
		}
		if ($this->is_seo == 2) {
		    $products->whereNull('meta_title')
		        ->whereNull('meta_description')
		        ->whereNull('meta_keywords');
		}
		
		// 🔥 quantity filter (same as original)
		if ($this->quantity_from || $this->quantity_to) {
		    $products->whereHas('product_stocks', function ($q) {
		        $q->selectRaw('product_id, SUM(quantity) as total_quantity')
		            ->groupBy('product_id');
		
		        if ($this->from_stock_id) {
		            $q->where('stock_id', $this->from_stock_id);
		        }
		
		        if ($this->quantity_from) {
		            $q->havingRaw('SUM(quantity) >= ?', [$this->quantity_from]);
		        }
		
		        if ($this->quantity_to) {
		            $q->havingRaw('SUM(quantity) <= ?', [$this->quantity_to]);
		        }
		    });
		}
		
		// 🔥 stock მინიმუმზე ნაკლები (exact copy)
		if ($this->stock_id) {
		
		    $stockSub = DB::table('product_stocks')
		        ->select('product_id', DB::raw('SUM(quantity) as total_quantity'))
		        ->where('stock_id', $this->stock_id)
		        ->groupBy('product_id');
		
		    $products->leftJoinSub($stockSub, 'stock_sum', function ($join) {
		        $join->on('products.id', '=', 'stock_sum.product_id');
		    })
		    ->where(function ($q) {
		        $q->whereRaw('stock_sum.total_quantity < products.min_quantity')
		          ->orWhereNull('stock_sum.total_quantity');
		    })
		    ->select('products.*');
		}
		
		// level
		if ($this->level_id) {
		    $products->where('qty_level_' . $this->level_id, '>', 0);
		}
		
		// category
		if ($this->category_id) {
			$ids = explode(',', $this->category_id);
		    $products->whereIn('category_id', $ids);
		}
		
		$data = $products->latest()->get();
		
		// excel row index
		foreach ($data as $index => $item) {
		    $item->excel_row_index = $index + 2;
		    $this->rows[] = $item;
		}
		
		return $data;
    }

    public function map($product): array
    {
        return [
            $product->title,
            ' ' . $product->barcode,
            $product->price,
            $product->total_quantity ?? 0,
            '', // image column
			$product->category->title ?? '-',
        ];
    }

    public function headings(): array
    {
        return [
            'დასახელება',
            'კოდი',
            'ფასი',
            'ნაშთი',
            'ფოტო',
			'კატეგორია',
        ];
    }

    public function drawings()
    {
        $drawings = [];

        foreach ($this->rows as $product) {
            if (!$product->img) {
                continue;
            }

            $path = str_replace(
                asset('storage'),
                storage_path('app/public'),
                $product->get_thumb_image
            );

            if (!file_exists($path)) {
                continue;
            }

            $drawing = new Drawing();
            $drawing->setName('Product Image');
            $drawing->setDescription('Product Image');
            $drawing->setPath($path);
            $drawing->setHeight(60);
            $drawing->setCoordinates('E' . $product->excel_row_index);

            $drawings[] = $drawing;
        }

        return $drawings;
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {

                // image column width
                $event->sheet->getColumnDimension('E')->setWidth(20);

                // row height for images
                foreach ($this->rows as $product) {
                    $event->sheet->getRowDimension($product->excel_row_index)->setRowHeight(60);
                }
            },
        ];
    }
}