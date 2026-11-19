# Program 4 – Express REST API with JWT and bcrypt (CO5)

## Setup
```bash
cd program4-express-jwt
npm install
```
Copy `.env.example` to `.env`, then set a long random `JWT_SECRET`. Start:
```bash
npm run dev
```
API base URL: `http://localhost:4004`.

## Test endpoints
1. `POST /api/auth/login` JSON: `{"email":"admin@placement.local","password":"ChangeMe123!"}`. Copy returned token.
2. `GET /api/applications` – public list.
3. `POST /api/applications` – protected; JSON student record.
4. `PUT /api/applications/:id` – protected; JSON `{"status":"Shortlisted"}`.
5. `DELETE /api/applications/:id` – protected.
6. `GET /api/admin/dashboard` – protected.

For protected requests add header: `Authorization: Bearer YOUR_TOKEN`.

## Notes
- Demo login is intentionally simple for a classroom demonstration. Change the password and use a persistent user table in a real system.
- The admin password is hashed with bcryptjs. JWT expires in one hour.
- Records are in memory and reset when the server restarts. Program 5 persists them in PostgreSQL.
- Middleware: CORS, JSON parser, logger, validator, token authentication, centralized error handler.
