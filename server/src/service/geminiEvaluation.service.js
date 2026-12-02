const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = "gemini-3.6-flash";
const MAX_ATTEMPTS = 3;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const evaluateInterview = async (prompt) => {
  if (!prompt || typeof prompt !== "string") {
    throw new Error("Evaluation prompt is invalid.");
  }

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      console.log(`Generating interview evaluation using ${MODEL}`);

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      let text = response.text;

      if (!text) {
        throw new Error("Gemini returned an empty response.");
      }

      text = text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const evaluation = JSON.parse(text);

      // Basic response validation
      if (
        typeof evaluation.overallScore !== "number" ||
        !Array.isArray(evaluation.questionEvaluations)
      ) {
        throw new Error("Gemini returned an invalid evaluation structure.");
      }

      return evaluation;
    } catch (error) {
      const status = Number(error.status || error.code);
      const errorMessage = error.message || "";

      console.error("Gemini Evaluation Error:", errorMessage);

      // Daily quota exhausted: don't retry.
      const dailyQuotaExceeded =
        status === 429 &&
        (/per day.*limit exceeded/i.test(errorMessage) ||
          /requests per day/i.test(errorMessage) ||
          /GenerateRequestsPerDay/i.test(errorMessage));

      if (dailyQuotaExceeded) {
        const quotaError = new Error(
          "Your interview is completed, but AI evaluation is temporarily unavailable because the Gemini daily quota has been reached. Please try again after the quota resets.",
        );

        quotaError.status = 429;
        quotaError.code = "DAILY_QUOTA_EXCEEDED";

        throw quotaError;
      }

      // Don't repeatedly send requests when rate-limited.
      if (status === 429) {
        const rateLimitError = new Error(
          "Gemini API rate limit reached. Please try again later.",
        );

        rateLimitError.status = 429;
        rateLimitError.code = "RATE_LIMITED";

        throw rateLimitError;
      }

      // Retry temporary server errors only.
      if (status === 503 || status === 500) {
        if (attempt === MAX_ATTEMPTS) {
          throw new Error(
            "Gemini is temporarily unavailable. Please try again later.",
          );
        }

        const waitTime = 2000 * Math.pow(2, attempt - 1);

        console.log(
          `Gemini temporary error. Retrying in ${waitTime / 1000} seconds...`,
        );

        await delay(waitTime);
        continue;
      }

      throw error;
    }
  }
};

module.exports = {
  evaluateInterview,
};
