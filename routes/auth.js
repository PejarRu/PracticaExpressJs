/**
 * Fichero routes/auth.js: Archivo con las
 * peticiones al servidor de 
 * (GET)/auth/login, 
 * (POST)/auth/login, 
 * (GET)/auth/logout, 
 * (GET)/auth/register, 
 * (POST)/auth/register, 
 */
const express = require("express");
const router = express.Router();
const session = require("express-session");
const bodyParser = require("body-parser");
const authMiddleware = require("../utils/middleware");
//Load schemas
let Usuario = require("../models/usuario");

// SETUP SESSION
router.use(
  session({
    secret: "mysecretkey",
    resave: true,
    saveUninitialized: false,
    expires: new Date(Date.now() + 30 * 60 * 1000),
  })
);

// SETUP BODY PARSER
router.use(bodyParser.urlencoded({ extended: true }));

// GET /auth/login
router.get("/login", (req, res) => {
  res.render("auth_login");
});

// POST /auth/login
router.post("/login", async (req, res) => {
  const { login, password } = req.body ?? {};
  const invalid = () => res.render("auth_login", { error: "Usuario incorrecto" });

  if (typeof login !== "string" || typeof password !== "string") {
    return invalid();
  }

  try {
    const usuario = await Usuario.findOne({ login });
    if (!usuario || !(await usuario.isValidPassword(password))) {
      return invalid();
    }

    req.session.usuario = { login: usuario.login };
    return res.redirect("/admin/juegos");
  } catch (error) {
    console.error(error);
    return res.render("auth_login", { error: "Error de aplicación" });
  }
});

// GET /auth/register
router.get("/register", (req, res) => {
  res.render("auth_login", { sendTo: "/auth/register", action: "Registrarme" });
});

// POST /auth/register
router.post("/register", async (req, res) => {
  try {
    const nuevoUsuario = await new Usuario({
      login: req.body.login,
      password: req.body.password,
    }).save();

    req.session.usuario = { login: nuevoUsuario.login };
    return res.redirect("/admin/juegos");
  } catch (error) {
    console.error(error);
    return res.render("auth_login", {
      error: "No se pudo registrar el usuario. Revisa el nombre y la contraseña.",
      sendTo: "/auth/register",
      action: "Registrarme",
    });
  }
});

// GET /auth/logout
router.get("/logout", authMiddleware, (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

module.exports = router;
