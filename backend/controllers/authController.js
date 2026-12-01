const { verifyPassword, signToken, hashPassword } = require('../middleware/authMiddleware');
const {
  sanitizeText,
  isValidEmail,
  isValidBoliviaPhone
} = require('../middleware/validationMiddleware');
const {
  findUserByEmail,
  findUserById,
  createUser,
  updateUserProfile
} = require('../models/userModel');
const { getDb } = require('../config/db');

function serializeUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    fullName: u.full_name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    city: u.city,
    avatarUrl: u.avatar_url,
    isVerified: Boolean(u.is_verified),
    ownerId: u.owner_id || null,
    businessName: u.business_name || null,
    whatsappPhone: u.whatsapp_phone || null,
    nitDocument: u.nit_document || null,
    bio: u.owner_bio || null,
    officeAddress: u.office_address || null
  };
}

function register(req, res) {
  try {
    const fullName = sanitizeText(req.body.fullName, 120);
    const email = sanitizeText(req.body.email, 160).toLowerCase();
    const password = String(req.body.password || '');
    const phone = sanitizeText(req.body.phone || '+591 70000000', 40);
    const role = req.body.role === 'propietario' ? 'propietario' : 'cliente';
    const city = req.body.city === 'El Alto' ? 'El Alto' : 'La Paz';
    const businessName = sanitizeText(req.body.businessName || '', 160);
    const nitDocument = sanitizeText(req.body.nitDocument || '', 60);

    if (!fullName || fullName.length < 3) {
      return res.status(400).json({ ok: false, error: 'El nombre completo debe tener al menos 3 caracteres.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ ok: false, error: 'Ingresa un correo electrónico válido.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' });
    }
    if (!isValidBoliviaPhone(phone)) {
      return res.status(400).json({ ok: false, error: 'Ingresa un número telefónico válido (ej. +591 70000000).' });
    }

    const existing = findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ ok: false, error: 'Ya existe una cuenta registrada con ese correo electrónico.' });
    }

    const user = createUser({
      fullName,
      email,
      password,
      phone,
      role,
      city,
      businessName,
      nitDocument
    });

    const token = signToken({ id: user.id, role: user.role, email: user.email });
    return res.status(201).json({
      ok: true,
      token,
      user: serializeUser(user)
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Error al registrar usuario.' });
  }
}

function login(req, res) {
  try {
    const email = sanitizeText(req.body.email, 160).toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Ingresa tu correo electrónico y contraseña.' });
    }

    const user = findUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ ok: false, error: 'Credenciales incorrectas. Verifica tu correo y contraseña.' });
    }

    const token = signToken({ id: user.id, role: user.role, email: user.email });
    return res.json({
      ok: true,
      token,
      user: serializeUser(user)
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Error al iniciar sesión.' });
  }
}

function getMe(req, res) {
  const fullUser = findUserById(req.user.id);
  return res.json({
    ok: true,
    user: serializeUser(fullUser)
  });
}

function updateProfile(req, res) {
  try {
    const updated = updateUserProfile(req.user.id, {
      fullName: sanitizeText(req.body.fullName, 120),
      phone: sanitizeText(req.body.phone, 40),
      city: req.body.city,
      businessName: sanitizeText(req.body.businessName, 160),
      whatsappPhone: sanitizeText(req.body.whatsappPhone, 40),
      bio: sanitizeText(req.body.bio, 800),
      officeAddress: sanitizeText(req.body.officeAddress, 250)
    });
    return res.json({
      ok: true,
      user: serializeUser(updated)
    });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }
}

function recoverPassword(req, res) {
  try {
    const email = sanitizeText(req.body.email, 160).toLowerCase();
    const newPassword = String(req.body.newPassword || '');
    if (!isValidEmail(email)) {
      return res.status(400).json({ ok: false, error: 'Ingresa un correo electrónico válido.' });
    }
    const user = findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ ok: false, error: 'No encontramos una cuenta asociada a ese correo.' });
    }
    if (newPassword && newPassword.length >= 6) {
      const db = getDb();
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
      return res.json({
        ok: true,
        message: 'Contraseña actualizada correctamente en el entorno local de desarrollo.'
      });
    }
    return res.json({
      ok: true,
      message:
        'Cuenta verificada. En este entorno local sin servidor SMTP externo puedes establecer tu nueva contraseña inmediatamente.'
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  recoverPassword
};
