<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use SoftDeletes;

    public const STATUSES = [
        'draft' => 'მონახაზი',
        'issued' => 'გაგზავნილი',
        'paid' => 'გადახდილი',
        'cancelled' => 'გაუქმებული',
    ];

    public const STATUS_BADGES = [
        'draft' => 'secondary',
        'issued' => 'primary',
        'paid' => 'success',
        'cancelled' => 'danger',
    ];

    protected $fillable = [
        'number', 'sender_id', 'recipient_id', 'year', 'sequence', 'issue_date', 'due_date', 'currency', 'vat_rate',
        'prices_include_vat', 'status', 'subtotal', 'vat_amount', 'total', 'notes', 'sender_snapshot',
        'recipient_snapshot', 'paid_at', 'created_by',
    ];

    protected $casts = [
        'issue_date' => 'date',
        'due_date' => 'date',
        'paid_at' => 'datetime',
        'vat_rate' => 'decimal:2',
        'subtotal' => 'decimal:2',
        'vat_amount' => 'decimal:2',
        'total' => 'decimal:2',
        'prices_include_vat' => 'boolean',
        'sender_snapshot' => 'array',
        'recipient_snapshot' => 'array',
    ];

    public function sender(): BelongsTo
    {
        return $this->belongsTo(InvoiceSender::class, 'sender_id')->withTrashed();
    }

    public function recipient(): BelongsTo
    {
        return $this->belongsTo(InvoiceRecipient::class, 'recipient_id')->withTrashed();
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class)->orderBy('position');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** რედაქტირება შეიძლება მხოლოდ მონახაზზე და გაგზავნილზე */
    public function isEditable(): bool
    {
        return in_array($this->status, ['draft', 'issued'], true);
    }

    public function statusLabel(): string
    {
        return self::STATUSES[$this->status] ?? $this->status;
    }

    public function statusBadge(): string
    {
        return self::STATUS_BADGES[$this->status] ?? 'secondary';
    }

    public function currencySymbol(): string
    {
        return config('invoices.currencies.' . $this->currency . '.symbol', $this->currency);
    }

    public function isOverdue(): bool
    {
        return $this->status === 'issued' && $this->due_date && $this->due_date->isPast() && !$this->due_date->isToday();
    }
}
