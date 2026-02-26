// Load environment variables
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;
const SECRET_KEY = process.env.SECRET_KEY;

// ───────────────── Middleware ─────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// ───────────────── MongoDB Schema ─────────────────
const contactSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, trim: true, default: 'No Subject' },
    message: { type: String, required: true, trim: true },
    submittedAt: { type: Date, default: Date.now },
    ip: { type: String }
});

const Contact = mongoose.model('Contact', contactSchema);

// ───────────────── API: Submit contact form ─────────────────
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Validation
        if (!name || name.trim().length < 3)
            return res.status(400).json({ success: false, message: 'Name must be at least 3 characters.' });

        if (!email || !email.includes('@'))
            return res.status(400).json({ success: false, message: 'Invalid email address.' });

        if (!message || message.trim().length < 10)
            return res.status(400).json({ success: false, message: 'Message must be at least 10 characters.' });

        // Save to MongoDB
        const entry = new Contact({
            name: name.trim(),
            email: email.trim(),
            subject: subject?.trim() || 'No Subject',
            message: message.trim(),
            ip: req.ip
        });

        await entry.save();

        res.status(201).json({
            success: true,
            message: 'Message received! I will get back to you soon.'
        });

    } catch (err) {
        console.error('Contact save error:', err);
        res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
});

// ───────────────── API: View messages (Protected) ─────────────────
app.get('/api/messages', async (req, res) => {
    const { key } = req.query;

    if (key !== SECRET_KEY) {
        return res.status(401).json({ success: false, message: 'Unauthorised.' });
    }

    try {
        const messages = await Contact.find().sort({ submittedAt: -1 });
        res.json({ success: true, count: messages.length, messages });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// ───────────────── Fallback route ─────────────────
app.get('/{*path}', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ───────────────── Helper: Get Local IP ─────────────────
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) return iface.address;
        }
    }
    return 'localhost';
}

// ───────────────── Connect MongoDB & Start Server ─────────────────
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('\n✅ Connected to MongoDB Atlas');

        app.listen(PORT, '0.0.0.0', () => {
            const ip = getLocalIP();
            console.log(`\n🚀 Portfolio running!\n`);
            console.log(`💻 Desktop  →  http://localhost:${PORT}`);
            console.log(`📱 Phone    →  http://${ip}:${PORT}`);
            console.log(`\n📬 View messages → http://localhost:${PORT}/api/messages?key=${SECRET_KEY}\n`);
            // console.log(`\n📬 View messages → http://localhost:3000/messages.html\n`);
        });
    })
    .catch(err => {
        console.error('❌ MongoDB connection failed:', err.message);
        process.exit(1);
    });