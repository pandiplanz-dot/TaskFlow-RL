<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\Project;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TaskController extends Controller
{
    // GET /api/tasks?project_id=&status=&priority=
    public function index(Request $request)
    {
        $query = Task::with('project:id,name,color')
            ->where('user_id', auth()->id());

        if ($request->project_id) {
            $query->where('project_id', $request->project_id);
        }
        if ($request->status) {
            $query->where('status', $request->status);
        }
        if ($request->priority) {
            $query->where('priority', $request->priority);
        }

        $tasks = $query->orderBy('due_date')->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data'    => $tasks
        ]);
    }

    // GET /api/tasks/stats
    public function stats()
    {
        $userId = auth()->id();

        $stats = Task::where('user_id', $userId)->selectRaw("
            COUNT(*)                                          AS total,
            SUM(status = 'todo')                             AS todo,
            SUM(status = 'in_progress')                      AS in_progress,
            SUM(status = 'done')                             AS done,
            SUM(priority = 'high' AND status != 'done')      AS high_priority_pending,
            SUM(due_date < CURDATE() AND status != 'done')   AS overdue
        ")->first();

        return response()->json([
            'success' => true,
            'data'    => $stats
        ]);
    }

    // GET /api/tasks/{id}
    public function show($id)
    {
        $task = Task::with('project:id,name,color')
            ->where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data'    => $task
        ]);
    }

    // POST /api/tasks
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'project_id'  => 'required|integer|exists:projects,id',
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
            'status'      => 'in:todo,in_progress,done',
            'priority'    => 'in:low,medium,high',
            'due_date'    => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first()
            ], 422);
        }

        // Verify project belongs to user
        $project = Project::where('id', $request->project_id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $task = Task::create([
            'project_id'  => $request->project_id,
            'user_id'     => auth()->id(),
            'title'       => $request->title,
            'description' => $request->description,
            'status'      => $request->status ?? 'todo',
            'priority'    => $request->priority ?? 'medium',
            'due_date'    => $request->due_date,
        ]);

        // Create notification
        Notification::create([
            'user_id' => auth()->id(),
            'type'    => 'task_created',
            'title'   => 'New Task Created 📝',
            'message' => 'You created a new task: "' . $task->title . '"',
            'link'    => '/dashboard',
        ]);

        return response()->json([
            'success' => true,
            'data'    => $task->load('project:id,name,color'),
            'message' => 'Task created.'
        ], 201);
    }

    // PUT /api/tasks/{id}
    public function update(Request $request, $id)
    {
        $task = Task::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $validator = Validator::make($request->all(), [
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
            'status'      => 'in:todo,in_progress,done',
            'priority'    => 'in:low,medium,high',
            'due_date'    => 'nullable|date',
            'project_id'  => 'required|integer|exists:projects,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first()
            ], 422);
        }

        $task->update($request->only([
            'title', 'description', 'status', 'priority', 'due_date', 'project_id'
        ]));

        return response()->json([
            'success' => true,
            'data'    => $task->fresh('project:id,name,color'),
            'message' => 'Task updated.'
        ]);
    }

    // PATCH /api/tasks/{id}/status
    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:todo,in_progress,done',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first()
            ], 422);
        }

        $task = Task::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $task->update(['status' => $request->status]);

        // Notification when task completed
        if ($request->status === 'done') {
            Notification::create([
                'user_id' => auth()->id(),
                'type'    => 'task_completed',
                'title'   => 'Task Completed ✅',
                'message' => 'You completed: "' . $task->title . '"',
                'link'    => '/dashboard',
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Task status updated to ' . $request->status . '.'
        ]);
    }

    // DELETE /api/tasks/{id}
    public function destroy($id)
    {
        $task = Task::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $task->delete();

        return response()->json([
            'success' => true,
            'message' => 'Task deleted.'
        ]);
    }
}
