<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\File;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

// SPA Catch-all route
// Excludes: api/*, sanctum/*, storage/*, and static assets
Route::get('/{any?}', function () {
    $indexPath = public_path('index.html');
    
    if (!File::exists($indexPath)) {
        abort(404, 'Frontend not built. Run: npm run build in frontend folder.');
    }
    
    return File::get($indexPath);
})->where('any', '^(?!api|sanctum|storage|build|assets).*$');
