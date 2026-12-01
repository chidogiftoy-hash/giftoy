<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class File extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function fileable()
    {
        return $this->morphTo();
    }

    public function translations()
    {
        return $this->morphMany(Translation::class, 'translatable');
    }

    public function translatedTitle(): Attribute
    {
        $locale = app()->getLocale();
        $translation = $this->translations()->where('locale', $locale)->where('content->title', '!=', null)->first();
        return new Attribute(
            get: fn() => $translation ? $translation->content['title'] : ''
        );
    }
}