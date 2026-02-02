const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3001; // Using 3001 to avoid conflict with Algo dashboard

const server = http.createServer((req, res) => {
    if (req.url === '/') {
        fs.readFile(path.join(__dirname, 'saas_dashboard.html'), (err, content) => {
            if (err) {
                res.writeHead(500);
                res.end('Error loading dashboard');
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(content);
            }
        });
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`SaaS Commander running at http://localhost:${PORT}/`);
});
