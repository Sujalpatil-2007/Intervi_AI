const fs = require("fs");
const Resume = require("../models/resume.model");

const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require("../service/cloudinary.service");

const { extractTextFromPDF } = require("../service/pdf.service");
const { analyzeResume } = require("../service/gemini.service");

async function uploadResumeController(req, res) {
  let cloudinaryResponse = null;
  let newResume = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume.",
      });
    }

    console.log("Starting resume upload:", req.file.originalname);

    // 1. Upload PDF to Cloudinary
    cloudinaryResponse = await uploadToCloudinary(req.file.path);

    // 2. Extract PDF text
    const extractedText = await extractTextFromPDF(req.file.path);

    if (!extractedText || !extractedText.trim()) {
      throw new Error("Could not extract text from this PDF.");
    }

    // 3. Find previous resume
    const existingResume = await Resume.findOne({
      user: req.user._id,
    });

    // 4. Save resume before AI analysis
    newResume = await Resume.create({
      user: req.user._id,
      title: req.body.title || "My Resume",

      originalFileName: req.file.originalname,
      fileUrl: cloudinaryResponse.secure_url,
      publicId: cloudinaryResponse.public_id,

      fileSize: req.file.size,
      mimeType: req.file.mimetype,

      extractedText,

      parsedSkills: [],
      parsedProjects: [],
      parsedExperience: [],
      parsedEducation: [],
      suggestedRoles: [],

      aiAnalysis: {},
      status: "processing",
    });

    // 5. Replace previous resume only after the new one is saved
    if (existingResume) {
      try {
        if (existingResume.publicId) {
          await deleteFromCloudinary(existingResume.publicId);
        }

        await Resume.findByIdAndDelete(existingResume._id);
      } catch (cleanupError) {
        console.error("Old resume cleanup failed:", cleanupError);
      }
    }

    // 6. Run Gemini analysis separately
    try {
      const aiResponse = await analyzeResume(extractedText);

      const cleanedResponse = aiResponse
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const parsed = JSON.parse(cleanedResponse);

      // 7. Update resume with AI analysis
      newResume.parsedSkills = parsed.skills || [];
      newResume.parsedProjects = parsed.projects || [];
      newResume.parsedExperience = parsed.experience || [];
      newResume.parsedEducation = parsed.education || [];
      newResume.suggestedRoles = parsed.targetRoles || [];
      newResume.aiAnalysis = parsed;
      newResume.status = "completed";

      await newResume.save();

      console.log("Resume uploaded and analyzed successfully.");

      return res.status(201).json({
        success: true,
        message: "Resume uploaded and analyzed successfully.",
        analysisAvailable: true,
        resume: newResume,
      });
    } catch (aiError) {
      // AI failure should not cancel a successful PDF upload
      console.error("Resume AI Analysis Error:", aiError);

      newResume.status = "uploaded";
      await newResume.save();

      return res.status(201).json({
        success: true,
        message:
          "Resume uploaded successfully. AI analysis is temporarily unavailable.",
        analysisAvailable: false,
        resume: newResume,
      });
    }
  } catch (error) {
    console.error("Resume Upload Error:", error);

    // Remove newly uploaded Cloudinary file if saving failed
    if (cloudinaryResponse && !newResume) {
      try {
        await deleteFromCloudinary(cloudinaryResponse.public_id);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError);
      }
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to upload resume.",
    });
  } finally {
    // Always remove temporary local PDF
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (fileError) {
        console.error("Temporary file cleanup failed:", fileError);
      }
    }
  }
}

async function getMyResumeController(req, res) {
  try {
    const resume = await Resume.findOne({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    return res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function deleteResumeController(req, res) {
  try {
    const resume = await Resume.findOne({
      user: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    if (resume.publicId) {
      await deleteFromCloudinary(resume.publicId);
    }

    await Resume.findByIdAndDelete(resume._id);

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

module.exports = {
  uploadResumeController,
  getMyResumeController,
  deleteResumeController,
};
