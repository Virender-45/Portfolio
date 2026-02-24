const http = require("http");

const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/html" });

    if (req.url === "/") {
        res.write("<h1>Home Page</h1>");
        res.end();
    }

    else {
        res.write("<h1>404 Page Not Found</h1>");
        res.end();
    }
});

server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});