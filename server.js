const express = require('express');
const path = require('path');
const os = require('os');

const app = express();
const PORT = 3000;

// Serve everything in the root folder as static files
app.use(express.static(path.join(__dirname)));

// Fallback: any unknown route → send index.html
app.get('/{*path}', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Auto-detect local IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

app.listen(PORT, '0.0.0.0', () => {
    const ip = getLocalIP();
    console.log(`\n✅ Portfolio is running!\n`);
    console.log(`💻 Desktop  →  http://localhost:${PORT}`);
    console.log(`📱 Phone    →  http://${ip}:${PORT}`);
    console.log(`\n(Make sure your phone is on the same Wi-Fi)\n`);
});