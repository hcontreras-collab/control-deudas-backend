// En middleware/auth.middleware.js
const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Obtener el token de la cabecera 'Authorization'
    const authHeader = req.header('Authorization');

    // Si no hay token, denegar el acceso
    if (!authHeader) {
        return res.status(401).json({ msg: 'No hay token, autorización denegada' });
    }

    // El token se espera en el formato 'Bearer <token>'.
    // Si la cabecera no empieza con 'Bearer ', el token es inválido.
    if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ msg: 'Token malformado' });
    }

    // Extraemos la parte del token sin el prefijo 'Bearer '
    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ msg: 'Token no proporcionado' });
    }

    try {
        // Verificar el token y extraer el payload
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Añadir el usuario del token al objeto de la petición
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'El token no es válido' });
    }
};