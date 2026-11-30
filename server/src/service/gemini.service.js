const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Use the model that passed your connection test.
const GEMINI_MODEL = "gemini-3.5-flash-lite";

async function analyzeResume(resumeText) {
  if (!resumeText || !resumeText.trim()) {
    throw new Error("Resume text is empty. Unable to analyze.");
  }

  const prompt = `
You are an expert technical recruiter.

Analyze the following resume carefully.

Extract the candidate's information and return ONLY valid JSON.
Do not include Markdown, code fences, or explanations.

Use exactly this structure:

{
  "skills": ["skill1", "skill2"],
  "projects": [
    {
      "name": "Project name",
      "description": "Short description",
      "technologies": ["React", "Node.js"]
    }
  ],
  "experience": [
    {
      "company": "Company name",
      "role": "Job role",
      "duration": "Duration",
      "description": "Work description"
    }
  ],
  "education": [
    {
      "institution": "Institution name",
      "degree": "Degree",
      "status": "Completed or Pursuing",
      "expectedGraduation": "Year or empty string"
    }
  ],
  "targetRoles": ["Software Engineer", "Frontend Developer"]
}

If information is unavailable, return an empty array for that section.
Do not invent information.

RESUME:
${resumeText}
`;

  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`Starting Gemini resume analysis using ${GEMINI_MODEL}`);

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      if (!response.text) {
        throw new Error("Gemini returned an empty response.");
      }

      // Validate JSON before returning it to the controller.
      const parsedResponse = JSON.parse(response.text);

      console.log("Resume AI analysis completed successfully.");

      // Keep returning a string because your controller parses this JSON.
      return JSON.stringify(parsedResponse);
    } catch (error) {
      const status = Number(error.status || error.code);

      console.error("Gemini Analysis Error:", error.message);

      const isRetryable = [429, 500, 503].includes(status);

      if (!isRetryable || attempt === maxAttempts) {
        throw error;
      }

      const delay = 2000 * Math.pow(2, attempt - 1);

      console.log(
        `Retrying Gemini request (${attempt}/${maxAttempts}) in ${delay}ms`,
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

// Temporary connection test.
async function testGemini() {
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: "Reply with exactly: Gemini is working",
    });

    console.log("Gemini Test:", response.text);
  } catch (error) {
    console.error("Gemini Test Failed:", error);
  }
}

module.exports = { analyzeResume, testGemini };
