<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class DocumentCategory extends Model {
 protected $fillable=['name','sort_order','is_active'];
 protected $casts=['is_active'=>'boolean'];
 public function documents(){return $this->hasMany(Document::class,'category_id');}
}
