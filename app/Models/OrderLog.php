<?php

namespace App\Models;

use App\Enums\OrderStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Casts\Attribute;

class OrderLog extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function orderStatus(): Attribute
    {
        return new Attribute(
            get: fn() => '<span class="'.$this->order_status_color.'">'.OrderStatus::getData($this->status).'</span>'
        );
    }

    public function orderStatusColor(): Attribute
    {
        return new Attribute(
            get: fn() => OrderStatus::getData($this->status,'color')
        );
    }
}
