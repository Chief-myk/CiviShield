const express = require("express");
const router = express.Router();
const user = require("../controllers/userController");

router.get("/", user.getAllUsers);
router.get("/:id", user.getUserById);
router.delete("/:id", user.deleteUser);

module.exports = router;
