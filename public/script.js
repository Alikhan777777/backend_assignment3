// API Base URL
const API_BASE = '';

// DOM Elements
const bookForm = document.getElementById('bookForm');
const booksList = document.getElementById('booksList');
const refreshBtn = document.getElementById('refreshBtn');
const loading = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const searchInput = document.getElementById('searchInput');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const bookIdInput = document.getElementById('bookId');

// Store all books for filtering
let allBooks = [];
let isEditMode = false;

// Show error message
function showError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Show success message
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success';
    successDiv.textContent = message;
    booksList.parentNode.insertBefore(successDiv, booksList);
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString();
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
    }).format(amount);
}

// Create book card HTML
function createBookCard(book) {
    return `
        <div class="book-card" data-id="${book._id}">
            <div class="book-header">
                <div>
                    <div class="book-title">${book.name}</div>
                    <div class="book-author">by ${book.author}</div>
                </div>
                <div class="book-cost">${formatCurrency(book.cost)}</div>
            </div>
            <div class="book-meta">
                <span class="book-id">ID: ${book._id}</span>
                <span>Created: ${formatDate(book.createdAt)}</span>
                <span>Updated: ${formatDate(book.updatedAt)}</span>
            </div>
            <div class="book-actions">
                <button class="btn btn-edit" onclick="editBook('${book._id}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteBook('${book._id}', '${book.name.replace(/'/g, "\\'")}')">Delete</button>
            </div>
        </div>
    `;
}

// Fetch all books
async function fetchBooks() {
    try {
        loading.style.display = 'block';
        booksList.innerHTML = '';

        const response = await fetch(`${API_BASE}/books`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        loading.style.display = 'none';

        // Store all books for filtering
        allBooks = data.books || [];

        // Display books (will be filtered by search if active)
        displayBooks(allBooks);
    } catch (error) {
        loading.style.display = 'none';
        console.error('Error fetching books:', error);
        showError(`Failed to load books: ${error.message}`);
        booksList.innerHTML = `
            <div class="empty-state">
                <h3>Error loading books</h3>
                <p>Please check your connection and try again.</p>
            </div>
        `;
    }
}

// Display books (with optional filtering)
function displayBooks(books) {
    if (books && books.length > 0) {
        booksList.innerHTML = books.map(book => createBookCard(book)).join('');
    } else {
        booksList.innerHTML = `
            <div class="empty-state">
                <h3>No books found</h3>
                <p>${allBooks.length > 0 ? 'Try a different search term' : 'Add your first book using the form on the left!'}</p>
            </div>
        `;
    }
}

// Add new book
async function addBook(bookData) {
    try {
        const response = await fetch(`${API_BASE}/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || 'Failed to create book');
        }

        showSuccess('Book added successfully!');
        bookForm.reset();
        resetFormMode();
        fetchBooks();
    } catch (error) {
        console.error('Error adding book:', error);
        showError(`Failed to add book: ${error.message}`);
    }
}

// Update existing book
async function updateBook(id, bookData) {
    try {
        const response = await fetch(`${API_BASE}/books/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || 'Failed to update book');
        }

        showSuccess('Book updated successfully!');
        bookForm.reset();
        resetFormMode();
        fetchBooks();
    } catch (error) {
        console.error('Error updating book:', error);
        showError(`Failed to update book: ${error.message}`);
    }
}

// Delete book
async function deleteBook(id, bookName) {
    if (!confirm(`Are you sure you want to delete "${bookName}"? This action cannot be undone.`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/books/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || 'Failed to delete book');
        }

        showSuccess('Book deleted successfully!');
        fetchBooks();
    } catch (error) {
        console.error('Error deleting book:', error);
        showError(`Failed to delete book: ${error.message}`);
    }
}

// Edit book - populate form with book data
async function editBook(id) {
    try {
        const response = await fetch(`${API_BASE}/books/${id}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch book data');
        }

        const data = await response.json();
        const book = data.book;

        // Populate form
        document.getElementById('name').value = book.name;
        document.getElementById('author').value = book.author;
        document.getElementById('cost').value = book.cost;
        bookIdInput.value = book._id;

        // Change form to edit mode
        isEditMode = true;
        formTitle.textContent = 'Edit Book';
        submitBtn.textContent = 'Update Book';
        cancelBtn.style.display = 'block';

        // Scroll to form
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
        console.error('Error fetching book:', error);
        showError(`Failed to load book: ${error.message}`);
    }
}

// Reset form to add mode
function resetFormMode() {
    isEditMode = false;
    formTitle.textContent = 'Add New Book';
    submitBtn.textContent = 'Add Book';
    cancelBtn.style.display = 'none';
    bookIdInput.value = '';
}

// Search functionality
function searchBooks() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        displayBooks(allBooks);
        return;
    }

    const filteredBooks = allBooks.filter(book => {
        const nameMatch = book.name.toLowerCase().includes(searchTerm);
        const idMatch = book._id.toLowerCase().includes(searchTerm);
        const authorMatch = book.author.toLowerCase().includes(searchTerm);
        return nameMatch || idMatch || authorMatch;
    });

    displayBooks(filteredBooks);
}

// Form submission handler
bookForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(bookForm);
    const bookData = {
        name: formData.get('name'),
        author: formData.get('author'),
        cost: parseFloat(formData.get('cost'))
    };

    // Client-side validation
    if (!bookData.name || !bookData.author || !bookData.cost) {
        showError('Please fill in all required fields');
        return;
    }

    if (bookData.cost < 0) {
        showError('Cost must be a positive number');
        return;
    }

    if (isEditMode) {
        const id = bookIdInput.value;
        await updateBook(id, bookData);
    } else {
        await addBook(bookData);
    }
});

// Cancel edit button handler
cancelBtn.addEventListener('click', () => {
    bookForm.reset();
    resetFormMode();
});

// Refresh button handler
refreshBtn.addEventListener('click', () => {
    searchInput.value = '';
    fetchBooks();
});

// Search input handler
searchInput.addEventListener('input', searchBooks);

// Load books on page load
document.addEventListener('DOMContentLoaded', () => {
    fetchBooks();
});

// Make functions globally available for onclick handlers
window.editBook = editBook;
window.deleteBook = deleteBook;
