const en = require('../locales/en.json');
const hi = require('../locales/hi.json');
const bn = require('../locales/bn.json');
const ta = require('../locales/ta.json');
const es = require('../locales/es.json');
const fr = require('../locales/fr.json');

// Register every supported locale here. Adding a language is as simple as
// dropping a new JSON file in locales/ and wiring it into this map.
const translations = { en, hi, bn, ta, es, fr };

const DEFAULT_LANGUAGE = 'en';
const SUPPORTED_LANGUAGES = Object.keys(translations);

// Read a nested key such as "auth.invalidCredentials" from a locale object.
function readKey(source, key) {
    return key.split('.').reduce(
        (acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined),
        source
    );
}

// Replace {{placeholders}} in a string with values from params.
function interpolate(text, params) {
    if (!params || typeof text !== 'string') return text;
    return text.replace(/{{\s*(\w+)\s*}}/g, (match, name) =>
        params[name] !== undefined ? params[name] : match
    );
}

// Translate a key into the requested language. Falls back to the default
// language, and finally to the key itself, so a missing entry never crashes.
function translate(language, key, params) {
    const lang = SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;

    let value = readKey(translations[lang], key);
    if (value === undefined) {
        value = readKey(translations[DEFAULT_LANGUAGE], key);
    }
    if (value === undefined) {
        return key;
    }

    return interpolate(value, params);
}

module.exports = { translate, SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE };
