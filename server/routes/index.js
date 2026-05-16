const express = require("express");
const router = express.Router();

router.use("/admin", require("./adminRoutes"));
router.use("/", require("./userRoutes"));


module.exports = router;