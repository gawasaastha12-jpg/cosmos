const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('function drawSky(');
console.log('drawSky and surrounding code:');
console.log(html.slice(idx - 500, idx + 2000));

