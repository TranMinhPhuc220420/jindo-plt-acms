@echo off
@REM Build the frontend assets for production deployment

echo ========================================
echo Building PLT-ACMS Frontend for Production
echo ========================================

cd frontend

echo.
echo [1/3] Installing dependencies...
call npm install

echo.
echo [2/3] Building for production...
@REM This will use .env.production automatically
call npm run build

echo.
echo [3/3] Copying built assets to Laravel public folder...
@REM Clean old assets first (but keep storage symlink and index.php)
if exist "..\backend\public\assets" rmdir /S /Q "..\backend\public\assets"

@REM Copy new assets
xcopy /E /Y /I dist\* ..\backend\public\

cd ..

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
echo Next steps:
echo   1. Ensure backend .env is configured correctly
echo   2. Run: php artisan storage:link (if not done)
echo   3. Run: php artisan config:cache
echo   4. Start server: php artisan serve
echo.