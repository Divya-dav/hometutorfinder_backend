const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Path for users.json file
const usersFilePath = path.join(__dirname, 'users.json');

// Load users from file (if exists)
let users = [];
if (fs.existsSync(usersFilePath)) {
    const data = fs.readFileSync(usersFilePath, 'utf8');
    try {
        users = JSON.parse(data);
    } catch (err) {
        console.error('Error parsing users.json:', err);
        users = [];
    }
}

// Save users to file
function saveUsersToFile() {
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
}

// Register Route
app.post('/register', (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
        return res.status(400).json({ message: 'All fields are required.' });
    }

    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
        return res.status(400).json({ message: 'User already registered with this email.' });
    }

    const newUser = { name, email, password, role };
    users.push(newUser);

    saveUsersToFile(); // persist users in JSON file

    console.log('Registered Users:', users);

    return res.status(201).json({ message: 'User registered successfully!' });
});

// Login Route
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return res.json({ message: 'Login successful!', user });
});


// ================= NEW ROUTES =================

// Get all tutors (for students)
app.get('/tutors', (req, res) => {
    const tutors = users.filter(u => u.role.toLowerCase() === 'tutor');
    res.json(tutors);
});

// Get all students (for tutors)
app.get('/students', (req, res) => {
    const students = users.filter(u => u.role.toLowerCase() === 'student');
    res.json(students);
});

// Get all users (for CEO)
app.get('/', (req, res) => {
    res.json(users);
});

// =================================================

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
