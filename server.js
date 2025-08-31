const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Para cargar las variables del archivo .env
const authRouter = require('./routes/auth.routes'); // 👈 Importa la nueva ruta
const gastosRouter = require('./routes/gastos.routes');
const app = express();
const port = process.env.PORT || 5000;

// --- Middlewares ---
// Esto permite que tu frontend (Angular) se comunique con el backend
app.use(cors());
// Esto permite al servidor entender los datos en formato JSON que envía el frontend
app.use(express.json());
app.use('/api/auth', authRouter); // 👈 Añade la nueva ruta

// --- Conexión a MongoDB ---
const uri = process.env.MONGO_URI;
mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('Conexión a MongoDB Atlas establecida con éxito'))
    .catch(err => console.error('Error al conectar a MongoDB Atlas:', err));

// --- Rutas de la API ---
// Aquí le decimos a Express que use las rutas de 'gastos' para cualquier petición que empiece con '/api/gastos'
app.use('/api/gastos', gastosRouter);

// --- Iniciar el Servidor ---
app.listen(port, () => {
    console.log(`Servidor corriendo en el puerto: ${port}`);
});