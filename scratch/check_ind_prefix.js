const fs = require('fs');
const myth = JSON.parse(fs.readFileSync('data/myth.json', 'utf8'));

console.log('--- Stories with id starting with "ind_" ---');
const indianTradStories = [];
const australianTradStories = [];
const otherStories = [];

for (const [tradKey, trad] of Object.entries(myth.traditions)) {
  trad.stories.forEach(s => {
    if (s.id.startsWith('ind_')) {
      const info = { id: s.id, title: s.title, traditionKey: tradKey, traditionName: trad.name, region: s.region };
      if (tradKey === 'nak' || s.region === 'South Asia' || trad.name.toLowerCase().includes('indian')) {
        indianTradStories.push(info);
      } else if (tradKey === 'ind' || s.region === 'Oceania' || trad.name.toLowerCase().includes('australian')) {
        australianTradStories.push(info);
      } else {
        otherStories.push(info);
      }
    }
  });
}

console.log(`\nFound ${indianTradStories.length} stories with prefix "ind_" that belong to INDIAN traditions:`);
indianTradStories.forEach(s => {
  console.log(` - ID: "${s.id}", Title: "${s.title}", Tradition Key: "${s.traditionKey}" (${s.traditionName})`);
});

console.log(`\nFound ${australianTradStories.length} stories with prefix "ind_" that belong to INDIGENOUS AUSTRALIAN traditions:`);
australianTradStories.forEach(s => {
  console.log(` - ID: "${s.id}", Title: "${s.title}", Tradition Key: "${s.traditionKey}" (${s.traditionName})`);
});

