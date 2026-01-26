# Assignment 3 - MongoDB CRUD API

A full-stack application with a RESTful API built with Express.js and MongoDB, implementing complete CRUD operations for a books management system.

## 📋 Assignment Requirements

This assignment migrates from JSON file storage (Assignment 1) to MongoDB database, implementing:

- ✅ Complete CRUD operations (Create, Read, Update, Delete)
- ✅ MongoDB database integration with Mongoose
- ✅ Data validation for POST and PUT requests
- ✅ Proper HTTP status codes (201, 200, 400, 404, 500)
- ✅ Timestamps (createdAt, updatedAt)
- ✅ Simple HTML/JavaScript frontend interface

## 🛠️ Technology Stack

- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Dependencies**: express, mongoose, dotenv, cors

## 📦 Project Structure

```
assignment3/
├── public/
│   ├── index.html      # Frontend interface
│   ├── style.css       # Styling
│   └── script.js       # Frontend JavaScript
├── server.js           # Express server and API routes
├── package.json        # Dependencies
├── .env                # Environment variables (create this)
├── .env.example        # Example environment file
└── README.md           # This file
```

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up MongoDB

You have two options:

#### Option A: Local MongoDB
1. Install MongoDB locally on your machine
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/assignment3`

#### Option B: MongoDB Atlas (Cloud - Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster
4. Create a database user
5. Get your connection string
6. Replace `<password>` and `<dbname>` in the connection string

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/assignment3
# OR for Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/assignment3?retryWrites=true&w=majority

PORT=3000
```

### 4. Start the Server

```bash
npm start
```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### Create a Book
**POST** `/books`

Request body:
```json
{
  "name": "1984",
  "author": "George Orwell",
  "cost": 12000
}
```

Response (201 Created):
```json
{
  "message": "Book created successfully",
  "book": {
    "_id": "...",
    "name": "1984",
    "author": "George Orwell",
    "cost": 12000,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Get All Books
**GET** `/books`

Response (200 OK):
```json
{
  "count": 2,
  "books": [
    {
      "_id": "...",
      "name": "1984",
      "author": "George Orwell",
      "cost": 12000,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Get Book by ID
**GET** `/books/:id`

Response (200 OK):
```json
{
  "book": {
    "_id": "...",
    "name": "1984",
    "author": "George Orwell",
    "cost": 12000,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Update a Book
**PUT** `/books/:id`

Request body:
```json
{
  "name": "1984",
  "author": "George Orwell",
  "cost": 15000
}
```

Response (200 OK):
```json
{
  "message": "Book updated successfully",
  "book": {
    "_id": "...",
    "name": "1984",
    "author": "George Orwell",
    "cost": 15000,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  }
}
```

### Delete a Book
**DELETE** `/books/:id`

Response (200 OK):
```json
{
  "message": "Book deleted successfully",
  "book": {
    "_id": "...",
    "name": "1984",
    "author": "George Orwell",
    "cost": 12000
  }
}
```

## 🔍 Error Handling

The API returns appropriate HTTP status codes:

- **201 Created**: Successful creation
- **200 OK**: Successful retrieval/update/deletion
- **400 Bad Request**: Validation errors or invalid ID format
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server errors

Example error response:
```json
{
  "error": "Validation failed",
  "messages": [
    "Name is required",
    "Cost is required"
  ]
}
```

## 🧪 Testing with Postman

### Test Create (POST)
1. Method: POST
2. URL: `http://localhost:3000/books`
3. Headers: `Content-Type: application/json`
4. Body (raw JSON):
```json
{
  "name": "Test Book",
  "author": "Test Author",
  "cost": 1000
}
```

### Test Get All (GET)
1. Method: GET
2. URL: `http://localhost:3000/books`

### Test Get by ID (GET)
1. Method: GET
2. URL: `http://localhost:3000/books/{id}` (replace {id} with actual MongoDB ID)

### Test Update (PUT)
1. Method: PUT
2. URL: `http://localhost:3000/books/{id}`
3. Headers: `Content-Type: application/json`
4. Body (raw JSON):
```json
{
  "name": "Updated Book",
  "author": "Updated Author",
  "cost": 2000
}
```

### Test Delete (DELETE)
1. Method: DELETE
2. URL: `http://localhost:3000/books/{id}`

## 📝 Schema Design

### Book Schema
- **name** (String, required): Book title/name
- **author** (String, required): Author name
- **cost** (Number, required, min: 0): Book price
- **createdAt** (Date, auto): Creation timestamp
- **updatedAt** (Date, auto): Last update timestamp

## 🎨 Frontend Features

- View all books in a responsive grid layout
- Add new books with form validation
- Real-time updates after adding books
- Display book metadata (ID, timestamps)
- Error handling and user feedback

## 🔧 Customization

To change the topic from "books" to another entity (e.g., products, users, appointments):

1. Update the schema in `server.js` (change `bookSchema` and field names)
2. Update all route paths (change `/books` to `/products`, etc.)
3. Update the model name (change `Book` to `Product`, etc.)
4. Update frontend files (`index.html`, `script.js`) to match new entity

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running (for local setup)
- Check your connection string in `.env`
- Verify network access (for Atlas)
- Check MongoDB credentials

### Port Already in Use
- Change PORT in `.env` file
- Or stop the process using port 3000

### Validation Errors
- Ensure all required fields are provided
- Check data types (cost must be a number)
- Verify field names match the schema

## 📄 License

This project is created for educational purposes as part of Assignment 3.
