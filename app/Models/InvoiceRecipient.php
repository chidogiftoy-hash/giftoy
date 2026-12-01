<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/** ინვოისის მიმღები — კლიენტი კომპანია */
class InvoiceRecipient extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'identification_code', 'legal_address', 'actual_address', 'contact_person', 'phone', 'email', 'note',
    ];

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class, 'recipient_id');
    }

    public function snapshot(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'identification_code' => $this->identification_code,
            'legal_address' => $this->legal_address,
            'actual_address' => $this->actual_address,
            'contact_person' => $this->contact_person,
            'phone' => $this->phone,
            'email' => $this->email,
        ];
    }
}
