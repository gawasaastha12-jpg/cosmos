const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Simple static server
const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, '..', req.url.split('?')[0]);
  if (req.url === '/' || req.url.startsWith('/?')) filePath = path.join(__dirname, '..', 'index.html');
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    const mime = ext === '.html' ? 'text/html' : (ext === '.js' ? 'text/javascript' : (ext === '.json' ? 'application/json' : 'text/plain'));
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
});

server.listen(8089, async () => {
  console.log('Server started on 8089');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));

  await page.goto('http://localhost:8089/');
  await page.waitForTimeout(1000);

  // 1. Check pick on Orion
  console.log('--- Testing pick("Orion") ---');
  await page.evaluate(() => pick('Orion'));
  await page.waitForTimeout(300);

  const ciText = await page.$eval('#ci', el => el.innerText);
  console.log('CI text after pick("Orion"):', ciText.slice(0, 100));

  // Check if "Read the stories" button exists
  const readBtn = await page.$('button[data-myth="Orion"]');
  console.log('Read button exists:', !!readBtn);

  if (readBtn) {
    console.log('Clicking "Read the stories" for Orion...');
    await readBtn.click();
    await page.waitForTimeout(500);

    const activePage = await page.evaluate(() => page);
    const mythOn = await page.$eval('#myth', el => el.classList.contains('on'));
    const modalOpen = await page.evaluate(() => {
      const d = document.getElementById('dlg');
      return d && d.open;
    });
    console.log('Active page variable:', activePage);
    console.log('#myth has class on:', mythOn);
    console.log('Sign-in modal open:', modalOpen);
  }

  // 2. Check pick on "Leo"
  console.log('--- Testing pick("Leo") ---');
  await page.evaluate(() => pick('Leo'));
  await page.waitForTimeout(300);
  const readBtnLeo = await page.$('button[data-myth="Leo"]');
  console.log('Read button for Leo exists:', !!readBtnLeo);
  if (readBtnLeo) {
    console.log('Clicking "Read the stories" for Leo...');
    await readBtnLeo.click();
    await page.waitForTimeout(500);
    const activePage = await page.evaluate(() => page);
    console.log('Active page variable after Leo click:', activePage);
  }

  await browser.close();
  server.close();
  process.exit(0);
});

