const { translate, SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } = require('../utils/i18n');

// Pick the first language from the Accept Language header that we support.
// A value like "en-US,fr;q=0.8" is reduced to base codes and matched.
function fromAcceptHeader(header) {
    if (!header) return null;
    const candidates = header
        .split(',')
        .map((part) => part.split(';')[0].trim().toLowerCase().split('-')[0]);
    return candidates.find((code) => SUPPORTED_LANGUAGES.includes(code)) || null;
}

// Resolve the language for each request and expose a translator on req.t.
// Priority: ?lang query param, then Accept Language header, then default.
module.exports = function language(req, res, next) {
    const queryLang = (req.query.lang || '').toLowerCase();

    const chosen = SUPPORTED_LANGUAGES.includes(queryLang)
        ? queryLang
        : fromAcceptHeader(req.headers['accept-language']) || DEFAULT_LANGUAGE;

    req.language = chosen;
    res.setHeader('Content-Language', chosen);
    req.t = (key, params) => translate(chosen, key, params);

    next();
};
