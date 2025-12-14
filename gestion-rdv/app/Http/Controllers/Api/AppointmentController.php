<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        $appointments = $request->user()->appointments()
            ->orderBy('appointment_date', 'asc')
            ->get();

        return response()->json($appointments);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'appointment_date' => 'required|date|after:now',
            'notes' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $appointment = Appointment::create([
            'user_id' => $request->user()->id,
            'appointment_date' => $request->appointment_date,
            'notes' => $request->notes,
            'status' => 'pending',
        ]);

        return response()->json([
            'appointment' => $appointment,
            'message' => 'Rendez-vous créé avec succès'
        ], 201);
    }

    public function show(Request $request, $id)
    {
        $appointment = $request->user()->appointments()->findOrFail($id);
        return response()->json($appointment);
    }

    public function update(Request $request, $id)
    {
        $appointment = $request->user()->appointments()->findOrFail($id);

        if ($request->has('status') && $request->status === 'cancelled') {
            $appointment->update(['status' => 'cancelled']);
            return response()->json(['message' => 'Rendez-vous annulé avec succès']);
        }

        return response()->json(['message' => 'Action non autorisée'], 403);
    }

    public function destroy(Request $request, $id)
    {
        $appointment = $request->user()->appointments()->findOrFail($id);

        if ($appointment->appointment_date > now()) {
            $appointment->delete();
            return response()->json(['message' => 'Rendez-vous supprimé avec succès']);
        }

        return response()->json(['message' => 'Impossible de supprimer un rendez-vous passé'], 403);
    }
}