<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Order extends Model
{
    use HasFactory,LogsActivity;

    protected $guarded = [];

    protected $appends = [
        'order_status',
        'formatted_order_date',
        'formatted_order_status',
        'total_price',
        'formatted_payment_status'
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly([
                'user_id',
                'stock_id',
                'admin_id',
                'admin_stock_id',
                'order_number',
                'tracking_code',
                'shipping_address',
                'shipping_charge',
                'order_type',
                'payment_method',
                'card_payment_method',
                'payment_status',
                'status',
                'video',
                'ordered_at'
            ]);
        // Chain fluent methods for configuration options
    }

    public function order_details(): HasMany
    {
        return $this->hasMany(OrderDetail::class)->with('product');
    }

    public function order_logs(): HasMany
    {
        return $this->hasMany(OrderLog::class);
    }

    public function user(){
        return $this->belongsTo(User::class);
    }

    public function poll(){
        return $this->belongsTo(Poll::class,'id','order_id');
    }

    public function admin(){
        return $this->belongsTo(User::class);
    }

    public function admin_stock(){
        return $this->belongsTo(Stock::class);
    }

    public function stock(){
        return $this->belongsTo(Stock::class);
    }

    public function formattedOrderDate(): Attribute
    {
        $date = Carbon::parse($this->created_at)->format('d.m.Y H:i');
        if($this->ordered_at){
            $date = Carbon::parse($this->ordered_at)->format('d.m.Y H:i');
        }
        return new Attribute(
            get: fn() => $date
        );
    }

    public function formattedOrderType(): Attribute
    {
        return new Attribute(
            get: fn() => ($this->order_type == 1) ? 'მიწოდების სერვისი' : 'ადგილიდან გატანა'
        );
    }

    public function totalPrice(): Attribute
    {
        return new Attribute(
            get: fn() => $this->order_details->sum('total_price') + $this->shipping_charge
        );
    }

    public function formattedPaymentStatus(): Attribute
    {
        return new Attribute(
            get: fn() => PaymentStatus::getData($this->payment_status)
        );
    }

    public function formattedPaymentStatusColor(): Attribute
    {
        return new Attribute(
            get: fn() => PaymentStatus::getData($this->payment_status,'color')
        );
    }

    public function orderStatus(): Attribute
    {
        return new Attribute(
            get: fn() => '<span class="'.$this->order_status_color.'">'.OrderStatus::getData($this->status).'</span>'
        );
    }

    public function formattedOrderStatus(): Attribute
    {
        return new Attribute(
            get: fn() => OrderStatus::getData($this->status)
        );
    }

    public function orderStatusColor(): Attribute
    {
        return new Attribute(
            get: fn() => OrderStatus::getData($this->status,'color')
        );
    }
}
