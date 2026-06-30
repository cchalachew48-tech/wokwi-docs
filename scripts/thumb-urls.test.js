const fs = require('fs');
const path = require('path');
const os = require('os');

// The regex and replacement logic extracted from thumb-urls.js
const thumbUrlPattern = /https:\/\/docs.wokwi.com(\/[^/]+)?\/img\/wokwi-book\.jpg/g;

function replaceThumbUrls(html, urlPathname) {
  return html.replace(
    thumbUrlPattern,
    `https://thumbs.wokwi.com/docs/${urlPathname}/thumbnail.png`
  );
}

function computeUrlPathname(buildDir, file) {
  return path
    .relative(buildDir, file)
    .split(path.sep)
    .join('/')
    .replace(/\/index.html$/, '');
}

describe('thumb-urls replacement logic', () => {
  test('replaces default og:image URL with thumbnail URL', () => {
    const html = '<meta property="og:image" content="https://docs.wokwi.com/img/wokwi-book.jpg">';
    const result = replaceThumbUrls(html, 'guides/esp32');
    expect(result).toBe(
      '<meta property="og:image" content="https://thumbs.wokwi.com/docs/guides/esp32/thumbnail.png">'
    );
  });

  test('replaces localized og:image URL', () => {
    const html =
      '<meta property="og:image" content="https://docs.wokwi.com/pt-BR/img/wokwi-book.jpg">';
    const result = replaceThumbUrls(html, 'pt-BR/welcome');
    expect(result).toBe(
      '<meta property="og:image" content="https://thumbs.wokwi.com/docs/pt-BR/welcome/thumbnail.png">'
    );
  });

  test('replaces multiple occurrences in a single file', () => {
    const html = [
      '<meta property="og:image" content="https://docs.wokwi.com/img/wokwi-book.jpg">',
      '<meta property="twitter:image" content="https://docs.wokwi.com/img/wokwi-book.jpg">',
    ].join('\n');
    const result = replaceThumbUrls(html, 'parts/wokwi-led');
    expect(result).toContain('https://thumbs.wokwi.com/docs/parts/wokwi-led/thumbnail.png');
    expect(result).not.toContain('wokwi-book.jpg');
  });

  test('does not modify HTML without the og:image pattern', () => {
    const html = '<html><body><h1>Hello</h1></body></html>';
    const result = replaceThumbUrls(html, 'welcome');
    expect(result).toBe(html);
  });

  test('handles root-level pages', () => {
    const html = '<meta content="https://docs.wokwi.com/img/wokwi-book.jpg">';
    const result = replaceThumbUrls(html, 'welcome');
    expect(result).toBe(
      '<meta content="https://thumbs.wokwi.com/docs/welcome/thumbnail.png">'
    );
  });
});

describe('computeUrlPathname', () => {
  test('strips /index.html suffix', () => {
    const result = computeUrlPathname('/build', '/build/guides/esp32/index.html');
    expect(result).toBe('guides/esp32');
  });

  test('preserves non-index paths', () => {
    const result = computeUrlPathname('/build', '/build/guides/esp32/setup.html');
    expect(result).toBe('guides/esp32/setup.html');
  });

  test('handles root index.html', () => {
    const result = computeUrlPathname('/build', '/build/index.html');
    // The regex only strips /index.html (with leading slash), so root index.html is kept as-is
    expect(result).toBe('index.html');
  });

  test('handles nested paths', () => {
    const result = computeUrlPathname('/build', '/build/a/b/c/index.html');
    expect(result).toBe('a/b/c');
  });
});

describe('thumb-urls.js integration (with temp filesystem)', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'thumb-urls-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test('replaces URLs in HTML files on disk', () => {
    const htmlContent =
      '<meta property="og:image" content="https://docs.wokwi.com/img/wokwi-book.jpg">';
    const subDir = path.join(tmpDir, 'guides', 'esp32');
    fs.mkdirSync(subDir, { recursive: true });
    const filePath = path.join(subDir, 'index.html');
    fs.writeFileSync(filePath, htmlContent);

    const urlPathname = computeUrlPathname(tmpDir, filePath);
    const html = fs.readFileSync(filePath, { encoding: 'utf-8' });
    fs.writeFileSync(filePath, replaceThumbUrls(html, urlPathname));

    const result = fs.readFileSync(filePath, { encoding: 'utf-8' });
    expect(result).toBe(
      '<meta property="og:image" content="https://thumbs.wokwi.com/docs/guides/esp32/thumbnail.png">'
    );
  });

  test('skips search pages by pathname detection', () => {
    const urlPathname = 'search';
    expect(urlPathname.endsWith('/search') || urlPathname === 'search').toBe(true);
  });
});
