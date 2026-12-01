<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Blog extends Model
{
    use HasFactory;

    protected $guarded = ['image'];

    public function image(): Attribute
    {
        return new Attribute(
            get: fn() => ($this->img) ? asset('blogs_img/'.$this->img) : asset('/front/img/avatars/13.png')
        );
    }
}
