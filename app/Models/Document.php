<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Document extends Model {
 protected $fillable=['branch_id','category_id','employee_id','title','description','file_path','original_filename','file_type','file_size','expires_at','created_by'];
 protected $casts=['expires_at'=>'date'];
 public function branch(){return $this->belongsTo(Stock::class,'branch_id');}
 public function category(){return $this->belongsTo(DocumentCategory::class,'category_id');}
 public function employee(){return $this->belongsTo(User::class,'employee_id');}
 public function creator(){return $this->belongsTo(User::class,'created_by');}
 public function getIsExpiredAttribute(): bool {return $this->expires_at !== null && $this->expires_at->lt(today());}
}
