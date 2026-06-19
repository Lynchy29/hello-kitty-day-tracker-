const path = require('node:path');
const express = require('express');

const app = express();
const publicDirectory = path.join(__dirname, 'public', 'views');
const defaultPort = 3000;

app.disable('x-powered-by');
app.use(express.static(publicDirectory));

function startServer(port = process.env.PORT || defaultPort) {
  return app.listen(port, () => {
    console.log(`Hello Kitty Day Tracker draait op http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
