# Zestraw Backend

Express and MongoDB backend for Zestraw. It ships with authentication, orders, products and a public sustainability impact endpoint.

## Multilingual API

Every user facing message returned by the API, including the password reset email, is localized. Supported languages right now:

| Code | Language |
| ---- | -------- |
| en   | English  |
| hi   | Hindi    |
| bn   | Bengali  |
| ta   | Tamil    |
| es   | Spanish  |
| fr   | French   |

### How the language is chosen

For each request the language is resolved in this order:

1. A `lang` query parameter, for example `?lang=hi`.
2. The `Accept-Language` request header, for example `Accept-Language: fr`.
3. English as the default fallback.

The chosen language is echoed back in the `Content-Language` response header. Any unknown code falls back to English, so a request never fails because of language.

### Examples

```bash
curl http://localhost:8000/api/products/badid?lang=ta
# { "success": false, "error": "தயாரிப்பு கிடைக்கவில்லை" }

curl -H "Accept-Language: es" http://localhost:8000/api/products/badid
# { "success": false, "error": "Producto no encontrado" }
```

List the languages the server currently supports:

```bash
curl http://localhost:8000/api/languages
# { "success": true, "current": "en", "supported": ["en","hi","bn","ta","es","fr"] }
```

### Adding a language

1. Copy `locales/en.json` to a new file, for example `locales/de.json`, and translate the values. Keep the keys and the `{{placeholders}}` unchanged.
2. Register it in `utils/i18n.js` by requiring the file and adding it to the `translations` map.

That is all. The middleware and every controller pick it up automatically.

## Running locally

```bash
npm install
npm run dev
```

Set the environment variables in a `.env` file (`MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, email credentials and `PORT`).
```
