const fs = require('fs');

const mythData = JSON.parse(fs.readFileSync('data/myth.json', 'utf8'));
const mythPubData = JSON.parse(fs.readFileSync('data/myth.public.json', 'utf8'));

// Convert to MY structure like runtime
function toMY(data) {
  const MY = {};
  Object.entries(data.traditions).forEach(([k, t]) => {
    MY[k] = [t.name, t.stories.map(s => [
      s.title, s.subtitle, s.glyph, s.constellationKey, s.story, s
    ])];
  });
  return MY;
}

const myFull = toMY(mythData);
const myPub = toMY(mythPubData);

// Extract CON
const conMatch = fs.readFileSync('index.html', 'utf8').match(/const CON=({[\s\S]*?});\s*const edges/);
const CON = eval('(' + conMatch[1] + ')');
const conKeys = Object.keys(CON);

console.log(`Testing all ${conKeys.length} constellations:`);

function testMatch(MY, label) {
  console.log(`\n--- Testing ${label} ---`);
  let matched = 0;
  for (const k of conKeys) {
    let targetCat = null, targetIdx = -1;
    for (const [c, v] of Object.entries(MY)) {
      if (!v || !v[1]) continue;
      const i = v[1].findIndex(x => {
        const cKey = x[3] || (x[5] && x[5].constellationKey);
        return cKey && (cKey === k || cKey.toLowerCase() === k.toLowerCase());
      });
      if (i >= 0) {
        targetCat = c;
        targetIdx = i;
        break;
      }
    }
    if (targetCat) {
      matched++;
    } else {
      console.log(`  Unmatched in ${label}: ${k}`);
    }
  }
  console.log(`Matched ${matched}/${conKeys.length} constellations in ${label}`);
}

testMatch(myFull, 'data/myth.json (Full)');
testMatch(myPub, 'data/myth.public.json (Public)');

