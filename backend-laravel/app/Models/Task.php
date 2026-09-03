<?php
// app/Models/Task.php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = [
        'project_id','user_id','title','description',
        'status','priority','due_date'
    ];

    protected $casts = ['due_date' => 'date'];

    public function user()    { return $this->belongsTo(User::class); }
    public function project() { return $this->belongsTo(Project::class); }
}
