const express = require("express");
const {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
} = require("../controllers/client.controller");
const { protect, authorizeRoles } = require("../middleware/auth.middleware");

// Client routes
const router = express.Router();

router.use(protect, authorizeRoles("admin", "designer"));

router.route("/").get(getClients).post(createClient);
router.route("/:id").get(getClientById).put(updateClient).delete(deleteClient);

module.exports = router;
