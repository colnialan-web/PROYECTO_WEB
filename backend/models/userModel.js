const { getDb, runTransaction } = require('../config/db');
const { hashPassword } = require('../middleware/authMiddleware');

function findUserByEmail(email) {
  const db = getDb();
  return db
    .prepare(
      `SELECT u.*, o.id AS owner_id, o.business_name, o.whatsapp_phone, o.nit_document,
              o.bio AS owner_bio, o.office_address, o.response_rate, o.response_time_label
       FROM users u
       LEFT JOIN owners o ON o.user_id = u.id
       WHERE lower(u.email) = lower(?)`
    )
    .get(String(email).trim());
}

function findUserById(id) {
  const db = getDb();
  return db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.city, u.avatar_url, u.is_verified, u.created_at,
              o.id AS owner_id, o.business_name, o.whatsapp_phone, o.nit_document,
              o.bio AS owner_bio, o.office_address, o.response_rate, o.response_time_label
       FROM users u
       LEFT JOIN owners o ON o.user_id = u.id
       WHERE u.id = ?`
    )
    .get(Number(id));
}

function createUser({
  fullName,
  email,
  password,
  phone = '+591 70000000',
  role = 'cliente',
  city = 'La Paz',
  businessName = '',
  nitDocument = ''
}) {
  return runTransaction((db) => {
    const validRole = ['cliente', 'propietario'].includes(role) ? role : 'cliente';
    const validCity = ['La Paz', 'El Alto'].includes(city) ? city : 'La Paz';
    const passwordHash = hashPassword(password);

    const res = db
      .prepare(
        `INSERT INTO users (full_name, email, password_hash, phone, role, city, avatar_url, is_verified)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        fullName,
        email.toLowerCase().trim(),
        passwordHash,
        phone,
        validRole,
        validCity,
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=240&q=80'
      );

    const userId = res.lastInsertRowid;

    if (validRole === 'propietario') {
      const cleanWhatsapp = phone.replace(/\D/g, '') || '59170000000';
      db.prepare(
        `INSERT INTO owners (
           user_id, business_name, nit_document, whatsapp_phone, contact_email,
           bio, office_address, response_rate, response_time_label, verified_badge
         ) VALUES (?, ?, ?, ?, ?, ?, ?, 98, 'Menos de 1 hora', 1)`
      ).run(
        userId,
        businessName || `${fullName} — Salones & Eventos`,
        nitDocument || 'NIT-DEMO-REGISTRO',
        cleanWhatsapp.startsWith('591') ? cleanWhatsapp : `591${cleanWhatsapp}`,
        email.toLowerCase().trim(),
        `Propietario registrado en ${validCity}. Especialista en atención personalizada de eventos sociales y corporativos.`,
        `${validCity}, Bolivia`
      );
    }

    return findUserById(userId);
  });
}

function updateUserProfile(userId, { fullName, phone, city, businessName, whatsappPhone, bio, officeAddress }) {
  return runTransaction((db) => {
    const current = findUserById(userId);
    if (!current) throw new Error('Usuario no encontrado.');

    db.prepare(
      `UPDATE users SET full_name = ?, phone = ?, city = ? WHERE id = ?`
    ).run(
      fullName || current.full_name,
      phone || current.phone,
      ['La Paz', 'El Alto'].includes(city) ? city : current.city,
      Number(userId)
    );

    if (current.owner_id) {
      db.prepare(
        `UPDATE owners
         SET business_name = ?, whatsapp_phone = ?, bio = ?, office_address = ?
         WHERE id = ?`
      ).run(
        businessName || current.business_name,
        (whatsappPhone || phone || current.whatsapp_phone).replace(/\D/g, ''),
        bio !== undefined ? bio : current.owner_bio,
        officeAddress !== undefined ? officeAddress : current.office_address,
        current.owner_id
      );
    }

    return findUserById(userId);
  });
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  updateUserProfile
};
