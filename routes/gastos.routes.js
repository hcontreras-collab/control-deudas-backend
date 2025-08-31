const express = require('express');
const router = express.Router();
const Gasto = require('../models/gasto.model');
const authMiddleware = require('../middleware/auth.middleware');

// Aplica el middleware a todas las rutas de este router
router.use(authMiddleware);

// Ruta para obtener todos los gastos de un usuario (GET)
router.get('/', async (req, res) => {
  try {
    const { fechaDesde, fechaHasta, busqueda } = req.query;
    const filtro = { userId: req.user.id }; // 👈 Filtra por el ID del usuario autenticado

    // Añadir el filtro de fechas
    if (fechaDesde || fechaHasta) {
      filtro.fecha = {};
      if (fechaDesde) {
        filtro.fecha.$gte = new Date(fechaDesde);
      }
      if (fechaHasta) {
        const fechaHastaFinDeDia = new Date(fechaHasta);
        fechaHastaFinDeDia.setHours(23, 59, 59, 999);
        filtro.fecha.$lte = fechaHastaFinDeDia;
      }
    }
    // 👇 Si hay un término de búsqueda, lo añade al filtro
    if (busqueda) {
      const regex = new RegExp(busqueda, 'i'); // La 'i' hace que la búsqueda sea insensible a mayúsculas
      filtro.$or = [
        { descripcion: { $regex: regex } },
        { categoria: { $regex: regex } }
      ];
    }

    const gastos = await Gasto.find(filtro).sort({ fecha: 1 });
    res.json(gastos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Ruta para agregar un nuevo gasto (POST)
router.post('/', async (req, res) => {
  try {
    const nuevoGasto = new Gasto({
      ...req.body,
      userId: req.user.id // 👈 Asocia el gasto al ID del usuario
    });
    const gastoGuardado = await nuevoGasto.save();
    res.status(201).json(gastoGuardado);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Ruta para actualizar un gasto (PUT)
router.put('/:id', async (req, res) => {
  try {
    const gasto = await Gasto.findById(req.params.id);
    if (!gasto) {
      return res.status(404).json({ message: 'Gasto no encontrado' });
    }
    // Asegura que el usuario solo pueda actualizar sus propios gastos
    if (gasto.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'No autorizado' });
    }

    const gastoActualizado = await Gasto.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(gastoActualizado);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Ruta para eliminar un gasto (DELETE)
router.delete('/:id', async (req, res) => {
  try {
    const gasto = await Gasto.findById(req.params.id);
    if (!gasto) {
      return res.status(404).json({ message: 'Gasto no encontrado' });
    }
    // Asegura que el usuario solo pueda eliminar sus propios gastos
    if (gasto.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'No autorizado' });
    }

    await Gasto.findByIdAndDelete(req.params.id);
    res.json({ message: 'Gasto eliminado con éxito' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;