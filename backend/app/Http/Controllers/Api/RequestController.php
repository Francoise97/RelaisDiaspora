<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use App\Models\ServiceRequest;
use Illuminate\Http\Request;

class RequestController extends Controller
{
    public function index(Request $request)
    {
        $query = ServiceRequest::query();
        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }
        return response()->json(['data' => $query->latest()->paginate(20)]);
    }

    public function store(Request $request)
    {
        abort_unless($request->user()->role === 'client', 403);
        $data = $request->validate([
            'type' => ['required', 'in:course,service,maison,construction'],
            'title' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:5000'],
            'budget_cap' => ['nullable', 'integer', 'min:0'],
            'details' => ['nullable', 'array'],
            'location' => ['nullable', 'string', 'max:255'],
            'deadline' => ['nullable', 'date'],
        ]);
        $data['client_id'] = $request->user()->id;
        return response()->json(['data' => ServiceRequest::create($data)], 201);
    }

    public function show(ServiceRequest $request)
    {
        return response()->json(['data' => $request]);
    }

    public function offer(Request $http, ServiceRequest $request)
    {
        $user = $http->user();
        abort_unless($user->role === 'intervenant' && $user->status === 'active', 403);
        $data = $http->validate([
            'price' => ['required', 'integer', 'min:1'],
            'delay_hours' => ['required', 'integer', 'min:1', 'max:720'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);
        $offer = Offer::create([
            ...$data,
            'request_id' => $request->id,
            'intervenant_id' => $user->id,
        ]);
        return response()->json(['data' => $offer], 201);
    }
}
