const axios = require("axios");

const analyzeWithAIService = async ({ resumeText, jobDescription }) => {
  const baseUrl = process.env.AI_SERVICE_URL;

  if (!baseUrl) {
    throw new Error("AI_SERVICE_URL is not configured");
  }

  const response = await axios.post(
    `${baseUrl}/analyze`,
    { resumeText, jobDescription },
    {
      timeout: 30000,
    }
  );

  return response.data;
};

module.exports = {
  analyzeWithAIService,
};