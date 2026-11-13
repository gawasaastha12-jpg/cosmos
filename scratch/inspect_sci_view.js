const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sciStart = html.indexOf('id="sci"');
console.log('--- HTML of #sci ---');
console.log(html.slice(sciStart - 10, sciStart + 3000));

