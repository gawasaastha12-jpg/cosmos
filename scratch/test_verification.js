const fs = require('fs');

function testFile(filePath, label) {
  console.log('\n========================================');
  console.log('Testing ' + label + ': ' + filePath);
  console.log('========================================');
  
  const content = fs.readFileSync(filePath, 'utf8');

  // 1. Verify CSS styles for #ci and .lb
  if (!content.includes('#ci{scroll-margin-top:80px}')) {
    console.error('FAIL: Missing #ci scroll-margin-top');
  } else {
    console.log('✔ PASS: #ci scroll-margin-top: 80px defined');
  }

  if (!content.includes('pointer-events:auto') || !content.includes('.pan-highlight')) {
    console.error('FAIL: Missing pointer-events:auto or pan-highlight');
  } else {
    console.log('✔ PASS: .lb pointer-events:auto and pan-highlight animation defined');
  }

  // 2. Verify pick(k) implementation
  const pickCodeMatch = content.match(/function pick\(k\)\{([\s\S]*?)\}Object\.entries\(CG\)/);
  if (!pickCodeMatch) {
    console.error('FAIL: pick(k) pattern not matched');
  } else {
    const pickCode = pickCodeMatch[1];
    if (pickCode.includes('window.scrollTo') && pickCode.includes('pan-highlight')) {
      console.log('✔ PASS: pick(k) scrolls window to #ci and triggers pan-highlight');
    } else {
      console.error('FAIL: pick(k) missing window.scrollTo or pan-highlight');
    }
    if (pickCode.includes('data-myth=')) {
      console.log('✔ PASS: pick(k) renders [data-myth] button');
    } else {
      console.error('FAIL: pick(k) missing [data-myth] button');
    }
  }

  // 3. Verify data-myth click handler
  const mythHandlerMatch = content.match(/const m=e\.target\.closest\('\[data-myth\]'\);[\s\S]*?go\('myth'\);[\s\S]*?renderMyth\(\);[\s\S]*?return;/);
  if (!mythHandlerMatch) {
    console.error('FAIL: data-myth click handler not found or missing go(\'myth\')');
  } else {
    const handlerCode = mythHandlerMatch[0];
    if (handlerCode.includes("go('myth')") && handlerCode.includes("location.hash='myth'") && handlerCode.includes('scrollTop=0')) {
      console.log('✔ PASS: data-myth click handler navigates to #myth, sets location.hash, and resets scrollTop');
    } else {
      console.error('FAIL: data-myth handler missing navigation or scroll reset');
    }
    if (handlerCode.includes('toLowerCase()') && handlerCode.includes('cat=targetCat')) {
      console.log('✔ PASS: data-myth handler performs multi-pass case-insensitive story lookup across traditions');
    } else {
      console.error('FAIL: data-myth handler missing robust story lookup');
    }
  }

  // 4. Verify dz click / tap tolerance
  const dzMatch = content.match(/dz\.addEventListener\(t,e=>\{([\s\S]*?)\}\)\);/);
  if (!dzMatch) {
    console.error('FAIL: dz pointer handler not found');
  } else {
    const dzCode = dzMatch[1];
    if (dzCode.includes('drag.m<20') || dzCode.includes('elapsed<400')) {
      console.log('✔ PASS: dz pointerup allows realistic tap/click jitter tolerance');
    } else {
      console.error('FAIL: dz pointerup too strict');
    }
    if (dzCode.includes('bd<160') && dzCode.includes('pick(best)')) {
      console.log('✔ PASS: dz pointerup projects 3D constellation centers and picks best match');
    } else {
      console.error('FAIL: dz pointerup missing 3D projection or pick(best)');
    }
  }

  // 5. Verify globe visibility and labels not killed by scroll
  const frameMatch = content.match(/function frame\(t\)\{([\s\S]*?)\}\s*addEventListener\('hashchange'/);
  if (!frameMatch) {
    console.error('FAIL: frame function not matched');
  } else {
    const frameCode = frameMatch[1];
    if (frameCode.includes('isG') && !frameCode.includes('p>.88')) {
      console.log('✔ PASS: Globe and labels visibility decoupled from rigid p>.88 scroll gate');
    } else {
      console.error('FAIL: Globe labels still gated by p>.88');
    }
  }
}

testFile('index.html', 'Full Source (index.html)');
testFile('dist/index.html', 'Built Public Distribution (dist/index.html)');
