const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');
const { login, register } = require('../controllers/authController');
const {
  getStats, getMultas, createMulta, updateMulta, deleteMulta,
  getPersonas, createPersona, getVehiculos, getAccidentes, getUsuarios
} = require('../controllers/dominioController');

router.post('/auth/login', login);
router.post('/auth/register', verifyToken, checkRole(['admin']), register);

router.get('/stats', verifyToken, getStats);

router.get('/multas', verifyToken, getMultas);
router.post('/multas', verifyToken, createMulta);
router.put('/multas/:id', verifyToken, updateMulta);
router.delete('/multas/:id', verifyToken, checkRole(['admin', 'moderador']), deleteMulta);

router.get('/personas', verifyToken, getPersonas);
router.post('/personas', verifyToken, createPersona);
router.get('/vehiculos', verifyToken, getVehiculos);
router.get('/accidentes', verifyToken, getAccidentes);

router.get('/usuarios', verifyToken, checkRole(['admin']), getUsuarios);

module.exports = router;
