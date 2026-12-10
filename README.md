# Práctica Express

Requiere Node.js 24 y MongoDB. Para arrancar en local:

```sh
npm ci
npm start
```

La aplicación escucha en el puerto 8080 y usa la base de datos local
`mongodb://127.0.0.1:27017/juegos`. Puedes cambiar estos valores con
`PORT` y `MONGODB_URI`. Con Docker Compose, el servicio de la aplicación
usa el contenedor `mongodb`.

La carga de datos de ejemplo está desactivada por defecto. Si necesitas
recrear los datos de la práctica, usa `SEED_DEMO_DATA=true` **solo con una
base de datos desechable**: borra y vuelve a crear las colecciones de
usuarios y juegos.
