const fs = require('fs');

function checkFile(file) {
  console.log(`Checking ${file}...`);
  const html = fs.readFileSync(file, 'utf8');
  const tagRe = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  let count = 0;
  while ((match = tagRe.exec(html)) !== null) {
    count++;
    const attrs = match[1];
    const code = match[2];
    if (attrs.includes('src=')) continue;
    if (attrs.includes('module')) {
      console.log(`  Script ${count} is ES module`);
      continue;
    }
    try {
      new Function(code);
      console.log(`  Script ${count} syntax OK (${code.length} bytes)`);
    } catch (e) {
      console.error(`  Script ${count} SYNTAX ERROR in ${file}:`, e.message);
      process.exit(1);
    }
  }
}

checkFile('index.html');
checkFile('dist/index.html');
console.log('All scripts syntax check passed!');

