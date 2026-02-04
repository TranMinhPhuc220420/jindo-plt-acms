cd backend

@REM Clear all before starting the server
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

php artisan serve

cd ..