const userModel = require("../models/users");
const newsModel = require("../models/News");
const settingsModel = require("../models/settings");
const categoryModel = require("../models/category");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const dotenv = require("dotenv");
const createErrorMessage = require("../utils/error-message");
const fs = require("fs");
const path = require("path");
dotenv.config();
const loginPage = async (req, res) => {
  res.render("admin/login", { layout: false, errors: [] });
};

const adminLogin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render("admin/login", {
        layout: false,
        errors: errors.array(),
      });
    }
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).render("admin/login", {
        layout: false,
        error: "Username and password are required",
      });
    }

    // Find user by username
    const user = await userModel.findOne({ username });
    if (!user) {
      return next(createErrorMessage("UnAuthorized", 401));
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).render("admin/login", {
        layout: false,
        error: "Invalid username or password",
      });
    }

    // Generate JWT token

    const token = jwt.sign(
      { id: user._id, fullname: user.fullname, role: user.role },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" },
    );

    // Set token in cookie
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Redirect to dashboard
    res.redirect("/admin/dashboard");
  } catch (error) {
    console.log("Login Error:", error);
    res.status(500).render("admin/login", {
      layout: false,
      error: "Internal server error",
    });
  }
};

const logout = async (req, res) => {
  res.clearCookie("token");

  res.redirect("/admin");
};

const dashboard = async (req, res) => {
  try {
    let articleCount;

    if (req.user.role === "author") {
      articleCount = await newsModel.countDocuments({ author: req.user.id });
    } else {
      articleCount = await newsModel.countDocuments();
    }
    const categoryCount = await categoryModel.countDocuments();
    const userCount = await userModel.countDocuments();

    res.render("admin/users/dashboard", {
      role: req.user.role,
      fullname: req.user.fullname,
      articleCount,
      categoryCount,
      userCount,
    });
  } catch (err) {
    console.log("Dashboard Error:", err);
    res.status(500).send("INTERNAL SERVER ERROR");
  }
};

const settings = async (req, res) => {
  try {
    const settings = await settingsModel.findOne();

    res.render("admin/settings", { role: req.user.role, settings });
  } catch (error) {
    console.log("Setting  Error ", error);
    res.status(500).send("INTERNAL SERVER ERROR");
  }
};

const saveSettings = async (req, res) => {
  try {
    const { website_title, footer_description } = req.body;
    // handle file upload (multer) or plain input
    const website_logo = req.file?.filename || req.body.website_logo || "";

    // If no existing settings and no logo provided, require logo
    const existing = await settingsModel.findOne();
    if (!website_title || !footer_description || (!website_logo && !existing)) {
      return res.status(400).render("admin/settings", {
        role: req.user.role,
        settings: existing || {},
        error: "Website title, footer description and logo are required",
      });
    }

    let setting = existing;

    if (setting) {
      // Update existing settings
      // Delete old logo if new logo is provided
      if (website_logo && setting.website_logo) {
        const oldLogoPath = path.join(
          "./public/uploads/",
          setting.website_logo,
        );
        if (fs.existsSync(oldLogoPath)) {
          fs.unlinkSync(oldLogoPath);
        }
      }

      setting.website_title = website_title;
      if (website_logo) setting.website_logo = website_logo;
      setting.footer_description = footer_description;
      await setting.save();
    } else {
      // Create new settings
      setting = await settingsModel.create({
        website_title,
        website_logo,
        footer_description,
      });
    }

    res.redirect("/admin/settings");
  } catch (error) {
    console.log("Settings Error:", error);
    res.status(500).render("admin/settings", {
      role: req.user.role,
      error: "Internal server error",
    });
  }
};

const allUsers = async (req, res) => {
  const users = await userModel.find();
  res.render("admin/users", { users, role: req.user.role });
};
const addUserPage = async (req, res) => {
  res.render("admin/users/create", { role: req.user.role, errors: 0 });
};
const addUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render("admin/users/create", {
      role: req.user.role,
      errors: errors.array(),
    });
  }
  await userModel.create(req.body);
  res.redirect("/admin/users");
};
const updateUserPage = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).send("User NOT FOUND");
    }
    res.render("admin/users/update", { user, role: req.user.role, errors: 0 });
  } catch (error) {
    console.log(error);
    res.status(500).send("INternal Server Error");
  }
};
const updateUser = async (req, res) => {
  const id = req.params.id;

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render("admin/users/update", {
      role: req.user.role,
      user: req.user.body,
      errors: errors.array(),
    });
  }
  const { fullname, password, role } = req.body;
  try {
    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).send("user NOT FOUND");
    }
    user.fullname = fullname || user.fullname;
    if (password) {
      user.password = password;
    }

    user.role = role || user.role;
    await user.save();
    res.redirect("/admin/users");
  } catch (error) {
    console.log("Error:", error);
    res.status(500).send("INTERNAL SERVER ERROR");
  }
};
const deleteUser = async (req, res) => {
  const id = req.params.id;

  try {
    const user = await userModel.findByIdAndDelete(id);
    if (!user) {
      return next(createErrorMessage("User not found", 404));
    }

    const article = await newsModel.finOme({ author: id });

    if (article) {
      return res
        .status(400)
        .json({ success: false, message: "user is Accociate with articles" });
    }
    await user.deleteOne();

    res.json({ success: true });
  } catch (error) {
    res.status(500).send("INTERNAL SERVER ERROR");
  }
};

module.exports = {
  loginPage,
  adminLogin,
  logout,
  allUsers,
  addUserPage,
  addUser,
  updateUserPage,
  updateUser,
  deleteUser,
  dashboard,
  settings,
  saveSettings,
};
