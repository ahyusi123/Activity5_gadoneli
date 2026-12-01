```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('addresses', function (Blueprint $table) {
            // ADDED: Connect address to a user
            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            // ADDED: Address details
            $table->string('street_address');
            $table->string('city');
            $table->string('state');
            $table->string('zip');
        });
    }

    public function down(): void
    {
        Schema::table('addresses', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropColumn([
                'user_id',
                'street_address',
                'city',
                'state',
                'zip',
            ]);
        });
    }
};