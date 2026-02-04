<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\MetadataController;
use App\Http\Controllers\SchoolController;
use App\Http\Controllers\SchoolClassController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\AcademicContextController;
use App\Http\Controllers\ProfileController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// =============================================
// PUBLIC ROUTES (No authentication required)
// =============================================

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->name('auth.register');
    Route::post('/login', [AuthController::class, 'login'])->name('auth.login');
});

// =============================================
// PROTECTED ROUTES (Require authentication)
// =============================================

Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])->name('auth.logout');
        Route::get('/user', [AuthController::class, 'user'])->name('auth.user');
    });

    // User info (legacy endpoint)
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // =============================================
    // METADATA ROUTES (For dropdowns/filters)
    // =============================================
    Route::prefix('metadata')->group(function () {
        Route::get('/all', [MetadataController::class, 'all'])->name('metadata.all');
        Route::get('/schools', [MetadataController::class, 'schools'])->name('metadata.schools');
        Route::get('/classes', [MetadataController::class, 'classes'])->name('metadata.classes');
        Route::get('/subjects', [MetadataController::class, 'subjects'])->name('metadata.subjects');
        Route::get('/academic-contexts', [MetadataController::class, 'academicContexts'])->name('metadata.academicContexts');
        Route::get('/document-types', [MetadataController::class, 'documentTypes'])->name('metadata.documentTypes');
    });

    // =============================================
    // DOCUMENT ROUTES (CRUD)
    // =============================================
    Route::prefix('documents')->group(function () {
        Route::get('/', [DocumentController::class, 'index'])->name('documents.index');
        Route::post('/', [DocumentController::class, 'store'])->name('documents.store');
        Route::get('/statistics', [DocumentController::class, 'statistics'])->name('documents.statistics');
        Route::get('/{document}', [DocumentController::class, 'show'])->name('documents.show');
        Route::put('/{document}', [DocumentController::class, 'update'])->name('documents.update'); // POST for file upload
        Route::delete('/{document}', [DocumentController::class, 'destroy'])->name('documents.destroy');
        Route::get('/{document}/download', [DocumentController::class, 'download'])->name('documents.download');
        Route::get('/{document}/preview', [DocumentController::class, 'preview'])->name('documents.preview');
        Route::get('/{document}/preview-info', [DocumentController::class, 'previewInfo'])->name('documents.previewInfo');
        Route::post('/{id}/restore', [DocumentController::class, 'restore'])->name('documents.restore');
        Route::delete('/{id}/force', [DocumentController::class, 'forceDestroy'])->name('documents.forceDestroy');
    });

    // =============================================
    // MASTER DATA MANAGEMENT ROUTES (Admin CRUD)
    // =============================================
    
    // Schools Management
    Route::prefix('schools')->group(function () {
        Route::get('/', [SchoolController::class, 'index'])->name('schools.index');
        Route::get('/all', [SchoolController::class, 'all'])->name('schools.all');
        Route::post('/', [SchoolController::class, 'store'])->name('schools.store');
        Route::get('/{school}', [SchoolController::class, 'show'])->name('schools.show');
        Route::put('/{school}', [SchoolController::class, 'update'])->name('schools.update');
        Route::delete('/{school}', [SchoolController::class, 'destroy'])->name('schools.destroy');
    });

    // Classes Management
    Route::prefix('classes')->group(function () {
        Route::get('/', [SchoolClassController::class, 'index'])->name('classes.index');
        Route::get('/all', [SchoolClassController::class, 'all'])->name('classes.all');
        Route::post('/', [SchoolClassController::class, 'store'])->name('classes.store');
        Route::get('/{class}', [SchoolClassController::class, 'show'])->name('classes.show');
        Route::put('/{class}', [SchoolClassController::class, 'update'])->name('classes.update');
        Route::delete('/{class}', [SchoolClassController::class, 'destroy'])->name('classes.destroy');
    });

    // Subjects Management
    Route::prefix('subjects')->group(function () {
        Route::get('/', [SubjectController::class, 'index'])->name('subjects.index');
        Route::get('/all', [SubjectController::class, 'all'])->name('subjects.all');
        Route::post('/', [SubjectController::class, 'store'])->name('subjects.store');
        Route::get('/{subject}', [SubjectController::class, 'show'])->name('subjects.show');
        Route::put('/{subject}', [SubjectController::class, 'update'])->name('subjects.update');
        Route::delete('/{subject}', [SubjectController::class, 'destroy'])->name('subjects.destroy');
    });

    // Academic Contexts Management
    Route::prefix('academic-contexts')->group(function () {
        Route::get('/', [AcademicContextController::class, 'index'])->name('academic-contexts.index');
        Route::get('/all', [AcademicContextController::class, 'all'])->name('academic-contexts.all');
        Route::get('/years', [AcademicContextController::class, 'years'])->name('academic-contexts.years');
        Route::get('/levels', [AcademicContextController::class, 'levels'])->name('academic-contexts.levels');
        Route::post('/', [AcademicContextController::class, 'store'])->name('academic-contexts.store');
        Route::get('/{context}', [AcademicContextController::class, 'show'])->name('academic-contexts.show');
        Route::put('/{context}', [AcademicContextController::class, 'update'])->name('academic-contexts.update');
        Route::delete('/{context}', [AcademicContextController::class, 'destroy'])->name('academic-contexts.destroy');
    });

    // =============================================
    // USER PROFILE ROUTES
    // =============================================
    Route::prefix('profile')->group(function () {
        Route::get('/', [ProfileController::class, 'show'])->name('profile.show');
        Route::put('/', [ProfileController::class, 'updateProfile'])->name('profile.update');
        Route::put('/password', [ProfileController::class, 'updatePassword'])->name('profile.password');
        Route::delete('/', [ProfileController::class, 'destroy'])->name('profile.destroy');
    });
});
