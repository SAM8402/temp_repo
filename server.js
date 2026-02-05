const http = require('http');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util'); // Import promisify

const readFile = promisify(fs.readFile);
const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);

const PORT = 3001;
const DIRECTORY = __dirname;
const PROMISE_DIR = path.join(DIRECTORY, 'promises'); // Directory to store promises
const PROMISE_FILE = path.join(PROMISE_DIR, 'my_promise.txt'); // File to store the promise

const server = http.createServer(async (req, res) => { // Made async to use await
  if (req.method === 'POST' && req.url === '/save-promise') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const { promiseText } = JSON.parse(body);

        // Ensure the directory exists
        await mkdir(PROMISE_DIR, { recursive: true });

        // Save the promise text to a file
        await writeFile(PROMISE_FILE, promiseText, 'utf-8');

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Promise saved successfully!' }));
      } catch (error) {
        console.error('Error saving promise:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Failed to save promise.' }));
      }
    });
  } else if (req.method === 'GET' && req.url === '/get-promise') {
    try {
      const content = await readFile(PROMISE_FILE, 'utf-8');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('No promise found.');
      } else {
        console.error('Error reading promise:', error);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Failed to read promise.');
      }
    }
  }
  else if (req.method === 'GET') {
    let requestUrl = req.url === '/' ? '/index.html' : req.url;
    // Prevent directory traversal attacks
    if (requestUrl.includes('..')) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    let filePath = path.join(DIRECTORY, requestUrl);
    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.wav': 'audio/wav',
      '.mp4': 'video/mp4',
      '.woff': 'application/font-woff',
      '.ttf': 'application/font-ttf',
      '.eot': 'application/vnd.ms-fontobject',
      '.otf': 'application/font-otf',
      '.ico': 'image/x-icon',
      '.txt': 'text/plain', // Added .txt mime type
    };

    let contentType = mimeTypes[extname] || 'application/octet-stream';

    try {
      const content = await readFile(filePath); // Use await with promisified readFile
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    } catch (error) {
      if (error.code === 'ENOENT') {
        // File not found
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 Not Found</h1>');
      } else {
        // Server error
        console.error('Error serving file:', error);
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end('<h1>500 Internal Server Error</h1>');
      }
    }
  } else {
    res.writeHead(405, { 'Content-Type': 'text/plain' });
    res.end('Method Not Allowed');
  }
});

server.listen(PORT, () => {
  console.log(`Valentine's Week is live at http://localhost:${PORT}`);
});
