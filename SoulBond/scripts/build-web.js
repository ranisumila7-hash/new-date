const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const files = [
  ['COMPREHENSIVE_APP.html', 'index.html'],
  ['favicon.svg', 'favicon.svg'],
  ['favicon.png', 'favicon.png'],
  ['web-dashboard.js', 'web-dashboard.js'],
  ['web-dashboard.css', 'web-dashboard.css'],
  ['admin-portal.js', 'admin-portal.js'],
  ['admin-portal.css', 'admin-portal.css'],
  [path.join('node_modules', '@supabase', 'supabase-js', 'dist', 'umd', 'supabase.js'), 'supabase.js']
];

fs.mkdirSync(output, { recursive: true });
for (const [source, destination] of files) {
  fs.copyFileSync(path.join(root, source), path.join(output, destination));
  console.log(`Built ${destination}`);
}

