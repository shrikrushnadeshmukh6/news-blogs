const categoryModel = require("../models/category");
const createErrorMessage = require("../utils/error-message");
const { validationResult } = require("express-validator");
const newsModel = require("../models/News");

const allCategory = async (req, res) => {
  try {
    const categories = await categoryModel.find({});

    res.render("admin/categories", {
      role: req.user?.role,
      categories,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
};

const addCategoryPage = async (req, res) => {
  res.render("admin/categories/create", { role: req.user.role, errors: 0 });
};
const addCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render("admin/categories/create", {
      role: req.user.role,

      errors: errors.array(),
    });
  }
  try {
    await categoryModel.create(req.body);
    res.redirect("/admin/category");
  } catch (err) {
    console.error(err); // log actual error
    res.status(500).send("Server Error");
  }
};

const updateCategoryPage = async (req, res) => {
  try {
    const category = await categoryModel.findById(req.params.id);
    if (!category) {
      return next(createErrorMessage("Category not found", 404));
    }
    res.render("admin/categories/update", {
      role: req.user.role,
      category,
      errors: 0,
    });
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

const updateCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const category = await categoryModel.findById(req.params.id);
    return res.render("admin/categories/update", {
      role: req.user.role,
      category,
      errors: errors.array(),
    });
  }
  try {
    const category = await categoryModel.findByIdAndUpdate(
      req.params.id,
      req.body,
    );
    if (!category) {
      return res.status(404).send("Category not found");
    }
    res.redirect("/admin/category");
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

const deleteCategory = async (req, res) => {
  const id = req.params.id;
  try {
    const category = await categoryModel.findById(id);
    if (!category) {
      return res.status(404).send("Category not found");
    }

    const article = await newsmodel.findOne({ category: id });
    if (article) {
      return res.status(400).json({
        success: false,
        message: "Category associated with articles",
      });
    }

    await categoryModel.findByIdAndDelete(id);

    req.flash("success", "Category deleted successfully");
    res.redirect("/admin/category");
  } catch (err) {
    return res.status(500).send("Server Error");
  }
};

module.exports = {
  allCategory,
  addCategoryPage,
  addCategory,
  updateCategoryPage,
  updateCategory,
  deleteCategory,
};
