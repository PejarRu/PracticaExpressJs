/**
 * Fichero index.js: Archivo principal con require
 * de librerias y modulos principales, conexion con el
 * servidor y puesta en marcha en puerto especifico
 */
// Librerias y modulos
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const nunjucks = require("nunjucks");
const session = require("express-session");
const methodOverride = require("method-override");

//Enrutadores
const juegosRouter = require("./routes/juegos");
const publicoRouter = require("./routes/publico");
const authRouter = require("./routes/auth");
//Middleware necesario
const authMiddleware = require("./utils/middleware");
juegosRouter.use(authMiddleware);
//Utitlidades
const generadorUsuarios = require("./utils/generar_usuarios");
const generadorJuegos = require("./utils/generar_juegos");

// Servidor Express
const app = express();
//Se configura la autenticación basada en sesiones
app.use(
  session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: true,
  })
);
//Se configura el motor de plantillas Nunjucks
nunjucks.configure("views", {
  autoescape: true,
  express: app,
});
app.set("view engine", "njk");

// Carga de middleware y demas
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(__dirname + '/node_modules/bootstrap/dist'));
app.use('/uploads', express.static(__dirname + '/public/uploads'));
app.use('/jsUtils', express.static(__dirname + '/utils'));
app.use(express.static(__dirname + '/public'));
//Se asocian los enrutadores
app.use("/", publicoRouter);
app.use("/admin/juegos", juegosRouter);
app.use("/auth", authRouter);



// Puesta en marcha del servidor
async function start() {
  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/juegos";
  await mongoose.connect(mongoUri);
  if (process.env.SEED_DEMO_DATA === "true") {
    await Promise.all([
      generadorUsuarios.reiniciarUsuarios(),
      generadorJuegos.reiniciarJuegos(),
    ]);
  }
  const port = process.env.PORT || 8080;
  app.listen(port, () => console.log(`Listening on port ${port}`));
}

start().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
