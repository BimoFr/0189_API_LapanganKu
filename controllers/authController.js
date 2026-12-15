const bcrypt = require('bcrypt');
const { User, RefreshToken } = require('../models');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
  getRefreshTokenExpiryDate,
} = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10,15}$/;

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const nama = typeof req.body.nama === 'string' ? req.body.nama.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const no_hp = typeof req.body.no_hp === 'string' ? req.body.no_hp.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    const errors = {};

    if (!nama) {
      errors.nama = 'Nama lengkap wajib diisi';
    } else if (nama.length > 100) {
      errors.nama = 'Nama lengkap maksimal 100 karakter';
    }

    if (!email) {
      errors.email = 'Email wajib diisi';
    } else if (!EMAIL_REGEX.test(email) || email.length > 120) {
      errors.email = 'Format alamat email tidak valid';
    }

    if (!no_hp) {
      errors.no_hp = 'Nomor HP wajib diisi';
    } else if (!PHONE_REGEX.test(no_hp)) {
      errors.no_hp = 'Nomor HP harus terdiri dari 10–15 digit angka';
    }

    if (!password) {
      errors.password = 'Password wajib diisi';
    } else if (password.length < 8) {
      errors.password = 'Password minimal 8 karakter';
    }

    if (Object.keys(errors).length > 0) {
      return sendError(res, 400, 'Data registrasi tidak valid', errors);
    }

    // REQ-6: Cek email unik -> 409 Conflict jika sudah terdaftar
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return sendError(res, 409, 'Email sudah terdaftar', {
        email: 'Alamat email ini sudah digunakan akun lain',
      });
    }

    // REQ-2: Hash password dengan bcrypt
    const password_hash = await bcrypt.hash(password, 10);

    // REQ-7: Akun hasil registrasi otomatis berperan 'pelanggan'
    const newUser = await User.create({
      nama,
      email,
      no_hp,
      password_hash,
      role: 'pelanggan',
    });

    return sendSuccess(res, 201, 'Registrasi akun berhasil', {
      user: {
        id: newUser.id,
        nama: newUser.nama,
        email: newUser.email,
        no_hp: newUser.no_hp,
        role: newUser.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    const errors = {};
    if (!email) errors.email = 'Email wajib diisi';
    if (!password) errors.password = 'Password wajib diisi';

    if (Object.keys(errors).length > 0) {
      return sendError(res, 400, 'Email dan password wajib diisi', errors);
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      // REQ-3: Pesan error standar saat kredensial gagal
      return sendError(res, 401, 'Email atau password salah');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return sendError(res, 401, 'Email atau password salah');
    }

    const access_token = generateAccessToken(user);
    const refresh_token = generateRefreshToken(user);

    // Simpan hash refresh token di tabel refresh_tokens (Bagian 5.3 SRS)
    await RefreshToken.create({
      user_id: user.id,
      token_hash: hashToken(refresh_token),
      expires_at: getRefreshTokenExpiryDate(),
      revoked: 0,
    });

    return sendSuccess(res, 200, 'Login berhasil', {
      access_token,
      refresh_token,
      token_type: 'Bearer',
      expires_in: 900,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        no_hp: user.no_hp,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/auth/refresh
async function refresh(req, res, next) {
  try {
    const refresh_token =
      typeof req.body.refresh_token === 'string' ? req.body.refresh_token.trim() : '';

    if (!refresh_token) {
      return sendError(res, 401, 'Refresh token wajib disertakan');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refresh_token);
    } catch (err) {
      return sendError(res, 401, 'Refresh token tidak sah atau telah kedaluwarsa');
    }

    if (decoded.type !== 'refresh') {
      return sendError(res, 401, 'Tipe token tidak valid');
    }

    const token_hash = hashToken(refresh_token);
    const storedToken = await RefreshToken.findOne({
      where: {
        user_id: Number(decoded.sub),
        token_hash,
        revoked: 0,
      },
    });

    if (!storedToken || new Date(storedToken.expires_at) <= new Date()) {
      return sendError(res, 401, 'Sesi telah berakhir, silakan login kembali');
    }

    const user = await User.findByPk(Number(decoded.sub));
    if (!user) {
      return sendError(res, 401, 'Akun pengguna tidak ditemukan');
    }

    const new_access_token = generateAccessToken(user);

    return sendSuccess(res, 200, 'Access token berhasil diperbarui', {
      access_token: new_access_token,
      token_type: 'Bearer',
      expires_in: 900,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        no_hp: user.no_hp,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/auth/logout
async function logout(req, res, next) {
  try {
    const refresh_token =
      typeof req.body?.refresh_token === 'string' ? req.body.refresh_token.trim() : '';

    if (refresh_token) {
      await RefreshToken.update(
        { revoked: 1 },
        {
          where: {
            user_id: req.user.id,
            token_hash: hashToken(refresh_token),
            revoked: 0,
          },
        }
      );
    } else {
      await RefreshToken.update(
        { revoked: 1 },
        {
          where: {
            user_id: req.user.id,
            revoked: 0,
          },
        }
      );
    }

    return sendSuccess(res, 200, 'Logout berhasil');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
};