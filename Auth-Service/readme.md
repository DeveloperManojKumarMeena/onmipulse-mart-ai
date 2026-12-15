
# 🔐 Auth Service | Onmipulse Mart AI

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)

## 📖 Overview

The Auth Service is a dedicated authentication microservice of **Onmipulse Mart AI**, an AI-powered e-commerce platform designed for customers and sellers.

This service is responsible for managing user identities, account registration, login, authentication, profile retrieval, and session invalidation.

It uses JWT-based authentication, bcrypt password hashing, HTTP-only cookies, and Redis-based token blacklisting to provide a centralized authentication mechanism for the e-commerce platform.

---

## ✨ Key Features

- User and seller account registration.
- Login using username or email.
- Duplicate account detection.
- Password hashing using bcrypt.
- JWT-based stateless authentication.
- Secure HTTP-only cookie management.
- Redis-based JWT token blacklisting.
- Protected user profile endpoint.
- Token expiration and revocation handling.
- Request validation using Express Validator.
- MongoDB integration using Mongoose.
- User address schema support.
- Jest and Supertest testing setup.
- Modular microservice architecture.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime environment |
| Express.js | REST API development |
| MongoDB | User data storage |
| Mongoose | MongoDB object data modeling |
| Redis | Revoked token management |
| ioredis | Redis client |
| JSON Web Token | Authentication and token verification |
| bcrypt | Password hashing and verification |
| Express Validator | Request body validation |
| Cookie Parser | HTTP cookie parsing |
| dotenv | Environment variable management |
| Jest | Automated testing framework |
| Supertest | HTTP API testing |
| Nodemon | Development server auto-restart |

---

## 📂 Core Project Structure

```text
Auth-Service/
│
├── src/
│   ├── controller/
│   │   └── auth.register.controller.js
│   │
│   ├── db/
│   │   ├── db.js
│   │   └── redis.js
│   │
│   ├── middleware/
│   │   ├── auth.validator.js
│   │   └── authMiddleware.js
│   │
│   ├── model/
│   │   └── user.model.js
│   │
│   ├── routes/
│   │   └── auth.routes.js
│   │
│   └── app.js
│
├── server.js
├── package.json
├── .env                 # Create locally
└── README.md
```

---

## 🏗️ Service Architecture

```mermaid
flowchart TD
    A[Client Application] --> B[Express Server]
    B --> C[Authentication Routes]

    C --> D[Registration Validation]
    D --> E[Authentication Controller]

    C --> E
    C --> F[Authentication Middleware]
    F --> E

    E --> G[MongoDB]
    E --> H[bcrypt]
    E --> I[JWT Generation]
    E --> J[Redis Token Blacklist]

    F --> K[JWT Verification]
    F --> J

    I --> L[HTTP-only Cookie]
    L --> A
```

### Architecture Responsibilities

| Layer | Responsibility |
|-------|----------------|
| Routes | Defines authentication API endpoints |
| Controllers | Handles authentication business logic |
| Middleware | Validates requests and authenticates users |
| Models | Defines MongoDB user and address schemas |
| Database | Manages MongoDB and Redis connections |
| Application | Configures Express and middleware |
| Server | Initializes the HTTP server |

---

## ⚙️ Installation and Setup

### 1. Prerequisites

Make sure the following tools and services are available:

- Node.js
- npm
- Git
- MongoDB instance
- Redis instance
- Postman or any REST API client

### 2. Clone the Repository

```bash
git clone https://github.com/DeveloperManojKumarMeena/onmipulse-mart-ai.git
```

### 3. Navigate to the Auth Service

```bash
cd onmipulse-mart-ai/Auth-Service
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the Auth-Service directory.

```env
mongodburi=mongodb://127.0.0.1:27017/onmipulse-auth

JWT_SECRET=replace_with_a_long_random_secret

REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=
```

| Variable | Description |
|----------|-------------|
| mongodburi | MongoDB connection URI |
| JWT_SECRET | Secret key used to sign and verify JWT tokens |
| REDIS_HOST | Redis server hostname |
| REDIS_PORT | Redis server port |
| REDIS_PASSWORD | Redis authentication password, if required |

> Never commit your `.env` file or expose database credentials and JWT secrets in a public repository.

### 6. Start the Development Server

```bash
npm run dev
```

Alternatively, start the server directly:

```bash
node server.js
```

The Auth Service runs on:

```text
http://localhost:3000
```

---

## 📡 API Documentation

### Base URL

```text
http://localhost:3000/api/auth
```

### API Endpoints

| Method | Endpoint | Authentication | Description |
|--------|----------|----------------|-------------|
| POST | /register | No | Register a new account |
| POST | /login | No | Authenticate an existing user |
| GET | /me | Yes | Retrieve authenticated user profile |
| GET | /logout | No middleware | Revoke the cookie token and log out |

---

## 1. Register User

Creates a new customer or seller account.

### Endpoint

```http
POST /api/auth/register
```

### Request Headers

```http
Content-Type: application/json
```

### Request Body

```json
{
  "userName": "john_doe",
  "email": "john@example.com",
  "password": "John@12345",
  "fullName": {
    "firstName": "John",
    "lastName": "Doe"
  },
  "role": "user"
}
```

### Supported Roles

| Role | Description |
|------|-------------|
| user | Customer account |
| seller | Seller account |

The default role is `user`.

### Registration Validation

| Field | Validation Rule |
|-------|-----------------|
| userName | String with at least 3 characters |
| email | Valid email address |
| password | Minimum 6 characters |
| fullName.firstName | Required non-empty string |
| fullName.lastName | Required non-empty string |
| role | Must match the Mongoose role enum |

### Registration Workflow

1. Validate incoming request data.
2. Check whether the username or email already exists.
3. Hash the password using bcrypt with 10 salt rounds.
4. Create a new user document in MongoDB.
5. Generate a JWT with a validity of 24 hours.
6. Store the token in a secure HTTP-only cookie.
7. Return the registered user details.

### Successful Response

**Status Code:** `201 Created`

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "675a1234567890abcdef1234",
    "userName": "john_doe",
    "email": "john@example.com",
    "fullName": {
      "firstName": "John",
      "lastName": "Doe"
    },
    "role": "user"
  }
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 201 | User registered successfully |
| 400 | Request validation failed |
| 409 | Username or email already exists |
| 500 | Internal server error |

---

## 2. Login User

Authenticates an existing user using their username or email and password.

### Endpoint

```http
POST /api/auth/login
```

### Request Body — Email Login

```json
{
  "email": "john@example.com",
  "password": "John@12345"
}
```

### Request Body — Username Login

```json
{
  "userName": "john_doe",
  "password": "John@12345"
}
```

### Login Workflow

1. Find the user using their username or email.
2. Explicitly retrieve the stored password hash.
3. Compare the provided password with the stored hash.
4. Generate a JWT after successful authentication.
5. Set the authentication cookie.
6. Return the authenticated user information.

### Successful Response

**Status Code:** `200 OK`

```json
{
  "success": true,
  "message": "user Login successfully",
  "user": {
    "_id": "675a1234567890abcdef1234",
    "userName": "john_doe",
    "email": "john@example.com",
    "password": null,
    "fullName": {
      "firstName": "John",
      "lastName": "Doe"
    },
    "role": "user",
    "address": [],
    "__v": 0
  }
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Login successful |
| 401 | Invalid password |
| 404 | User not found |

---

## 3. Get Authenticated User Profile

Retrieves the profile information of the currently authenticated user.

### Endpoint

```http
GET /api/auth/me
```

### Authentication

The request must contain a valid authentication cookie.

```http
Cookie: token=<your-jwt-token>
```

The authentication middleware verifies the JWT and checks whether the token has been revoked before allowing access.

### Successful Response

**Status Code:** `201 Created`

```json
{
  "Message": "user Info Fetch Success",
  "userInfo": {
    "_id": "675a1234567890abcdef1234",
    "userName": "john_doe",
    "email": "john@example.com",
    "fullName": {
      "firstName": "John",
      "lastName": "Doe"
    },
    "role": "user",
    "address": [],
    "__v": 0
  }
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 201 | User profile retrieved successfully |
| 401 | Missing authentication token |
| 401 | Invalid authentication token |
| 401 | Expired authentication token |
| 401 | Revoked authentication token |
| 500 | Internal authentication error |

> The current implementation returns HTTP 201 for profile retrieval. HTTP 200 is recommended for a successful GET request.

---

## 4. Logout User

Logs out the user by clearing the authentication cookie and adding the JWT to a Redis blacklist when a token is present.

### Endpoint

```http
GET /api/auth/logout
```

### Request Cookie

```http
Cookie: token=<your-jwt-token>
```

### Logout Workflow

1. Extract the JWT from the request cookie.
2. Store the token in the Redis blacklist.
3. Set the blacklist expiration to 24 hours.
4. Clear the authentication cookie.
5. Return the logout confirmation.

### Successful Response

**Status Code:** `200 OK`

```json
{
  "message": "Logged out successfully"
}
```

A blacklisted token is rejected by the authentication middleware even if its original expiration time has not been reached.

---

## 🔑 JWT Authentication

The Auth Service uses JSON Web Tokens to maintain authenticated sessions.

### JWT Payload Structure

```json
{
  "id": "675a1234567890abcdef1234",
  "userName": "john_doe",
  "email": "john@example.com",
  "role": "user"
}
```

JWT automatically includes issuance and expiration timestamps.

### Token Configuration

| Property | Value |
|----------|-------|
| Token Type | JSON Web Token |
| Expiration | 24 hours |
| Cookie Name | token |
| HTTP-only | Enabled |
| Secure | Enabled |
| Cookie Lifetime | 24 hours |

The HTTP-only cookie prevents client-side JavaScript from directly accessing the authentication token.

The Secure attribute restricts cookie transmission to secure connections, subject to browser localhost behavior.

---

## 🔄 Authentication Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Auth Service
    participant M as MongoDB
    participant R as Redis

    C->>A: POST /api/auth/login
    A->>M: Find user
    M-->>A: User and password hash
    A->>A: Verify password using bcrypt
    A->>A: Generate JWT
    A-->>C: Set HTTP-only cookie

    C->>A: GET /api/auth/me
    A->>A: Verify JWT
    A->>R: Check token blacklist
    R-->>A: Token not blacklisted
    A->>M: Fetch user profile
    M-->>A: User information
    A-->>C: Return profile

    C->>A: GET /api/auth/logout
    A->>R: Blacklist JWT for 24 hours
    A-->>C: Clear cookie and confirm logout
```

---

## ⚡ Redis Token Blacklisting

JWTs are stateless, meaning that deleting a token from the client does not automatically invalidate it on the server.

To address this limitation, the Auth Service uses Redis to maintain a temporary blacklist of revoked tokens.

### Redis Key Structure

```text
blacklist: <jwt-token>
```

### Blacklist Configuration

| Property | Value |
|----------|-------|
| Key Prefix | blacklist: |
| Stored Value | true |
| Expiration | 86400 seconds |
| Storage | Redis |

### Benefits

- Immediate invalidation of logged-out tokens.
- Fast token revocation checks.
- Automatic removal of expired blacklist entries.
- Reduced need for persistent session storage.

---

## 🛡️ Authentication Middleware

The authentication middleware protects routes that require a valid authenticated session.

### Middleware Responsibilities

- Extract the JWT from request cookies.
- Reject requests without authentication tokens.
- Verify the JWT signature.
- Validate the token expiration.
- Check Redis for revoked tokens.
- Attach the decoded JWT payload to `req.user`.
- Forward authenticated requests to the controller.

### Middleware Flow

```mermaid
flowchart TD
    A[Incoming Request] --> B{Token Available?}

    B -->|No| C[401 Unauthorized]
    B -->|Yes| D{Valid JWT?}

    D -->|No| C
    D -->|Yes| E{Token Blacklisted?}

    E -->|Yes| C
    E -->|No| F[Attach User to Request]

    F --> G[Execute Protected Controller]
```

---

## 🗄️ Database Schema

### User Model

| Field | Type | Description |
|-------|------|-------------|
| userName | String | Required and unique username |
| email | String | Required email address |
| password | String | Hashed password, excluded from default queries |
| fullName.firstName | String | Required first name |
| fullName.lastName | String | Last name |
| role | String | User or seller role |
| address | Array | Collection of user addresses |

### Address Schema

| Field | Type |
|-------|------|
| street | String |
| city | String |
| state | String |
| zip | String |
| country | String |

### Example User Document

```json
{
  "_id": "675a1234567890abcdef1234",
  "userName": "john_doe",
  "email": "john@example.com",
  "password": "<bcrypt-hashed-password>",
  "fullName": {
    "firstName": "John",
    "lastName": "Doe"
  },
  "role": "user",
  "address": [
    {
      "street": "123 Main Street",
      "city": "Jaipur",
      "state": "Rajasthan",
      "zip": "302001",
      "country": "India"
    }
  ]
}
```

---

## 🔒 Security Features

| Security Mechanism | Implementation |
|--------------------|----------------|
| Password Protection | bcrypt password hashing |
| Salt Rounds | 10 |
| Authentication | JWT verification |
| Cookie Protection | HTTP-only and Secure attributes |
| Session Expiration | 24-hour token lifetime |
| Token Revocation | Redis blacklist |
| Input Validation | Express Validator |
| Duplicate Detection | Username and email lookup |
| Password Visibility | Excluded from default database queries |
| User Role Management | Mongoose role enum |

These mechanisms provide the foundation for authentication and session management across the platform.

---

## 🧪 Testing

The project includes Jest and Supertest as development dependencies for automated API testing.

### Run Tests

```bash
npm test
```

The configured test command is:

```bash
jest --runInBand
```

### Recommended Test Coverage

- Successful user registration.
- Duplicate username or email registration.
- Invalid registration data.
- Successful login.
- Incorrect password.
- Non-existent user login.
- Authenticated profile retrieval.
- Missing authentication token.
- Invalid or expired JWT.
- Successful logout.
- Access attempts using revoked tokens.

---

## 🚀 Integration with Other Microservices

The Auth Service provides the authentication foundation for the Onmipulse Mart AI platform.

Other microservices can use a compatible JWT verification mechanism to identify authenticated users and enforce service-specific authorization.

```mermaid
flowchart TD
    A[Client Application] --> B[Auth Service]
    B --> C[JWT Authentication]

    C -.-> D[Product Service]
    C -.-> E[Other Platform Services]

    B --> F[(MongoDB)]
    B --> G[(Redis)]
```

The diagram represents the intended integration architecture. Each downstream service must independently implement appropriate token verification, revocation checks, and authorization rules.

---

## 📈 Future Improvements

- Refresh token and access token architecture.
- Email verification.
- OTP-based authentication.
- Google OAuth integration.
- Forgot and reset password functionality.
- Role-based authorization middleware.
- Login rate limiting.
- Brute-force attack protection.
- CSRF protection.
- Database-level unique email constraint.
- Centralized error-handling middleware.
- Structured logging.
- Swagger/OpenAPI documentation.
- Docker containerization.
- CI/CD integration.
- Expanded automated test coverage.
- Health check endpoints.

---

## 👨‍💻 Author

**Manoj Kumar Meena**

Full Stack Developer

- GitHub: [DeveloperManojKumarMeena](https://github.com/DeveloperManojKumarMeena)
- Project: [Onmipulse Mart AI](https://github.com/DeveloperManojKumarMeena/onmipulse-mart-ai)

---

## 📄 License

The Auth Service package declares the ISC license.

---

## ⭐ Support

If you find this project useful, consider giving the repository a star.

Built with Node.js, Express.js, MongoDB, Redis, and JWT.

**Onmipulse Mart AI — Authentication Microservice**
