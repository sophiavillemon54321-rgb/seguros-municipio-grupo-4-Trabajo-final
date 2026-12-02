const checkRole = (rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'No tienes permisos suficientes para realizar esta acción.'
      });
    }
    next();
  };
};

module.exports = checkRole;
