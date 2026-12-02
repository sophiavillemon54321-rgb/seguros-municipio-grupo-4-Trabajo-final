const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const login = async (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Usuario y contraseña obligatorios.'
    });
  }

  try {
    const [rows] = await db.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario]);
    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Credenciales inválidas.'
      });
    }

    const user = rows[0];
    const esValido = await bcrypt.compare(password, user.password);

    if (!esValido) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Credenciales inválidas.'
      });
    }

    const token = jwt.sign(
      { id: user.id, usuario: user.usuario, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.status(200).json({
      success: true,
      data: {
        token,
        usuario: user.usuario,
        rol: user.rol,
        imagen: user.imagen
      },
      message: 'Inicio de sesión exitoso'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      data: null,
      message: 'Error interno en el servidor'
    });
  }
};

const register = async (req, res) => {
  const { usuario, password, rol, imagen } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({
      success: false,
      data: null,
      message: 'Usuario y contraseña requeridos.'
    });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const rolAsignado = rol || 'usuario';
    await db.query(
      'INSERT INTO usuarios (usuario, password, imagen, rol) VALUES (?, ?, ?, ?)',
      [usuario, hash, imagen || null, rolAsignado]
    );

    res.status(201).json({
      success: true,
      data: { usuario, rol: rolAsignado },
      message: 'Usuario registrado correctamente'
    });
  } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        data: null,
        message: 'El nombre de usuario ya existe.'
      });
    }
    res.status(500).json({
      success: false,
      data: null,
      message: 'Error al registrar el usuario'
    });
  }
};

module.exports = { login, register };
