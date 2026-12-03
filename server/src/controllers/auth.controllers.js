const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

/**
 * - user register controller
 * - POST /api/auth/register
 */

const isProduction = process.env.NODE_ENV === "production";

const authCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  maxAge: 3 * 24 * 60 * 60 * 1000,
};

async function userRegisterController(req, res) {
  try {
    const {
      fullName,
      email,
      password,
      avatar,
      targetRole,
      experienceLevel,
      skills,
    } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email and password are required.",
      });
    }

    const isExists = await userModel.findOne({
      email: email,
    });

    if (isExists) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this Email.",
      });
    }

    const user = await userModel.create({
      fullName,
      email,
      password,
      avatar,
      targetRole,
      experienceLevel,
      skills,
    });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "3d",
    });

    res.cookie("token", token, authCookieOptions);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        targetRole: user.targetRole,
        experienceLevel: user.experienceLevel,
        skills: user.skills,
      },
      token,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

/**
 *  - user login controller
 *  - POST /api/auth/login
 */

async function userLoginController(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await userModel.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email or password is INVALID",
      });
    }

    const isValidPassword = await user.comparePassword(password);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Email or password is INVALID",
      });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "3d",
    });

    res.cookie("token", token, authCookieOptions);
    console.log("Login cookie set for response");

    res.status(200).json({
      success: true,
      message: "User Login successfully",
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        targetRole: user.targetRole,
        experienceLevel: user.experienceLevel,
        skills: user.skills,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

/**
 *  - user logout controller
 *  - POST /api/auth/logout
 */

async function userLogoutController(req, res) {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

/**
 * - user get controller
 * - GET /api/auth/me
 */


async function getCurrentUserController(req, res) {
  console.log("Current user endpoint reached");
  res.set("Cache-Control", "no-store");

  const user = req.user;

  return res.status(200).json({
    success: true,
    user: {
      _id: user._id,
      name: user.fullName,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      targetRole: user.targetRole,
      experienceLevel: user.experienceLevel,
      skills: user.skills,
      createdAt: user.createdAt,
    },
  });
}

/**
 * - user profile edit controller
 * - PUT /api/auth/profile
 */

async function updateProfileController(req, res) {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    const user = await userModel.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Update the existing database field
    user.fullName = name.trim();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        _id: user._id,
        name: user.fullName,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
}

module.exports = {
  userRegisterController,
  userLoginController,
  userLogoutController,
  getCurrentUserController,
  updateProfileController,
};
