const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin");
const isAuthenticated = require("../middlewares/isAuthenticated");

router.get("/login", adminController.getLogin);
router.post("/login", adminController.postLogin);

router.get("/dashboard", isAuthenticated, adminController.getAdmin);
router.get("/logout", isAuthenticated, adminController.getLogout);

module.exports = router;
