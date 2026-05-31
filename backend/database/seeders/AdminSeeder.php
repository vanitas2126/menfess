<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Seeder account 1
        User::updateOrCreate(
            ['email' => 'akbar.fickri.028@gmail.com'],
            [
                'name' => 'Admin Akbar',
                'password' => Hash::make('45612378'),
            ]
        );

        // Seeder account 2
        User::updateOrCreate(
            ['email' => 'Khaerunisanayshella@gmail.com'],
            [
                'name' => 'Admin Khaerunisa',
                'password' => Hash::make('00045791'),
            ]
        );

        // Superadmin account
        User::updateOrCreate(
            ['email' => 'superadmin@gmail.com'],
            [
                'name' => 'Superadmin',
                'password' => Hash::make('superadmin123'),
            ]
        );
    }
}
