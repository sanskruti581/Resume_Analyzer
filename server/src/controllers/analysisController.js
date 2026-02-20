const path = require("path");
const Analysis = require("../models/Analysis");
const Resume = require("../models/Resume");
const { extractTextFromFile } = require("../utils/fileParser");
const { analyzeWithAIService } = require("../services/aiService");

const analyzeMatch = async (req, res, next) => {
  try {
    const { resumeId, jobDescription } = req.body;

    if (!resumeId || !jobDescription || !jobDescription.trim()) {
      return res.status(400).json({
        error: "resumeId and jobDescription are required",
      });
    }

    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }

    const absolutePath = path.resolve(process.cwd(), resume.filePath);
    const resumeText = await extractTextFromFile(absolutePath);

    const aiResponse = await analyzeWithAIService({
      resumeText,
      jobDescription,
    });

    const analysis = await Analysis.create({
      resumeId,
      jobDescription,
      matchScore: aiResponse.matchScore ?? 0,
      sectionScores: {
        skills: aiResponse.sectionScores?.skills ?? 0,
        experience: aiResponse.sectionScores?.experience ?? 0,
        education: aiResponse.sectionScores?.education ?? 0,
      },
      matchedSkills: aiResponse.matchedSkills ?? [],
      missingSkills: aiResponse.missingSkills ?? [],
      neutralSkills: aiResponse.neutralSkills ?? [],
      suggestions: aiResponse.suggestions ?? [],
    });

    return res.status(201).json({
      resultId: analysis._id,
      analysis,
    });
  } catch (error) {
    return next(error);
  }
};

const getResultById = async (req, res, next) => {
  try {
    const result = await Analysis.findById(req.params.id).populate(
      "resumeId",
      "filename uploadedAt"
    );

    if (!result) {
      return res.status(404).json({ error: "Analysis result not found" });
    }

    return res.json(result);
  } catch (error) {
    return next(error);
  }
};

const getHistory = async (_req, res, next) => {
  try {
    const history = await Analysis.find()
      .sort({ createdAt: -1 })
      .populate("resumeId", "filename")
      .select("matchScore createdAt resumeId");

    const formatted = history.map((item) => ({
      id: item._id,
      resumeId: item.resumeId?._id ?? null,
      resumeName: item.resumeId?.filename ?? "Unknown",
      matchScore: item.matchScore,
      date: item.createdAt,
    }));

    return res.json(formatted);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  analyzeMatch,
  getResultById,
  getHistory,
};