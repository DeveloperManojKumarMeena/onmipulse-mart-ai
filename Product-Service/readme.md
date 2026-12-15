
# 🛍️ Product Service | Onmipulse Mart AI

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![ImageKit](https://img.shields.io/badge/ImageKit-0066FF?style=for-the-badge)
![REST API](https://img.shields.io/badge/REST_API-02569B?style=for-the-badge)
![Architecture](https://img.shields.io/badge/Architecture-Microservices-orange?style=for-the-badge)

---

## 📖 Overview

The **Product Service** is an independent microservice of **Onmipulse Mart AI**, an AI-powered multi-vendor e-commerce platform designed for customers and sellers.

This service is responsible for managing the product lifecycle, including product creation, discovery, search, filtering, updating, deletion, and seller-specific product management.

It integrates MongoDB for persistent product storage, ImageKit for cloud-based image management, and JWT-based Role-Based Access Control (RBAC) for protected product operations.

The service follows a modular architecture with separated controllers, routes, models, authentication middleware, validation middleware, and external storage services.

---

## ✨ Key Features

- Complete product CRUD operations.
- Multi-vendor product management.
- JWT-based authentication.
- Role-Based Access Control (RBAC).
- Seller-specific product ownership verification.
- Public product discovery APIs.
- MongoDB full-text product search.
- Minimum and maximum price filtering.
- Offset-based pagination.
- Multiple product image uploads.
- Parallel image uploading using Promise.all().
- Cloud-based image storage using ImageKit.
- Unique image filenames using UUID.
- Product thumbnail URL storage.
- Multipart form-data handling using Multer.
- In-memory file processing.
- Request validation using Express Validator.
- Nested product price normalization.
- INR and USD currency support.
- Immutable seller ownership.
- Modular microservice architecture.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime environment |
| Express.js | REST API development |
| MongoDB | Persistent product data storage |
| Mongoose | Database modeling and queries |
| JSON Web Token | Authentication and authorization |
| ImageKit | Cloud-based image storage |
| Multer | Multipart form-data processing |
| Express Validator | Request validation and sanitization |
| Cookie Parser | Authentication cookie parsing |
| Node.js Crypto | Unique image filename generation |
| dotenv | Environment variable management |
| Nodemon | Development server auto-restart |

---

## 📂 Project Structure

```text
Product-Service/
│
├── src/
│   │
│   ├── auth/
│   │   └── RBAC.js
│   │
│   ├── controller/
│   │   └── product.controller.js
│   │
│   ├── db/
│   │   └── db.js
│   │
│   ├── models/
│   │   └── product.model.js
│   │
│   ├── routes/
│   │   └── product.routes.js
│   │
│   ├── services/
│   │   ├── imagekit.js
│   │   └── multer.js
│   │
│   ├── validator/
│   │   └── product.validator.js
│   │
│   └── app.js
│
├── server.js
├── package.json
├── .env
└── README.md
```

---

## 🏗️ Service Architecture

```mermaid
flowchart TD
    A[Client Application] --> B[Express Server]
    B --> C[Product Routes]

    C --> D[Public Routes]
    C --> E[Protected Routes]

    D --> F[Product Controller]

    E --> G[JWT Authentication]
    G --> H[Role-Based Access Control]

    H --> I[Product Creation]
    H --> J[Product Update and Delete]
    H --> K[Seller Product Listing]

    I --> L[Multer Middleware]
    L --> M[ImageKit Upload Service]
    M --> N[Product Validation]
    N --> F

    J --> O[Ownership Verification]
    O --> F

    K --> F

    F --> P[(MongoDB)]
    M --> Q[ImageKit Cloud Storage]
```

### Architecture Responsibilities

| Layer | Responsibility |
|-------|----------------|
| Routes | Defines product API endpoints |
| Controllers | Handles product business logic |
| Authentication | Verifies JWT and user roles |
| Validation | Validates and normalizes product data |
| Models | Defines product schema and search indexes |
| Services | Handles image processing and cloud uploads |
| Database | Manages MongoDB connectivity |
| Application | Configures Express middleware and routes |
| Server | Initializes the HTTP server |

---

## ⚙️ Installation and Setup

### 1. Prerequisites

Make sure the following tools and services are available:

- Node.js
- npm
- Git
- MongoDB instance
- ImageKit account
- Auth Service with compatible JWT configuration
- Postman or another REST API client

### 2. Clone the Repository

```bash
git clone https://github.com/DeveloperManojKumarMeena/onmipulse-mart-ai.git
```

### 3. Navigate to Product Service

```bash
cd onmipulse-mart-ai/Product-Service
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the Product-Service directory.

```env
mongodburi=mongodb://127.0.0.1:27017/onmipulse-products

JWT_SECRET=your_shared_jwt_secret

publicKey=your_imagekit_public_key
privateKey=your_imagekit_private_key
urlEndpoint=https://ik.imagekit.io/your_imagekit_id
```

### Environment Variable Description

| Variable | Description |
|----------|-------------|
| mongodburi | MongoDB database connection URI |
| JWT_SECRET | Secret key used to verify authentication tokens |
| publicKey | ImageKit public API key |
| privateKey | ImageKit private API key |
| urlEndpoint | ImageKit URL endpoint |

> The JWT secret must be compatible with the secret used by the Auth Service.

> Never commit the `.env` file or expose private API keys in a public repository.

### 6. Start the Server

```bash
node server.js
```

For development with automatic server restart:

```bash
npx nodemon server.js
```

The Product Service runs on:

```text
http://localhost:3001
```

---

## 📡 API Documentation

### Base URL

```text
http://localhost:3001/api
```

### API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /addProduct | Seller, Admin | Create a new product |
| GET | /products | Public | Search and filter products |
| GET | /products/:id | Public | Retrieve a product by ID |
| PATCH | /updateProduct/:id | Seller, Admin | Update an owned product |
| DELETE | /deleteProduct/:id | Seller, Admin | Delete an owned product |
| GET | /sellerAllProducts | Seller, Admin | Retrieve products owned by the authenticated account |

---

## 🔐 Authentication

Protected endpoints require a valid JWT issued by a compatible authentication service.

The Product Service supports two authentication methods.

### Method 1: Authorization Header

```http
Authorization: Bearer <your-jwt-token>
```

### Method 2: Authentication Cookie

```http
Cookie: token=<your-jwt-token>
```

If both authentication methods are provided, the cookie token takes precedence.

### Required JWT Payload

```json
{
  "id": "675a1234567890abcdef1234",
  "role": "seller"
}
```

The middleware verifies the token signature and expiration, checks the allowed roles, and attaches the decoded payload to `req.user`.

---

## 1. Add Product

Creates a new product and uploads its images to ImageKit.

### Endpoint

```http
POST /api/addProduct
```

### Authentication

Required roles:

- seller
- admin

### Content Type

```http
Content-Type: multipart/form-data
```

### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | Text | Yes | Product title |
| description | Text | No | Product description |
| price | Text | Yes | JSON-formatted price object |
| images | File | Yes | Minimum 1 and maximum 5 images |

### Example Postman Form Data

| Key | Type | Value |
|-----|------|-------|
| title | Text | Wireless Headphones |
| description | Text | Bluetooth headphones with noise cancellation |
| price | Text | {"amount":2499,"currency":"INR"} |
| images | File | product-front.jpg |
| images | File | product-back.jpg |
| images | File | product-side.jpg |

The `price` field is sent as a JSON string when using multipart form-data.

The validation middleware parses and normalizes it into a JavaScript object.

### Price Object

```json
{
  "amount": 2499,
  "currency": "INR"
}
```

### cURL Example

```bash
curl -X POST "http://localhost:3001/api/addProduct" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "title=Wireless Headphones" \
  -F "description=Bluetooth headphones with noise cancellation" \
  -F 'price={"amount":2499,"currency":"INR"}' \
  -F "images=@product-front.jpg" \
  -F "images=@product-back.jpg"
```

### Product Creation Workflow

1. Extract and verify the JWT.
2. Validate the authenticated user's role.
3. Process multipart form-data using Multer.
4. Upload product images to ImageKit in parallel.
5. Attach uploaded image metadata to the request.
6. Validate and normalize product information.
7. Associate the product with the authenticated seller.
8. Save the product document in MongoDB.
9. Return the created product.

### Successful Response

**Status Code:** `201 Created`

```json
{
  "message": "product added sucess in controller",
  "product": {
    "_id": "675a1234567890abcdef5678",
    "title": "Wireless Headphones",
    "description": "Bluetooth headphones with noise cancellation",
    "price": {
      "amount": 2499,
      "currency": "INR"
    },
    "seller": "675a1234567890abcdef1234",
    "images": [
      {
        "id": "imagekit_file_id",
        "url": "https://ik.imagekit.io/demo/product.jpg",
        "thumbnail": "https://ik.imagekit.io/demo/thumbnail.jpg",
        "_id": "675a1234567890abcdef5679"
      }
    ],
    "__v": 0
  }
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 201 | Product created successfully |
| 400 | Missing images or invalid product data |
| 401 | Missing, invalid, or expired JWT |
| 403 | User role is not authorized |
| 500 | Unexpected server or upload failure |

---

## 2. Search and Filter Products

Retrieves products using MongoDB full-text search, optional price filters, and offset-based pagination.

### Endpoint

```http
GET /api/products
```

### Authentication

Not required.

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| q | String | Yes | None | Product search keyword |
| minprice | Number | No | None | Minimum product price |
| maxprice | Number | No | None | Maximum product price |
| skip | Number | No | 0 | Number of documents to skip |
| limit | Number | No | 20 | Number of documents to retrieve |

### Search Products

```http
GET /api/products?q=headphones
```

### Filter by Minimum Price

```http
GET /api/products?q=headphones&minprice=1000
```

### Filter by Maximum Price

```http
GET /api/products?q=headphones&maxprice=5000
```

### Filter by Price Range

```http
GET /api/products?q=headphones&minprice=1000&maxprice=5000
```

### Search with Pagination

```http
GET /api/products?q=headphones&skip=0&limit=10
```

### Combined Search, Filtering and Pagination

```http
GET /api/products?q=headphones&minprice=1000&maxprice=5000&skip=0&limit=10
```

### cURL Example

```bash
curl "http://localhost:3001/api/products?q=headphones&minprice=1000&maxprice=5000&skip=0&limit=10"
```

### Successful Response

**Status Code:** `200 OK`

```json
{
  "message": "product fetch success",
  "products": [
    {
      "_id": "675a1234567890abcdef5678",
      "title": "Wireless Headphones",
      "description": "Bluetooth headphones with noise cancellation",
      "price": {
        "amount": 2499,
        "currency": "INR"
      },
      "seller": "675a1234567890abcdef1234",
      "images": [
        {
          "id": "imagekit_file_id",
          "url": "https://ik.imagekit.io/demo/product.jpg",
          "thumbnail": "https://ik.imagekit.io/demo/thumbnail.jpg"
        }
      ]
    }
  ]
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Products retrieved successfully |
| 400 | Search query is missing |
| 404 | No matching products found |

> The current implementation requires the `q` parameter. Product listing without a search keyword is not supported.

> Price filtering compares numeric amounts without currency conversion.

---

## 3. Get Product by ID

Retrieves a specific product using its MongoDB ObjectId.

### Endpoint

```http
GET /api/products/:id
```

### Authentication

Not required.

### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| id | ObjectId | Unique product identifier |

### Example Request

```http
GET /api/products/675a1234567890abcdef5678
```

### cURL Example

```bash
curl "http://localhost:3001/api/products/675a1234567890abcdef5678"
```

### Successful Response

**Status Code:** `200 OK`

```json
{
  "message": "product fetch success",
  "product": {
    "_id": "675a1234567890abcdef5678",
    "title": "Wireless Headphones",
    "description": "Bluetooth headphones with noise cancellation",
    "price": {
      "amount": 2499,
      "currency": "INR"
    },
    "seller": "675a1234567890abcdef1234",
    "images": [
      {
        "id": "imagekit_file_id",
        "url": "https://ik.imagekit.io/demo/product.jpg",
        "thumbnail": "https://ik.imagekit.io/demo/thumbnail.jpg"
      }
    ]
  }
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Product retrieved successfully |
| 400 | Invalid MongoDB ObjectId |
| 402 | Product not found |

> The current implementation uses HTTP 402 for missing products. HTTP 404 is recommended instead.

---

## 4. Update Product

Updates the title, description, and price of an existing product.

Only an authenticated account that owns the product can update it.

### Endpoint

```http
PATCH /api/updateProduct/:id
```

### Authentication

Required roles:

- seller
- admin

Product ownership is also required.

### Request Headers

```http
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

### Request Body

```json
{
  "title": "Wireless Headphones Pro",
  "description": "Premium wireless headphones with active noise cancellation",
  "price": {
    "amount": 2999,
    "currency": "INR"
  }
}
```

### cURL Example

```bash
curl -X PATCH "http://localhost:3001/api/updateProduct/675a1234567890abcdef5678" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Wireless Headphones Pro",
    "description": "Premium wireless headphones",
    "price": {
      "amount": 2999,
      "currency": "INR"
    }
  }'
```

### Update Workflow

1. Verify the JWT.
2. Check the authenticated user's role.
3. Find the product using its ID.
4. Verify product ownership.
5. Update the permitted product fields.
6. Execute Mongoose schema validators.
7. Return the updated product document.

### Successful Response

**Status Code:** `200 OK`

```json
{
  "message": "product update success",
  "seller": "675a1234567890abcdef1234",
  "productseller": "675a1234567890abcdef1234",
  "updated": {
    "_id": "675a1234567890abcdef5678",
    "title": "Wireless Headphones Pro",
    "description": "Premium wireless headphones",
    "price": {
      "amount": 2999,
      "currency": "INR"
    },
    "seller": "675a1234567890abcdef1234",
    "images": []
  }
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Product updated successfully |
| 400 | Product ownership verification failed |
| 401 | Missing or invalid authentication token |
| 402 | Product not found |
| 403 | User role is not authorized |

### Current Update Limitations

- Product image replacement is not supported.
- Seller ownership cannot be transferred.
- The request should include the complete price object.
- Dedicated update request validation is not implemented.

---

## 5. Delete Product

Deletes a product document owned by the authenticated seller.

### Endpoint

```http
DELETE /api/deleteProduct/:id
```

### Authentication

Required roles:

- seller
- admin

Product ownership is also required.

### Example Request

```http
DELETE /api/deleteProduct/675a1234567890abcdef5678
```

### cURL Example

```bash
curl -X DELETE "http://localhost:3001/api/deleteProduct/675a1234567890abcdef5678" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Deletion Workflow

1. Authenticate the user.
2. Validate the user's role.
3. Retrieve the product from MongoDB.
4. Verify product ownership.
5. Delete the document using its ID and seller ID.
6. Return the deleted product.

### Successful Response

**Status Code:** `200 OK`

```json
{
  "message": "Product deleted success",
  "deleteProduct": {
    "_id": "675a1234567890abcdef5678",
    "title": "Wireless Headphones",
    "description": "Bluetooth headphones",
    "price": {
      "amount": 2499,
      "currency": "INR"
    },
    "seller": "675a1234567890abcdef1234",
    "images": []
  }
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Product deleted successfully |
| 401 | Authentication or ownership verification failed |
| 402 | Product not found |
| 403 | User role is not authorized |

> The current deletion operation removes the MongoDB product document. Associated ImageKit files are not automatically deleted.

---

## 6. Get All Seller Products

Retrieves all products belonging to the currently authenticated account.

The seller ID is extracted from the verified JWT rather than accepted directly from the client.

### Endpoint

```http
GET /api/sellerAllProducts
```

### Authentication

Required roles:

- seller
- admin

### Request Headers

```http
Authorization: Bearer <your-jwt-token>
```

### cURL Example

```bash
curl "http://localhost:3001/api/sellerAllProducts" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Successful Response

**Status Code:** `200 OK`

```json
{
  "message": "All products fetch success",
  "allProducts": [
    {
      "_id": "675a1234567890abcdef5678",
      "title": "Wireless Headphones",
      "description": "Bluetooth headphones",
      "price": {
        "amount": 2499,
        "currency": "INR"
      },
      "seller": "675a1234567890abcdef1234",
      "images": []
    },
    {
      "_id": "675a1234567890abcdef5679",
      "title": "Mechanical Keyboard",
      "description": "RGB mechanical keyboard",
      "price": {
        "amount": 3499,
        "currency": "INR"
      },
      "seller": "675a1234567890abcdef1234",
      "images": []
    }
  ]
}
```

### Possible Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Seller products retrieved successfully |
| 401 | Missing or invalid authentication token |
| 402 | Seller does not have any products |
| 403 | User role is not authorized |

This endpoint can be used to build seller dashboards and product management interfaces.

---

## 🛡️ Role-Based Access Control (RBAC)

The Product Service implements reusable authentication and authorization middleware using a middleware factory pattern.

### Middleware Usage

```javascript
createAuthMiddleware(["admin", "seller"])
```

The middleware accepts an array of permitted roles and returns an Express authentication middleware.

### Access Control Matrix

| Operation | Guest | User | Seller | Admin |
|-----------|-------|------|--------|-------|
| Search Products | Yes | Yes | Yes | Yes |
| View Product | Yes | Yes | Yes | Yes |
| Add Product | No | No | Yes | Yes |
| Update Owned Product | No | No | Yes | Yes |
| Delete Owned Product | No | No | Yes | Yes |
| View Own Products | No | No | Yes | Yes |
| Modify Another Seller's Product | No | No | No | No |

> Although administrators are permitted by the RBAC middleware, the current controllers do not provide an administrator ownership override.

### Authentication Flow

```mermaid
flowchart TD
    A[Incoming Request] --> B[Extract JWT]
    B --> C{Token Available?}

    C -->|No| D[401 Unauthorized]
    C -->|Yes| E[Verify JWT]

    E --> F{Valid Token?}

    F -->|No| D
    F -->|Yes| G{Allowed Role?}

    G -->|No| H[403 Forbidden]
    G -->|Yes| I[Attach Decoded User]

    I --> J[Execute Next Middleware]
    J --> K[Product Controller]
```

### Middleware Responsibilities

- Extract JWT from cookies or Authorization headers.
- Verify the token signature.
- Validate token expiration.
- Check the authenticated user's role.
- Reject unauthorized requests.
- Attach authenticated user information to the request.

---

## 🔒 Product Ownership Verification

Role-based authorization alone is not sufficient in a multi-vendor e-commerce platform.

The Product Service also implements resource-level authorization to prevent sellers from modifying or deleting products owned by other sellers.

### Ownership Verification

```javascript
product.seller.equals(req.user.id)
```

MongoDB ObjectId comparison is performed using the Mongoose `equals()` method.

Update and deletion operations also include both the product ID and seller ID in their database query filters.

### Ownership Flow

```mermaid
flowchart TD
    A[Update or Delete Request] --> B[JWT Verification]
    B --> C[Role Verification]
    C --> D[Find Product]

    D --> E{Product Exists?}

    E -->|No| F[Product Not Found]
    E -->|Yes| G{User Owns Product?}

    G -->|No| H[Reject Request]
    G -->|Yes| I[Execute Database Operation]

    I --> J[Return Successful Response]
```

The seller field is immutable at the schema level, preventing ordinary Mongoose updates from transferring product ownership.

---

## 🖼️ Image Upload Architecture

The Product Service uses Multer and ImageKit to process and store product images.

### Image Upload Configuration

| Property | Value |
|----------|-------|
| Upload Field | images |
| Minimum Images | 1 |
| Maximum Images | 5 |
| Storage Strategy | Multer Memory Storage |
| Cloud Storage | ImageKit |
| Image Folder | /products-images |
| Upload Strategy | Parallel |
| Filename Strategy | UUID + Original Filename |

### Image Upload Workflow

```mermaid
sequenceDiagram
    participant C as Client
    participant P as Product Service
    participant M as Multer
    participant I as ImageKit
    participant D as MongoDB

    C->>P: Multipart product request
    P->>P: Verify JWT and role
    P->>M: Process uploaded files
    M-->>P: File buffers

    par Upload Image 1
        P->>I: Upload image 1
        I-->>P: Image metadata
    and Upload Image 2
        P->>I: Upload image 2
        I-->>P: Image metadata
    and Upload Image 3
        P->>I: Upload image 3
        I-->>P: Image metadata
    end

    P->>P: Validate product data
    P->>D: Save product and image metadata
    D-->>P: Created product
    P-->>C: 201 Created
```

### In-Memory File Processing

Multer is configured with memory storage.

Uploaded files are temporarily available as buffers through `req.files`.

This allows the service to transfer files directly to ImageKit without first writing them to the local filesystem.

### Parallel Image Uploading

Multiple image upload operations are executed concurrently using `Promise.all()`.

Conceptual implementation:

```javascript
const uploadedImages = await Promise.all(
    files.map(file => uploadImage(file))
);
```

### Benefits of Parallel Uploading

- Reduces unnecessary sequential waiting.
- Supports concurrent image upload operations.
- Improves upload throughput.
- Simplifies asynchronous image processing.
- Returns upload results in input order.

Actual performance depends on network conditions, file sizes, and ImageKit service latency.

### Unique Image Filenames

The service uses Node.js `crypto.randomUUID()` to generate unique filenames.

```javascript
const fileName = `${randomUUID()}-${file.originalname}`;
```

This reduces the possibility of filename collisions when multiple sellers upload images with identical original filenames.

### Stored Image Metadata

Only image metadata is stored in MongoDB.

```json
{
  "id": "imagekit_file_id",
  "url": "https://ik.imagekit.io/demo/product.jpg",
  "thumbnail": "https://ik.imagekit.io/demo/thumbnail.jpg"
}
```

The actual image files are stored in ImageKit cloud storage.

---

## 🔍 MongoDB Full-Text Search

The Product Service implements MongoDB native text indexing for product discovery.

### Text Index

```javascript
productSchema.index({
    title: "text",
    description: "text"
});
```

The text index enables searching across product titles and descriptions.

### Search Query

```javascript
{
    $text: {
        $search: "headphones"
    }
}
```

### Searchable Fields

| Field | Searchable |
|-------|------------|
| title | Yes |
| description | Yes |
| price | No |
| seller | No |

### Benefits

- Database-level text search.
- Search across multiple product fields.
- No requirement to retrieve every product into application memory.
- Native integration with MongoDB query operators.

The current implementation uses MongoDB text search rather than semantic search or AI-generated recommendations.

---

## 💰 Dynamic Price Filtering

The Product Service supports optional minimum and maximum price constraints.

### Minimum Price Filter

```javascript
{
    "price.amount": {
        $gte: 1000
    }
}
```

### Maximum Price Filter

```javascript
{
    "price.amount": {
        $lte: 5000
    }
}
```

### Combined Price Range

```javascript
{
    "price.amount": {
        $gte: 1000,
        $lte: 5000
    }
}
```

These filters can be combined with MongoDB text search.

### Supported Currencies

| Currency | Description |
|----------|-------------|
| INR | Indian Rupee |
| USD | United States Dollar |

The default currency is INR.

Currency conversion and currency-specific search filtering are not currently implemented.

---

## 📄 Pagination

The Product Service uses offset-based pagination through MongoDB `skip()` and `limit()` operations.

### Pagination Parameters

```text
skip = 0
limit = 20
```

### Example

| Page | Skip | Limit |
|------|------|-------|
| Page 1 | 0 | 10 |
| Page 2 | 10 | 10 |
| Page 3 | 20 | 10 |
| Page 4 | 30 | 10 |

### Formula

```javascript
const skip = (page - 1) * limit;
```

The client can calculate the offset using the current page number.

### Benefits

- Avoids returning the entire product collection.
- Supports paginated product interfaces.
- Reduces unnecessary response payload size.
- Allows clients to request smaller result sets.

A maximum pagination limit, deterministic sorting, and total result count are not currently enforced or returned.

---

## ✅ Product Validation

The Product Service uses Express Validator to validate product creation requests.

### Validation Rules

| Field | Validation |
|-------|------------|
| title | Required, non-empty string |
| description | Optional string |
| price | Valid object or JSON-formatted string |
| price.amount | Finite positive number |
| price.currency | INR or USD |
| images | Minimum 1 and maximum 5 files |

### Price Normalization

Multipart form-data typically transmits non-file fields as strings.

For example:

```text
{"amount":2499,"currency":"INR"}
```

The validation middleware parses the JSON string, converts the amount into a number, and applies INR as the default currency when necessary.

### Validation Error Response

**Status Code:** `400 Bad Request`

```json
{
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required."
    },
    {
      "field": "price",
      "message": "Price must include a positive amount and a currency of USD or INR."
    }
  ]
}
```

The structured error response allows frontend applications to display field-specific validation messages.

---

## 🗄️ Database Schema

### Product Model

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | String | Yes | Product title |
| description | String | No | Product description |
| price.amount | Number | Yes | Product price |
| price.currency | String | No | INR or USD, defaults to INR |
| seller | ObjectId | Yes | Reference to the product owner |
| images | Array | No at schema level | Product image metadata |

### Image Schema

| Field | Type | Description |
|-------|------|-------------|
| id | String | ImageKit file identifier |
| url | String | Product image URL |
| thumbnail | String | Product thumbnail URL |

### Example Product Document

```json
{
  "_id": "675a1234567890abcdef5678",
  "title": "Mechanical Keyboard",
  "description": "RGB mechanical keyboard with blue switches",
  "price": {
    "amount": 3499,
    "currency": "INR"
  },
  "seller": "675a1234567890abcdef1234",
  "images": [
    {
      "_id": "675a1234567890abcdef5680",
      "id": "imagekit_file_id_1",
      "url": "https://ik.imagekit.io/demo/keyboard.jpg",
      "thumbnail": "https://ik.imagekit.io/demo/keyboard-thumbnail.jpg"
    }
  ],
  "__v": 0
}
```

### Database Design Features

- Nested price object.
- Embedded image metadata.
- Seller reference using MongoDB ObjectId.
- Immutable seller ownership.
- Currency enumeration.
- MongoDB text indexing.
- Mongoose schema validation.

---

## 🔒 Security Features

| Security Mechanism | Implementation |
|--------------------|----------------|
| Authentication | JWT signature verification |
| Token Expiration | JWT expiration verification |
| Authorization | Role-Based Access Control |
| Resource Authorization | Seller ownership verification |
| Ownership Protection | Immutable seller field |
| Input Validation | Express Validator |
| Price Validation | Positive finite amount |
| Currency Validation | Allowed currency enumeration |
| Update Validation | Mongoose runValidators |
| Secret Management | Environment variables |
| Filename Collision Prevention | UUID-based filenames |
| Image Count Restriction | Maximum 5 files per product creation |

The current implementation provides foundational authentication, authorization, and product ownership controls.

Additional security hardening is required before production deployment.

---

## ⚡ Performance and Design Considerations

### Parallel Image Uploading

Concurrent upload operations avoid waiting for each image upload to finish before starting the next one.

### Database-Level Search

MongoDB text indexes allow product discovery directly through database queries.

### Pagination

Offset-based pagination reduces the amount of product data returned in individual search responses.

### Cloud-Based Image Storage

Product images are stored externally in ImageKit rather than embedded as binary data inside MongoDB documents.

### Modular Architecture

Separated controllers, middleware, services, and database models improve maintainability and support future feature expansion.

### Reusable Authorization Middleware

The middleware factory pattern allows different routes to define their own permitted roles.

---

## 🔗 Integration with Auth Service

The Product Service depends on the Auth Service for user identity and JWT issuance.

### Microservice Communication Architecture

```mermaid
flowchart LR
    A[Customer or Seller] --> B[Auth Service]
    B --> C[JWT Token]
    C --> A

    A --> D[Product Service]

    D --> E[JWT Verification]
    E --> F[Role Verification]
    F --> G[Product Operations]

    G --> H[(Product Database)]
    G --> I[ImageKit Cloud]

    B --> J[(Auth Database)]
    B --> K[(Redis)]
```

### Integration Workflow

1. The user registers or logs in through the Auth Service.
2. The Auth Service generates a JWT.
3. The client sends the JWT to the Product Service.
4. The Product Service independently verifies the JWT.
5. The Product Service checks the user's role.
6. Protected product operations are executed when authorized.

### Important Integration Note

The current Product Service verifies JWTs locally.

It does not directly query the Auth Service's Redis token blacklist.

Cross-service token revocation synchronization is a future improvement.

---

## 🧪 API Testing

The current service can be tested manually using Postman, cURL, or another REST API client.

### Recommended Test Scenarios

| Test Case | Expected Behavior |
|-----------|-------------------|
| Create product with valid seller token | Product created |
| Create product without token | Request rejected |
| Create product with customer role | Request forbidden |
| Create product without images | Validation failure |
| Upload more than five images | Upload rejected |
| Create product with negative price | Validation failure |
| Create product with unsupported currency | Validation failure |
| Search products using keyword | Matching products returned |
| Search without keyword | Request rejected |
| Filter products by price range | Matching products returned |
| Retrieve product with invalid ID | Request rejected |
| Update owned product | Product updated |
| Update another seller's product | Request rejected |
| Delete owned product | Product deleted |
| Delete another seller's product | Request rejected |
| Retrieve seller products | Owned products returned |

### Automated Testing Status

Automated testing is not currently configured in the Product Service.

The package.json test script is a placeholder.

Jest and Supertest integration is planned as a future improvement.

---

## ⚠️ Current Limitations

- Product creation uploads images before validating all product fields.
- Failed product creation may leave unused images in ImageKit.
- Product deletion does not remove associated cloud images.
- File size and MIME type restrictions are not configured.
- Product update requests do not use dedicated validation middleware.
- Search requires a keyword.
- Price filtering does not distinguish currencies.
- Pagination does not enforce a maximum page size.
- Search results do not include total document count.
- Some missing-resource responses use HTTP 402 instead of HTTP 404.
- JWT revocation is not synchronized with the Auth Service.
- The server port is currently hardcoded.
- Automated API tests are not configured.

---

## 📈 Future Improvements

### Product Management

- Product categories and subcategories.
- Product variants.
- Stock and inventory management.
- SKU management.
- Product image replacement.
- Automatic cloud image cleanup.
- Product publishing and draft status.
- Product ratings and reviews.
- Product discounts and offers.

### Search and Discovery

- Product sorting.
- Category-based filtering.
- Currency-specific filtering.
- Search relevance ranking.
- Cursor-based pagination.
- Search result metadata.
- AI-powered semantic search.
- Personalized product recommendations.

### Security

- File size restrictions.
- MIME type validation.
- Image content verification.
- Dedicated product update validation.
- Redis-based token revocation checks.
- API rate limiting.
- Centralized error handling.
- Consistent HTTP status codes.

### Infrastructure

- Redis product caching.
- Jest and Supertest integration.
- Swagger/OpenAPI documentation.
- Docker containerization.
- CI/CD pipelines.
- Structured logging.
- Health check endpoints.
- Environment-based port configuration.
- Distributed tracing.
- Event-driven microservice communication.

---

## 👨‍💻 Author

**Manoj Kumar Meena**

Full Stack Developer

- GitHub: [DeveloperManojKumarMeena](https://github.com/DeveloperManojKumarMeena)
- Repository: [Onmipulse Mart AI](https://github.com/DeveloperManojKumarMeena/onmipulse-mart-ai)

---

## 📄 License

The Product Service package declares the ISC license.

---

## ⭐ Support

If you find this project useful, consider giving the repository a star.

Built with Node.js, Express.js, MongoDB, ImageKit, and JWT.

**Onmipulse Mart AI — Product Management Microservice**
