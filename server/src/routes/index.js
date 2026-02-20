const express = require("express");
const resumeRoutes = require("./resumeRoutes");
const analysisRoutes = require("./analysisRoutes");

const router = express.Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.use(resumeRoutes);
router.use(analysisRoutes);

module.exports = router;