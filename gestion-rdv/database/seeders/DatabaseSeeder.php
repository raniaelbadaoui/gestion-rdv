<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Appointment;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Créer admin
        User::factory()->admin()->create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        // Créer 5 utilisateurs normaux
        $users = User::factory(5)->create();

        // Créer des rendez-vous
        foreach ($users as $user) {
            Appointment::factory(rand(2, 5))->create([
                'user_id' => $user->id,
            ]);
        }

        // Créer quelques rendez-vous supplémentaires
        Appointment::factory(3)->create(['status' => 'pending']);
        Appointment::factory(2)->create(['status' => 'confirmed']);
        Appointment::factory(1)->create(['status' => 'cancelled']);
    }
}