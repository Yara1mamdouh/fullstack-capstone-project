Login API Test

Command:
curl -i -X POST http://localhost:3060/api/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"login.test@example.com","password":"Test@123456"}'

Output:
HTTP/1.1 200 OK
{
  "userName": "Test User",
  "userEmail": "login.test@example.com"
}
