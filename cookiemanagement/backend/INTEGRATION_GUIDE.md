# Frontend-Backend Integration Guide

This guide explains how to run and test the integrated cookie management application.

## Prerequisites

- Java 17 or higher
- Maven 3.6 or higher
- Node.js 16 or higher
- MySQL database

## Database Setup

1. Create a MySQL database named `cookie`:
```sql
CREATE DATABASE cookie;
```

2. Update database credentials in `src/main/resources/application.properties` if needed:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/cookie
spring.datasource.username=root
spring.datasource.password=root
```

## Backend Setup

1. Navigate to the project root directory
2. Start the Spring Boot backend:
```bash
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

## Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## Integration Features

### CORS Configuration
- Backend is configured to accept requests from `http://localhost:3000`
- All API endpoints are prefixed with `/api`

### API Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/admin/register` - Admin registration

#### Cookies Management
- `GET /api/cookies` - Get all cookies
- `GET /api/cookies/{id}` - Get cookie by ID
- `POST /api/cookies` - Create new cookie (Admin only)
- `PUT /api/cookies/{id}` - Update cookie (Admin only)
- `DELETE /api/cookies/{id}` - Delete cookie (Admin only)

### Data Mapping

The application includes DTOs and mappers to ensure proper data transformation between frontend and backend:

- `CookieDto` - Frontend-compatible cookie data structure
- `LoginResponse` - Standardized authentication response
- `CookieMapper` - Converts between `CookieEntity` and `CookieDto`

## Testing the Integration

1. Run the integration test script:
```bash
# Windows
.\test_integration.ps1

# Linux/Mac
chmod +x test_integration.sh
./test_integration.sh
```

2. Open the application in your browser at `http://localhost:3000`

3. Test the following features:
   - User registration and login
   - Cookie listing and management
   - Admin-only operations (create, update, delete cookies)

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure the backend is running on port 8080 and frontend on port 3000
2. **Database Connection**: Verify MySQL is running and the database exists
3. **Authentication Issues**: Check that user roles are properly configured

### Logs

- Backend logs: Check console output when running `mvn spring-boot:run`
- Frontend logs: Check browser developer console
- Network requests: Use browser Network tab to inspect API calls

## Development Notes

- The frontend includes fallback mock data when the backend is unavailable
- All API calls include proper error handling and user feedback
- JWT tokens are stored in localStorage for authentication persistence
- The application supports both admin and regular user roles
