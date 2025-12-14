<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function getAllAppointments(Request $request)
    {
        $appointments = Appointment::with('user:id,name,email')
            ->orderBy('appointment_date', 'desc')
            ->paginate(10);

        return response()->json($appointments);
    }

    public function updateAppointmentStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:confirmed,rejected,cancelled',
        ]);

        $appointment = Appointment::findOrFail($id);
        $appointment->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Statut du rendez-vous mis à jour',
            'appointment' => $appointment
        ]);
    }

    public function getAllUsers(Request $request)
    {
        $users = User::withCount('appointments')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json($users);
    }

    public function getUserAppointments($userId)
    {
        $appointments = Appointment::where('user_id', $userId)
            ->with('user:id,name')
            ->orderBy('appointment_date', 'desc')
            ->get();

        return response()->json($appointments);
    }

    public function getStats()
    {
        $stats = [
            'total_users' => User::count(),
            'total_appointments' => Appointment::count(),
            'pending_appointments' => Appointment::pending()->count(),
            'confirmed_appointments' => Appointment::confirmed()->count(),
            'cancelled_appointments' => Appointment::cancelled()->count(),
            'upcoming_appointments' => Appointment::upcoming()->count(),
        ];

        return response()->json($stats);
    }
}