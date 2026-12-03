const fs = require('fs');
const path = require('path');

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');

// Format: v1.0.0-20261203.1135
const buildStamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}.${pad(now.getHours())}${pad(now.getMinutes())}`;
const version = `v${pkg.version}-${buildStamp}`;

const versionData = {
  version: version,
  builtAt: now.toISOString()
};

// 1. Write TypeScript file for Angular UI
const tsContent = `// Auto-generated before every build - do not edit manually
export const APP_VERSION = ${JSON.stringify(versionData, null, 2)};
`;
fs.writeFileSync(path.join(__dirname, '../src/app/version.ts'), tsContent);

// 2. Write version.json in both public/ and src/assets/ so live server version check works
['../public', '../src/assets'].forEach((dir) => {
  const fullDir = path.join(__dirname, dir);
  if (fs.existsSync(fullDir)) {
    fs.writeFileSync(path.join(fullDir, 'version.json'), JSON.stringify(versionData, null, 2));
  }
});

console.log('Generated build version:', version);