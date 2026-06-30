// Unit tests for auto-locale Cloudflare Worker functions

// Extract and test the pure functions from auto-locale.js
// We re-implement them here since the original file uses addEventListener (not a module)

function getLanguages(request) {
  const acceptLanguage = request.headers.get('Accept-Language');
  const result = [];
  for (const item of (acceptLanguage ?? '').split(',')) {
    const [lang, rest] = item.split(';');
    const quality = (rest ?? '').startsWith('q=') ? parseFloat(rest.substr(2)) : 1;
    result.push({ lang, quality });
  }
  return result;
}

function pickLanguage(langs, supportedLangs, defaultLang) {
  langs = [...langs].sort((a, b) => b.quality - a.quality);
  for (const { lang, quality } of langs) {
    if (supportedLangs.includes(lang.toLowerCase())) {
      return { lang, quality };
    }
  }
  return { lang: defaultLang, quality: 0 };
}

describe('getLanguages', () => {
  function makeRequest(acceptLanguage) {
    return {
      headers: {
        get: (name) => (name === 'Accept-Language' ? acceptLanguage : null),
      },
    };
  }

  test('parses a single language with no quality', () => {
    const result = getLanguages(makeRequest('en'));
    expect(result).toEqual([{ lang: 'en', quality: 1 }]);
  });

  test('parses multiple languages with quality values', () => {
    const result = getLanguages(makeRequest('en;q=0.9,pt-BR;q=0.8,pt;q=0.7'));
    expect(result).toEqual([
      { lang: 'en', quality: 0.9 },
      { lang: 'pt-BR', quality: 0.8 },
      { lang: 'pt', quality: 0.7 },
    ]);
  });

  test('assigns quality 1 to languages without explicit quality', () => {
    const result = getLanguages(makeRequest('pt-BR,en;q=0.5'));
    expect(result).toEqual([
      { lang: 'pt-BR', quality: 1 },
      { lang: 'en', quality: 0.5 },
    ]);
  });

  test('handles null Accept-Language header', () => {
    const result = getLanguages(makeRequest(null));
    expect(result).toEqual([{ lang: '', quality: 1 }]);
  });

  test('handles empty Accept-Language header', () => {
    const result = getLanguages(makeRequest(''));
    expect(result).toEqual([{ lang: '', quality: 1 }]);
  });

  test('handles complex Accept-Language with multiple entries', () => {
    const result = getLanguages(makeRequest('fr-CH,fr;q=0.9,en;q=0.8,de;q=0.7,*;q=0.5'));
    expect(result).toEqual([
      { lang: 'fr-CH', quality: 1 },
      { lang: 'fr', quality: 0.9 },
      { lang: 'en', quality: 0.8 },
      { lang: 'de', quality: 0.7 },
      { lang: '*', quality: 0.5 },
    ]);
  });
});

describe('pickLanguage', () => {
  const supportedLangs = ['pt-br', 'pt', 'en'];

  test('picks the highest quality supported language', () => {
    const langs = [
      { lang: 'fr', quality: 1 },
      { lang: 'pt-BR', quality: 0.9 },
      { lang: 'en', quality: 0.8 },
    ];
    const result = pickLanguage(langs, supportedLangs, 'en');
    expect(result).toEqual({ lang: 'pt-BR', quality: 0.9 });
  });

  test('returns default when no supported language matches', () => {
    const langs = [
      { lang: 'fr', quality: 1 },
      { lang: 'de', quality: 0.9 },
    ];
    const result = pickLanguage(langs, supportedLangs, 'en');
    expect(result).toEqual({ lang: 'en', quality: 0 });
  });

  test('picks highest quality even if out of order', () => {
    const langs = [
      { lang: 'en', quality: 0.5 },
      { lang: 'pt', quality: 0.9 },
    ];
    const result = pickLanguage(langs, supportedLangs, 'en');
    expect(result).toEqual({ lang: 'pt', quality: 0.9 });
  });

  test('matches case-insensitively against supportedLangs', () => {
    const langs = [{ lang: 'PT-BR', quality: 1 }];
    const result = pickLanguage(langs, supportedLangs, 'en');
    expect(result).toEqual({ lang: 'PT-BR', quality: 1 });
  });

  test('does not mutate the original langs array', () => {
    const langs = [
      { lang: 'en', quality: 0.5 },
      { lang: 'pt', quality: 0.9 },
    ];
    const original = [...langs];
    pickLanguage(langs, supportedLangs, 'en');
    expect(langs).toEqual(original);
  });

  test('returns default language with quality 0 when langs array is empty', () => {
    const result = pickLanguage([], supportedLangs, 'en');
    expect(result).toEqual({ lang: 'en', quality: 0 });
  });

  test('handles single matching language', () => {
    const langs = [{ lang: 'en', quality: 1 }];
    const result = pickLanguage(langs, supportedLangs, 'en');
    expect(result).toEqual({ lang: 'en', quality: 1 });
  });
});
