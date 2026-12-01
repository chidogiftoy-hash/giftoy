<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DmsCompanyDocument extends Model
{
    protected $fillable = [
        'company_id', 'title', 'description', 'file_path', 'original_filename',
        'file_type', 'file_size', 'expires_at', 'created_by',
    ];

    protected $casts = ['expires_at' => 'date'];

    public function company()
    {
        return $this->belongsTo(DmsCompany::class, 'company_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
