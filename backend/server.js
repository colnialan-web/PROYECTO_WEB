const path = require('node:path');
const express = require('express');
const env = require('./config/env');
const { seedDatabase } = require('../database/seeds/seed');

const authRoutes = require('./routes/authRoutes');
const venueRoutes = require('./routes/venueRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const ownerRoutes = require('./routes/ownerRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const messageRoutes = require('./routes/messageRoutes');

// Asegurar datos de demostración inicializados al arrancar
seedDatabase({ forceReset: false });

const app = express();

// Middlewares de seguridad y parseo JSON (soporta subida de imágenes Base64)
app.use(express.json({ limit: '6mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// Salud del sistema
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    platform: 'ALTUS EVENTOS — Plataforma de Reserva de Salones (La Paz y El Alto, Bolivia)',
    academicCourse: 'INF-113 Programación Web — UMSA',
    timestamp: new Date().toISOString()
  });
});

// Rutas de la API REST
app.use('/api/auth', authRoutes);
app.use('/api/venues', venueRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/messages', messageRoutes);

// Servir archivos estáticos del frontend
const frontendRoot = path.resolve(__dirname, '../frontend');
app.use('/src', express.static(path.join(frontendRoot, 'src')));
app.use('/public', express.static(path.join(frontendRoot, 'public')));
app.use(express.static(frontendRoot));

// Fallback SPA para rutas del cliente
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: 'Endpoint de API no encontrado.' });
  }
  return res.sendFile(path.join(frontendRoot, 'index.html'));
});

function startServer(port = env.PORT, host = env.HOST) {
  return new Promise((resolve) => {
    const server = app.listen(port, host, () => {
      console.log(`====================================================================`);
      console.log(`  ALTUS EVENTOS — Salones de Eventos La Paz & El Alto (INF-113 UMSA)`);
      console.log(`  Servidor activo en: http://${host}:${port}`);
      console.log(`====================================================================`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
