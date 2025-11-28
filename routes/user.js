const express = require("express");
const router = express.Router();
const userController = require("../controllers/user");

router.get("/" ,userController.getIndex )

router.post("/" ,userController.postIndex )



module.exports = router;