<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Image extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected $appends = [
        'image_url'
    ];

    public function imageable()
    {
        return $this->morphTo();
    }

    public function imageUrl(): Attribute
    {
        $filePath = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/600px-No_image_available.svg.png';
        if($this->url){
            $filePath = asset($this->url);
        }
        return new Attribute(
            get: fn() => $filePath
        );
    }
}
