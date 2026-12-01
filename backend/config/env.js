const fs = require('node:fs');
const path = require('node:path');

// Carga ligera de archivo .env si existe, sin exponer secretos en repositorio
const envPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex > 0) {
      const key = line.slice(0, eqIndex).trim();
      const value = line.slice(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

module.exports = {
  PORT: Number(process.env.PORT || 3000),
  HOST: process.env.HOST || '127.0.0.1',
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'illimani_eventos_lapaz_elalto_umsa_inf113_secret_2026',
  TOKEN_EXPIRES_HOURS: Number(process.env.TOKEN_EXPIRES_HOURS || 72),
  DB_PATH: process.env.DB_PATH
    ? path.resolve(__dirname, '../..', process.env.DB_PATH)
    : path.resolve(__dirname, '../../database/salones_lapaz_elalto.db'),
  MAP_TILE_URL:
    process.env.MAP_TILE_URL ||
    'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
};
