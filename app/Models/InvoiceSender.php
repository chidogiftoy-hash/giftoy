<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

/** ინვოისის გამგზავნი — თქვენი კომპანია (შეიძლება რამდენიმე) */
class InvoiceSender extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'identification_code', 'legal_address', 'actual_address', 'phone', 'email', 'website', 'director',
        'bank_accounts', 'vat_payer', 'invoice_prefix', 'logo_path', 'stamp_path', 'footer_note', 'is_default',
    ];

    protected $casts = [
        'bank_accounts' => 'array',
        'vat_payer' => 'boolean',
        'is_default' => 'boolean',
    ];

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class, 'sender_id');
    }

    public function logoUrl(): ?string
    {
        return $this->logo_path ? Storage::disk(config('invoices.disk', 'public'))->url($this->logo_path) : null;
    }

    public function stampUrl(): ?string
    {
        return $this->stamp_path ? Storage::disk(config('invoices.disk', 'public'))->url($this->stamp_path) : null;
    }

    /** ინვოისზე ჩასაწერი მონაცემები (გამოწერის მომენტის ასლი) */
    public function snapshot(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'identification_code' => $this->identification_code,
            'legal_address' => $this->legal_address,
            'actual_address' => $this->actual_address,
            'phone' => $this->phone,
            'email' => $this->email,
            'website' => $this->website,
            'director' => $this->director,
            'bank_accounts' => array_values($this->bank_accounts ?? []),
            'vat_payer' => (bool) $this->vat_payer,
            'logo_path' => $this->logo_path,
            'stamp_path' => $this->stamp_path,
            'footer_note' => $this->footer_note,
        ];
    }
}
