# Atmos

Atmos measures indoor temperature and humidity with an ESP32 and DHT22. The hosted dashboard reads data from a PostgreSQL-backed API.

- **Live dashboard:** https://atmos-roan.vercel.app/live — select **Connect device** and enter the assigned device token.
- **Demo without a token:** https://atmos-roan.vercel.app/

## Run locally

With Node.js 20 or newer, run `npm start` and open http://127.0.0.1:3000. On Windows, you can also run `start.cmd`. Select **Demo** to explore without hardware. Local sensor readings use JSONL. The hosted API uses PostgreSQL.

## Guides

- [ESP32 and DHT22 setup](HARDWARE.md)
- [PostgreSQL setup and queries](DATABASE.md)
- [API contract](CONTRACT.md) and [OpenAPI specification](openapi.json)

For local verification, run `npm ci`, `npm run check`, and `npm test`. The tests use temporary storage and PGlite.

## Dokumentacioni lokal i API-së

Nisni Atmos me `start.cmd` dhe hapni http://127.0.0.1:3000/docs në të njëjtin kompjuter. Nëse keni caktuar PORT, përdorni atë port. Swagger UI lexon kontratën OpenAPI 3.1.1 nga projekti. POST /api/v1/readings përshkruan pranimin e matjeve. GET /api/v1/device/readings kthen historikun, GET /api/v1/device/export.csv eksporton matjet dhe GET /api/v1/device/rollups kthen përmbledhjet. Ndërfaqja shërben për lexim. Ekzekutimi i kërkesave, ruajtja e autorizimit dhe validimi i jashtëm janë çaktivizuar.
