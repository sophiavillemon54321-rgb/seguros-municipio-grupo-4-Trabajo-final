const db = require('../config/db');

const getStats = async (req, res) => {
  try {
    const [[{ totalPersonas }]] = await db.query('SELECT COUNT(*) AS totalPersonas FROM personas');
    const [[{ totalVehiculos }]] = await db.query('SELECT COUNT(*) AS totalVehiculos FROM vehiculos');
    const [[{ totalAccidentes }]] = await db.query('SELECT COUNT(*) AS totalAccidentes FROM accidentes');
    const [[{ totalMultas, sumaImportes }]] = await db.query(
      'SELECT COUNT(*) AS totalMultas, COALESCE(SUM(importe), 0) AS sumaImportes FROM multas'
    );

    res.status(200).json({
      success: true,
      data: { totalPersonas, totalVehiculos, totalAccidentes, totalMultas, sumaImportes },
      message: 'Estadísticas obtenidas'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener estadísticas' });
  }
};

const getMultas = async (req, res) => {
  try {
    const query = `
      SELECT m.*, p.nombre, p.apellidos, v.marca, v.modelo
      FROM multas m
      INNER JOIN personas p ON m.dni_conductor = p.dni
      INNER JOIN vehiculos v ON m.matricula_vehiculo = v.matricula
      ORDER BY m.num_referencia DESC
    `;
    const [rows] = await db.query(query);
    res.status(200).json({ success: true, data: rows, message: 'Multas obtenidas' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al listar multas' });
  }
};

const createMulta = async (req, res) => {
  const { fecha, hora, lugar, importe, dni_conductor, matricula_vehiculo } = req.body;
  if (!fecha || !hora || !lugar || !importe || !dni_conductor || !matricula_vehiculo) {
    return res.status(400).json({ success: false, data: null, message: 'Todos los campos son obligatorios' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO multas (fecha, hora, lugar, importe, dni_conductor, matricula_vehiculo) VALUES (?, ?, ?, ?, ?, ?)',
      [fecha, hora, lugar, importe, dni_conductor, matricula_vehiculo]
    );
    res.status(201).json({
      success: true,
      data: { num_referencia: result.insertId, ...req.body },
      message: 'Multa registrada exitosamente'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al registrar multa (verifique DNI y Matrícula)' });
  }
};

const updateMulta = async (req, res) => {
  const { id } = req.params;
  const { fecha, hora, lugar, importe, dni_conductor, matricula_vehiculo } = req.body;
  try {
    const [result] = await db.query(
      'UPDATE multas SET fecha=?, hora=?, lugar=?, importe=?, dni_conductor=?, matricula_vehiculo=? WHERE num_referencia=?',
      [fecha, hora, lugar, importe, dni_conductor, matricula_vehiculo, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Multa no encontrada' });
    }
    res.status(200).json({ success: true, data: { num_referencia: id, ...req.body }, message: 'Multa actualizada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al actualizar multa' });
  }
};

const deleteMulta = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM multas WHERE num_referencia = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Multa no encontrada' });
    }
    res.status(200).json({ success: true, data: null, message: 'Multa eliminada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al eliminar multa' });
  }
};

const getPersonas = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM personas ORDER BY apellidos ASC');
    res.status(200).json({ success: true, data: rows, message: 'Personas obtenidas' });
  } catch (error) {
    res.status(500).json({ success: false, data: null, message: 'Error al obtener personas' });
  }
};

const createPersona = async (req, res) => {
  const { dni, nombre, apellidos, direccion, poblacion, telefono } = req.body;
  try {
    await db.query(
      'INSERT INTO personas (dni, nombre, apellidos, direccion, poblacion, telefono) VALUES (?, ?, ?, ?, ?, ?)',
      [dni, nombre, apellidos, direccion, poblacion, telefono]
    );
    res.status(201).json({ success: true, data: req.body, message: 'Persona registrada' });
  } catch (error) {
    res.status(500).json({ success: false, data: null, message: 'Error al registrar persona (DNI duplicado)' });
  }
};

const getVehiculos = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT v.*, GROUP_CONCAT(CONCAT(p.nombre, ' ', p.apellidos) SEPARATOR ', ') AS propietarios
      FROM vehiculos v
      LEFT JOIN persona_vehiculo pv ON v.matricula = pv.matricula
      LEFT JOIN personas p ON pv.dni = p.dni
      GROUP BY v.matricula
    `);
    res.status(200).json({ success: true, data: rows, message: 'Vehículos obtenidos' });
  } catch (error) {
    res.status(500).json({ success: false, data: null, message: 'Error al obtener vehículos' });
  }
};

const getAccidentes = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*,
        GROUP_CONCAT(DISTINCT CONCAT(p.nombre, ' ', p.apellidos, ' (', ap.matricula, ')') SEPARATOR ' | ') AS involucrados
      FROM accidentes a
      LEFT JOIN accidente_participacion ap ON a.num_referencia = ap.num_referencia
      LEFT JOIN personas p ON ap.dni = p.dni
      GROUP BY a.num_referencia
      ORDER BY a.num_referencia DESC
    `);
    res.status(200).json({ success: true, data: rows, message: 'Accidentes obtenidos' });
  } catch (error) {
    res.status(500).json({ success: false, data: null, message: 'Error al obtener accidentes' });
  }
};

const getUsuarios = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, usuario, imagen, rol, creado_en FROM usuarios');
    res.status(200).json({ success: true, data: rows, message: 'Usuarios obtenidos' });
  } catch (error) {
    res.status(500).json({ success: false, data: null, message: 'Error al obtener usuarios' });
  }
};

module.exports = {
  getStats,
  getMultas,
  createMulta,
  updateMulta,
  deleteMulta,
  getPersonas,
  createPersona,
  getVehiculos,
  getAccidentes,
  getUsuarios
};
