<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function subcategories()
    {
        return $this->hasMany(Category::class, 'parent_id','infinati_category_id')->orderBy('title');
    }

    public function allSubcategories()
    {
        return $this->subcategories()->with('allSubcategories');
    }

    public function sub_categories(){
        return $this->hasMany(SubCategory::class,'infinati_category_id','infinati_category_id');
    }

    public function products(){
        return $this->hasMany(Product::class,'category_id','infinati_category_id')->whereNotNull('img');
    }

    public function limit_products(){
        return $this->hasMany(Product::class,'category_id','infinati_category_id')->whereHas('product_stocks', function ($query) {
            $query->where('quantity', '>', 0);
        })->whereNotNull('img');
    }
}
