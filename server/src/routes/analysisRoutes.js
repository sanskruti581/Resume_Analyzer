const express = require("express");
const {
  analyzeMatch,
  getResultById,
  getHistory,
} = require("../controllers/analysisController");

const router = express.Router();

router.post("/analyze-match", analyzeMatch);
router.get("/results/:id", getResultById);
router.get("/history", getHistory);

module.exports = router;