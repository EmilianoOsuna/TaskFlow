// 404 para rutas /api que no existen
module.exports = (req, res) => res.status(404).json({ error: `No existe ${req.method} ${req.originalUrl}` });
