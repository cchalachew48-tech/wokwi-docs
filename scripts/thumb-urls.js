const fs = require('fs');
const glob = require('glob');
const path = require('path');

const buildDir = path.join(__dirname, '../build');

if (!fs.existsSync(buildDir)) {
  console.error(`Build directory not found: ${buildDir}`);
  process.exit(1);
}

const files = glob.sync(path.join(buildDir, '**/*.html'));

if (files.length === 0) {
  console.warn('No HTML files found in build directory');
}

let errorCount = 0;
for (const file of files) {
  const urlPathname = path
    .relative(buildDir, file)
    .split(path.sep)
    .join('/')
    .replace(/\/index.html$/, '');
  if (urlPathname.endsWith('/search')) {
    continue;
  }
  try {
    const html = fs.readFileSync(file, { encoding: 'utf-8' });
    fs.writeFileSync(
      file,
      html.replace(
        /https:\/\/docs.wokwi.com(\/[^/]+)?\/img\/wokwi-book\.jpg/g,
        `https://thumbs.wokwi.com/docs/${urlPathname}/thumbnail.png`,
      ),
    );
  } catch (e) {
    console.error(`Failed to process ${file}: ${e.message}`);
    errorCount++;
  }
}

if (errorCount > 0) {
  console.error(`${errorCount} file(s) failed to process`);
  process.exit(1);
}
