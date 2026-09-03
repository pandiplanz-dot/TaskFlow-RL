<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ProjectController extends Controller
{
    // GET /api/projects
    public function index()
    {
        $projects = Project::where('user_id', auth()->id())
            ->withCount(['tasks', 'tasks as completed_tasks_count' => function ($q) {
                $q->where('status', 'done');
            }])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data'    => $projects
        ]);
    }

    // GET /api/projects/{id}
    public function show($id)
    {
        $project = Project::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data'    => $project
        ]);
    }

    // POST /api/projects
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'        => 'required|string|max:150',
            'description' => 'nullable|string',
            'color'       => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first()
            ], 422);
        }

        $project = Project::create([
            'user_id'     => auth()->id(),
            'name'        => $request->name,
            'description' => $request->description,
            'color'       => $request->color ?? '#1A56DB',
        ]);

        // Create notification
        Notification::create([
            'user_id' => auth()->id(),
            'type'    => 'project_created',
            'title'   => 'New Project Created 📁',
            'message' => 'You created a new project: "' . $project->name . '"',
            'link'    => '/projects',
        ]);

        return response()->json([
            'success' => true,
            'data'    => $project,
            'message' => 'Project created.'
        ], 201);
    }

    // PUT /api/projects/{id}
    public function update(Request $request, $id)
    {
        $project = Project::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $validator = Validator::make($request->all(), [
            'name'        => 'required|string|max:150',
            'description' => 'nullable|string',
            'color'       => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first()
            ], 422);
        }

        $project->update($request->only(['name', 'description', 'color']));

        return response()->json([
            'success' => true,
            'data'    => $project,
            'message' => 'Project updated.'
        ]);
    }

    // DELETE /api/projects/{id}
    public function destroy($id)
    {
        $project = Project::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $project->delete();

        return response()->json([
            'success' => true,
            'message' => 'Project deleted.'
        ]);
    }
}
