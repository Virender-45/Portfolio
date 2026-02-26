const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const os = require('os');

const app = express();
const PORT = 3000;


const { MongoClient, ServerApiVersion } = require('mongodb');
const MONGO_URI = "mongodb+srv://virender_45:Virender@123@cluster0.wthtouh.mongodb.net/?appName=Cluster0";

// // Create a MongoClient with a MongoClientOptions object to set the Stable API version
// const client = new MongoClient(uri, {
//     serverApi: {
//         version: ServerApiVersion.v1,
//         strict: true,
//         deprecationErrors: true,
//     }
// });

// async function run() {
//     try {
//         // Connect the client to the server	(optional starting in v4.7)
//         await client.connect();
//         // Send a ping to confirm a successful connection
//         await client.db("admin").command({ ping: 1 });
//         console.log("Pinged your deployment. You successfully connected to MongoDB!");
//     } finally {
//         // Ensures that the client will close when you finish/error
//         await client.close();
//     }
// }
// run().catch(console.dir);






// ── Middleware ──
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// ── MongoDB Schema ──
const contactSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, trim: true, default: 'No Subject' },
    message: { type: String, required: true, trim: true },
    submittedAt: { type: Date, default: Date.now },
    ip: { type: String }
});

const Contact = mongoose.model('Contact', contactSchema);

// ── API: Submit contact form ──
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Basic validation
        if (!name || name.trim().length < 3) {
            return res.status(400).json({ success: false, message: 'Name must be at least 3 characters.' });
        }
        if (!email || !email.includes('@')) {
            return res.status(400).json({ success: false, message: 'Invalid email address.' });
        }
        if (!message || message.trim().length < 10) {
            return res.status(400).json({ success: false, message: 'Message must be at least 10 characters.' });
        }

        // Save to database
        const entry = new Contact({
            name: name.trim(),
            email: email.trim(),
            subject: subject?.trim() || 'No Subject',
            message: message.trim(),
            ip: req.ip
        });

        await entry.save();

        res.status(201).json({ success: true, message: 'Message received! I will get back to you soon.' });

    } catch (err) {
        console.error('Contact save error:', err);
        res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
});

// ── API: View all submissions (password protected) ──
app.get('/api/messages', async (req, res) => {
    const { key } = req.query;

    // Change this to your own secret key
    if (key !== 'virender2025') {
        return res.status(401).json({ success: false, message: 'Unauthorised.' });
    }

    try {
        const messages = await Contact.find().sort({ submittedAt: -1 });
        res.json({ success: true, count: messages.length, messages });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// ── Fallback: serve index.html ──
app.get('/{*path}', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ── Connect to MongoDB then start server ──
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) return iface.address;
        }
    }
    return 'localhost';
}

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('\n✅ Connected to MongoDB Atlas');
        app.listen(PORT, '0.0.0.0', () => {
            const ip = getLocalIP();
            console.log(`\n🚀 Portfolio running!\n`);
            console.log(`💻 Desktop  →  http://localhost:${PORT}`);
            console.log(`📱 Phone    →  http://${ip}:${PORT}`);
            console.log(`\n📬 View messages → http://localhost:${PORT}/api/messages?key=virender2025\n`);
        });
    })
    .catch(err => {
        console.error('❌ MongoDB connection failed:', err.message);
        process.exit(1);
    });