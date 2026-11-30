const express = require("express");
const { getTeam, getUsers, getUserById, createUser, updateUser, deleteUser } = require("../controllers/user.controller");
const { protect } = require("../middleware/auth.middleware");

// User routes
const router = express.Router();

router.use(protect);

router.get("/team", getTeam);
router.route("/").get(getUsers).post(createUser);
router.route("/:id").get(getUserById).put(updateUser).delete(deleteUser);

module.exports = router;
