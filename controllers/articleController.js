const newsModel = require("../models/News");
const categoryModel = require("../models/category");
const userModel = require("../models/users");
const fs = require("fs");
const path = require("path");
const createErrorMessage = require("../utils/error-message");
const { validationResult } = require("express-validator");

const allArticle = async (req, res, next) => {
  try {
    let articles;
    if (req.user.role == "admin") {
      articles = await newsModel
        .find()
        .populate("category", "name")
        .populate("author", "fullname");
    } else {
      articles = await newsModel
        .find({ author: req.user.id })
        .populate("category", "name")
        .populate("author", "fullname");
    }
    // res.json(articles);
    res.render("admin/articles", { role: req.user.role, articles });
  } catch (err) {
    // console.error(err);
    // res.status(500).send("Server Error");
    next(err);
  }
};
const addArticlePage = async (req, res, next) => {
  const categories = await categoryModel.find({});

  res.render("admin/articles/create", {
    role: req.user.role,
    categories,
    errors: 0,
  });
};
const addArticle = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const categories = await categoryModel.find({});
    return res.render("admin/articles/create", {
      role: req.user.role,
      categories,
      errors: errors.array(),
    });
  }
  try {
    const { title, content, category } = req.body;

    const article = new newsModel({
      title,
      content,
      category,
      author: req.user.id, // ObjectId
      image: req.file ? req.file.filename : null,
    });

    await article.save();
    res.redirect("/admin/article");
  } catch (err) {
    // console.error(err);
    // res.status(500).send("Server Error");
    next(err);
  }
};

const updateArticlePage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const article = await newsModel
      .findById(id)
      .populate("category", "name")
      .populate("author", "fullname");
    if (!article) {
      return res.status(404).send("Article not found");
    }
    if (req.user.role == "author") {
      if (req.user.id != article.author.id) {
        return next(createErrorMessage("UnAuthorized", 401));
      }
    }
    const categories = await categoryModel.find({});
    res.render("admin/articles/update", {
      role: req.user.role,
      article,
      categories,
      errors: 0,
    });
  } catch (err) {
    // console.error(err);
    // res.status(500).send("Server Error");
    next(err);
  }
};
const updateArticle = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const categories = await categoryModel.find({});
    return res.render("admin/articles/update", {
      role: req.user.role,
      categories,
      article: req.user.body,
      errors: errors.array(),
    });
  }
  try {
    const { id } = req.params;
    const { title, content, category } = req.body;

    const article = await newsModel.findById(id);
    if (!article) {
      return next(createErrorMessage("Article not found", 404));
    }

    // Allow admin or the original author to update
    if (
      req.user.role !== "admin" &&
      article.author.toString() !== req.user.id
    ) {
      return next(createErrorMessage("Article not found", 404));
    }

    article.title = title || article.title;
    article.content = content || article.content;
    article.category = category || article.category;

    if (req.file && req.file.filename) {
      const imagePath = path.join(
        __dirname,
        "..",
        "public",
        "uploads",
        article.image,
      );
      if (fs.existsSync(imagePath)) {
        fs.unlink(imagePath, (err) => {
          if (err) console.error("Error deleting old image:", err);
        });
      }
    }
    await article.save();
    return res.redirect("/admin/article");
  } catch (err) {
    // console.error(err);
    // return res.status(500).send("Server Error");
    next(err);
  }
};
const deleteArticle = async (req, res, next) => {
  try {
    const article = await newsModel.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    // Authorization
    if (
      req.user.role !== "admin" &&
      article.author.toString() !== req.user.id
    ) {
      return next(createErrorMessage("Forbidden", 403));
    }

    // Delete image from disk
    if (article.image) {
      const imagePath = path.join(
        __dirname,
        "..",
        "public",
        "uploads",
        article.image,
      );

      if (fs.existsSync(imagePath)) {
        fs.unlink(imagePath, (err) => {
          if (err) console.error("Error deleting image file:", err);
        });
      }
    }

    await newsModel.findByIdAndDelete(req.params.id);

    return res.status(200).json({ message: "Article deleted successfully" });
  } catch (err) {
    // console.error(err);
    // return res.status(500).json({ message: "Server Error" });
    next(err);
  }
};

module.exports = {
  allArticle,
  addArticlePage,
  addArticle,
  updateArticlePage,
  updateArticle,
  deleteArticle,
};
