import mongoose from 'mongoose'
import 'dotenv/config'

async function conectarBD() {
    try {
        const uri = process.env.SECRET_MONGO || 'mongodb://localhost:27017/backend1';
        // Loguear sólo el origen (local/atlas), no la URI completa
        console.log('Intentando conectar a MongoDB en:', process.env.SECRET_MONGO ? 'MongoDB Atlas' : 'localhost');

        await mongoose.connect(uri, {
            // opciones recomendadas
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('✓ Conectado a MongoDB exitosamente');
    } catch (err) {
        console.error('❌ Error de conexion a la BD:', err.message || err);
        // Re-lanzar para que el caller pueda decidir si continuar o no
        throw err;
    }
}

export default conectarBD