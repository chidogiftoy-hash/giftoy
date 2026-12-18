<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Product extends Model
{
    use HasFactory,LogsActivity;

    protected $guarded = [
        'file_titles','files'];

    protected $appends = [
        'get_thumb_image',
        'sale_price'
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly([
                'user_id',
                'product_id',
                'category_id',
                'sub_category_id',
                'title',
                'barcode',
                'price',
                'hot_offer_price',
                'img',
                'img_verified',
                'description',
                'is_hot_offer',
                'slug'
            ]);
        // Chain fluent methods for configuration options
    }

    /**
     * მოქნილი ძიება: სახელის ნაწილი, კოდი, მოდელი, რამდენიმე სიტყვა ნებისმიერი თანმიმდევრობით,
     * ასევე ლათინური ასოებით აკრეფილი ქართული ("xmali" -> "ხმალი").
     */
    public function scopeGmSearch($query, $term)
    {
        $term = trim((string) $term);
        if ($term === '') {
            return $query;
        }
        $variants = [$term];
        if (preg_match('/[a-z]/i', $term) && !preg_match('/[ა-ჰ]/u', $term)) {
            $map = ['sh' => 'შ', 'ch' => 'ჩ', 'zh' => 'ჟ', 'dz' => 'ძ', 'ts' => 'ც', 'kh' => 'ხ', 'gh' => 'ღ',
                'a' => 'ა', 'b' => 'ბ', 'g' => 'გ', 'd' => 'დ', 'e' => 'ე', 'v' => 'ვ', 'z' => 'ზ', 't' => 'თ', 'i' => 'ი',
                'k' => 'კ', 'l' => 'ლ', 'm' => 'მ', 'n' => 'ნ', 'o' => 'ო', 'p' => 'პ', 'r' => 'რ', 's' => 'ს', 'u' => 'უ',
                'f' => 'ფ', 'q' => 'ქ', 'y' => 'ყ', 'c' => 'ც', 'x' => 'ხ', 'j' => 'ჯ', 'h' => 'ჰ', 'w' => 'წ'];
            $geo = strtr(mb_strtolower($term), $map);
            if ($geo !== mb_strtolower($term)) {
                $variants[] = $geo;
            }
        }
        $table = $this->getTable();
        return $query->where(function ($w) use ($variants, $table) {
            foreach ($variants as $variant) {
                $w->orWhere(function ($all) use ($variant, $table) {
                    foreach (preg_split('/\s+/u', $variant, -1, PREG_SPLIT_NO_EMPTY) as $word) {
                        $like = '%' . addcslashes($word, '%_\\') . '%';
                        $all->where(function ($any) use ($like, $word, $table) {
                            $any->where($table . '.title', 'LIKE', $like)
                                ->orWhere($table . '.barcode', 'LIKE', $like)
                                ->orWhere($table . '.barcodes', 'LIKE', $like);
                            if (ctype_digit($word) && strlen($word) < 10) {
                                $any->orWhere($table . '.id', (int) $word);
                            }
                        });
                    }
                });
            }
        });
    }

    public function category()
    {
        return $this->belongsTo(Category::class,'category_id','infinati_category_id');
    }

    public function order_details()
    {
        return $this->hasMany(OrderDetail::class, 'product_id', 'id');
    }

    public function product_stocks()
    {
        if(currentUser()->hasRole('საბითუმო')){
            return $this->hasMany(ProductStock::class)->where('quantity','>',0)->where('stock_id',693079)->whereHas('stock',function($q){
                return $q->where('is_published',1);
            });
        }
        if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('თანამშრომელი')){
            return $this->hasMany(ProductStock::class)->where('quantity','>',0);
        }
        return $this->hasMany(ProductStock::class)->where('quantity','>',0)->whereHas('stock',function($q){
            return $q->where('is_published',1);
        });
    }

    public function images(): MorphMany
    {
        return $this->morphMany(Image::class, 'imageable')->orderBy('is_main','desc');
    }

    public function files(): MorphMany
    {
        return $this->morphMany(File::class, 'fileable')->orderBy('sort_by','asc');
    }

    public function translations(): MorphMany
    {
        return $this->morphMany(Translation::class, 'translatable');
    }

    public function product_reviews()
    {
        return $this->hasMany(ProductReview::class);
    }

    public function getThumbImage(): Attribute
    {
        $filePath = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/600px-No_image_available.svg.png';
        if($this->img){
            $filePath = asset('/storage/images/thumbnail/'.$this->img);
        }
        return new Attribute(
            get: fn() => $filePath
        );
    }

    public function getImage(): Attribute
    {
        $filePath = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/600px-No_image_available.svg.png';
        if($this->img){
            $filePath = '/storage/images/'.$this->img;
        }
        return new Attribute(
            get: fn() => $filePath
        );
    }

    public function salePrice(): Attribute
    {
        $price = $this->price;
        if($this->is_hot_offer == 0){
            // if(currentUser()->level == 1){
            //     $price = $this->price - ($this->price * 10 / 100);
            // }
            // if(currentUser()->level == 2){
            //     $price = $this->price - ($this->price * 20 / 100);
            // }
            // $price = $this->price - ($this->price * 20 / 100);
            // if($this->sub_category_id == 1031913){
            //     $price = $this->price - ($this->price * 30 / 100);
            // }
            if(currentUser()->parent_user_id){
                $price = $this->price - ($this->price * 10 / 100);
            }

            // if($this->sub_category_id == 1036912){
            //     $price = $this->price - ($this->price * 50 / 100);
            // }
            // if($this->sub_category_id == 1032301){
            //     $price = $this->price - ($this->price * 50 / 100);
            // }
            // if($this->sub_category_id == 1032043){
            //     $price = $this->price - ($this->price * 20 / 100);
            // }
            // if($this->sub_category_id == 1032040){
            //     $price = $this->price - ($this->price * 25 / 100);
            // }
            // if($this->category_id == 1205972){
            //     $price = $this->price - ($this->price * 50 / 100);
            // }
            // $price = $this->price - ($this->price * 33 / 100);
            if($this->category && $this->category->is_sale == 1 && $this->category->sale_percent && $this->category->start_date &&
                $this->category->end_date &&
                now()->between(
                    \Carbon\Carbon::parse($this->category->start_date)->startOfDay(),
                    \Carbon\Carbon::parse($this->category->end_date)->endOfDay()
                )){
                $price = $this->price - ($this->price * $this->category->sale_percent / 100);
            }

            if(currentUser()->hasRole('საბითუმო')){
                $price = $this->price - ($this->price * currentUser()->wholesale_discount / 100);
            }
        }
        else{
            $price = $this->hot_offer_price;
        }

        // 2026-12-18 (cg245): ათასების გამყოფი (მძიმე) აღარ ემატება — "1,169.40" რიცხვი აღარ იყო და 1000 ₾-ზე
        // ძვირი პროდუქტის გვერდი, კალათა და შეკვეთა „სერვერის პრობლემას“ აგდებდა, სიაში კი ფასდაკლება არ ჩანდა.
        return new Attribute(
            get: fn() => number_format((float) $price, 2, '.', '')
        );
    }
}
