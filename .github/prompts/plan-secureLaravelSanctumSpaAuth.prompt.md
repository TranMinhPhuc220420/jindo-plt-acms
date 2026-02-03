## Plan: Implement Secure Laravel Sanctum SPA Authentication

Implement comprehensive security layer using Laravel Sanctum for cookie-based authentication between the Laravel backend and React frontend, including HTTPS/TLS configuration, CORS hardening, CSRF protection, secure session management, and complete authentication flow with protected routes.

### Steps

1. **Configure Backend Security Foundation**: Uncomment Sanctum middleware in [app/Http/Kernel.php](backend/app/Http/Kernel.php#L40), update [config/cors.php](backend/config/cors.php) to set `supports_credentials: true` and restrict `allowed_origins` to frontend URL, configure session settings in [config/session.php](backend/config/session.php) for cross-origin cookies (`same_site: 'none'`, `secure: true`), add Sanctum guard to [config/auth.php](backend/config/auth.php), and set environment variables (`SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`, `SESSION_SECURE_COOKIE`, `FRONTEND_URL`) in backend `.env`

2. **Build Backend Authentication System**: Create `AuthController` in [backend/app/Http/Controllers](backend/app/Http/Controllers) with `login`, `logout`, `register`, and `user` methods, add authentication routes to [routes/api.php](backend/routes/api.php) including `/sanctum/csrf-cookie` endpoint, implement request validation classes, configure rate limiting middleware for auth endpoints, and add security headers middleware (HSTS, CSP, X-Frame-Options)

3. **Implement Frontend HTTP Client Infrastructure**: Install Axios via `npm install axios` in [frontend](frontend), create API service layer in `frontend/src/services/api.js` with base URL configuration and `withCredentials: true`, implement axios interceptors for CSRF token handling (read `XSRF-TOKEN` cookie and set `X-XSRF-TOKEN` header), create authentication service (`frontend/src/services/auth.js`) with login/logout/register/getCurrentUser methods, and configure environment variables in `frontend/.env` for `VITE_API_URL`

4. **Build Frontend Authentication State Management**: Create `AuthContext` and `AuthProvider` in `frontend/src/contexts/AuthContext.jsx` to manage user state and authentication status, implement `useAuth` custom hook for components, create protected route wrapper component (`ProtectedRoute.jsx`), install and configure React Router (`react-router-dom`) in [frontend/src/main.jsx](frontend/src/main.jsx), initialize CSRF cookie fetch on app mount, and implement login/logout UI components using Ant Design

5. **Implement HTTPS & Production Security Hardening**: Configure HTTPS certificates for local development (mkcert or self-signed), update Vite dev server in [frontend/vite.config.js](frontend/vite.config.js) to use HTTPS, configure Laravel backend to serve over HTTPS (update [backend/config/app.php](backend/config/app.php) `url` to HTTPS), set `SESSION_SECURE_COOKIE=true` and `SESSION_SAME_SITE=none`, implement security headers via middleware, add rate limiting to [routes/api.php](backend/routes/api.php) authentication endpoints, and configure trusted proxies in [app/Http/Middleware/TrustProxies.php](backend/app/Http/Middleware/TrustProxies.php)

6. **Testing, Validation & Documentation**: Test CSRF token flow (cookie retrieval and header submission), validate CORS preflight requests with credentials, verify session cookie attributes (HttpOnly, Secure, SameSite), test authentication flow (register → login → protected routes → logout), implement request/response logging for security audit trail, validate token expiration and refresh, and document API endpoints and authentication flow in README files

### Further Considerations

1. **Session Storage Strategy**: For production, should session driver be changed from `file` to `redis` or `database` in [config/session.php](backend/config/session.php) for better scalability and session sharing across servers?

2. **Token Lifetime & Refresh**: Current Sanctum config uses stateful authentication with sessions. Should we implement additional API token support for mobile apps or keep SPA-only? If API tokens needed, what expiration policy (default is none)?

3. **Multi-Factor Authentication**: Should 2FA be implemented in phase 1 or deferred? If yes, prefer TOTP (Google Authenticator) or SMS-based approach?

4. **HTTPS Certificate Management**: For local development, prefer mkcert (trusted local CA) or accept self-signed certificates? For production deployment, plan for Let's Encrypt, AWS ACM, or commercial certificates?

5. **Error Handling & Security Logging**: Should failed authentication attempts be logged with IP tracking and rate limiting per IP/user, or start with basic throttling? Where should security logs be stored (files, database, external service)?
