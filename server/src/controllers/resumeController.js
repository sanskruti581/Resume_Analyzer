const path = require("path");
const Resume = require("../models/Resume");

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No resume file uploaded" });
    }

    const resume = await Resume.create({
      filename: req.file.originalname,
      filePath: path.relative(process.cwd(), req.file.path),
      mimeType: req.file.mimetype,
    });

    return res.status(201).json({
      resumeId: resume._id,
      filename: resume.filename,
      uploadedAt: resume.uploadedAt,
    });
  } catch (error) {
    return next(error);
  }
};

const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }

    return res.json(resume);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  uploadResume,
  getResumeById,
};