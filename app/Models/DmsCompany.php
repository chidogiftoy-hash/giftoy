<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DmsCompany extends Model
{
    protected $fillable = [
        'name', 'identification_code', 'contact_person', 'phone', 'email',
        'address', 'notes', 'is_active', 'sort_order',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function documents()
    {
        return $this->hasMany(DmsCompanyDocument::class, 'company_id');
    }
}
