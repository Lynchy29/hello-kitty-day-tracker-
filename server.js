/* Oude startcommando's blijven werken via de nieuwe dependencyvrije server. */
const { createServer } = require('./index');

const port = Number(process.env.PORT) || 3000;
createServer().listen(port, () => {
  console.log(`Hello Kitty Health Tracker draait op http://localhost:${port}`);
});
