require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection configuration
const DB_URL = process.env.MONGODB_URI || "mongodb://localhost:27017/assignment3";

mongoose.connect(DB_URL);
const conn = mongoose.connection;
conn.once('open', () => {
    console.log('✅ Successfully connected to database');
});
conn.on('error', (err) => {
    console.log(`❌ Failed to connect to database: ${err.message}`);
});

// Mongoose Schema for Books
const bookSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    cost: {
        type: Number,
        required: [true, 'Cost is required'],
        min: [0, 'Cost must be a positive number']
    },
    author: {
        type: String,
        required: [true, 'Author is required'],
        trim: true
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt
});

// Model
const Book = mongoose.model('Book', bookSchema);

// Validation middleware for POST and PUT
const validateBook = (req, res, next) => {
    const { name, cost, author } = req.body;
    const errors = [];

    if (!name || name.trim() === '') {
        errors.push('Name is required');
    }
    if (cost === undefined || cost === null) {
        errors.push('Cost is required');
    } else if (typeof cost !== 'number' || cost < 0) {
        errors.push('Cost must be a positive number');
    }
    if (!author || author.trim() === '') {
        errors.push('Author is required');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Validation failed',
            messages: errors
        });
    }

    next();
};

// Routes

// POST /books - Create a new book
app.post('/books', validateBook, async (req, res) => {
    try {
        const { name, cost, author } = req.body;
        
        const newBook = new Book({
            name: name.trim(),
            cost,
            author: author.trim()
        });

        const savedBook = await newBook.save();
        
        res.status(201).json({
            message: 'Book created successfully',
            book: savedBook
        });
    } catch (error) {
        console.error('Error creating book:', error);
        res.status(500).json({
            error: 'Failed to create book',
            message: error.message
        });
    }
});

// GET /books - Retrieve all books
app.get('/books', async (req, res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1 });
        
        res.status(200).json({
            count: books.length,
            books: books
        });
    } catch (error) {
        console.error('Error fetching books:', error);
        res.status(500).json({
            error: 'Failed to fetch books',
            message: error.message
        });
    }
});

// GET /books/:id - Retrieve a single book by ID
app.get('/books/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'Invalid ID format',
                message: 'Please provide a valid MongoDB ObjectId'
            });
        }

        const book = await Book.findById(id);

        if (!book) {
            return res.status(404).json({
                error: 'Book not found',
                message: `No book found with ID: ${id}`
            });
        }

        res.status(200).json({
            book: book
        });
    } catch (error) {
        console.error('Error fetching book:', error);
        res.status(500).json({
            error: 'Failed to fetch book',
            message: error.message
        });
    }
});

// PUT /books/:id - Update an existing book
app.put('/books/:id', validateBook, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, cost, author } = req.body;

        // Validate MongoDB ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'Invalid ID format',
                message: 'Please provide a valid MongoDB ObjectId'
            });
        }

        const updatedBook = await Book.findByIdAndUpdate(
            id,
            {
                name: name.trim(),
                cost,
                author: author.trim()
            },
            {
                new: true, // Return the updated document
                runValidators: true // Run schema validators
            }
        );

        if (!updatedBook) {
            return res.status(404).json({
                error: 'Book not found',
                message: `No book found with ID: ${id}`
            });
        }

        res.status(200).json({
            message: 'Book updated successfully',
            book: updatedBook
        });
    } catch (error) {
        console.error('Error updating book:', error);
        res.status(500).json({
            error: 'Failed to update book',
            message: error.message
        });
    }
});

// DELETE /books/:id - Delete a book
app.delete('/books/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'Invalid ID format',
                message: 'Please provide a valid MongoDB ObjectId'
            });
        }

        const deletedBook = await Book.findByIdAndDelete(id);

        if (!deletedBook) {
            return res.status(404).json({
                error: 'Book not found',
                message: `No book found with ID: ${id}`
            });
        }

        res.status(200).json({
            message: 'Book deleted successfully',
            book: deletedBook
        });
    } catch (error) {
        console.error('Error deleting book:', error);
        res.status(500).json({
            error: 'Failed to delete book',
            message: error.message
        });
    }
});

// Root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Server configuration
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`🚀 App is listening on Port - ${PORT}`);
    console.log(`📚 Books API endpoints:`);
    console.log(`   POST   /books - Create a new book`);
    console.log(`   GET    /books - Get all books`);
    console.log(`   GET    /books/:id - Get a book by ID`);
    console.log(`   PUT    /books/:id - Update a book`);
    console.log(`   DELETE /books/:id - Delete a book`);
});