const { body } = require("express-validator");

/* LOGIN VALIDATION */
const loginvalidation = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .matches(/^\S+$/)
    .withMessage("Username can't contain spaces")
    .isLength({ min: 5, max: 12 })
    .withMessage("Username must be 5 to 12 characters long"),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 5, max: 12 })
    .withMessage("Password must be 5 to 12 characters long"),
];

/* USER CREATE VALIDATION */
const UserValidation = [
  body("fullname")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 5, max: 25 })
    .withMessage("Full name must be 5 to 25 characters long"),

  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .matches(/^\S+$/)
    .withMessage("Username can't contain spaces")
    .isLength({ min: 5, max: 12 })
    .withMessage("Username must be 5 to 12 characters long"),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 5, max: 12 })
    .withMessage("Password must be 5 to 12 characters long"),

  body("role")
    .trim()
    .notEmpty()
    .withMessage("Role is required")
    .isIn(["author", "admin"])
    .withMessage("Role must be author or admin"),
];

/* USER UPDATE VALIDATION */
const UserUpdateValidation = [
  body("fullname")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 5, max: 25 })
    .withMessage("Full name must be 5 to 25 characters long"),

  body("password")
    .optional({ checkFalsy: true })
    .isLength({ min: 5, max: 12 })
    .withMessage("Password must be 5 to 12 characters long"),

  body("role")
    .trim()
    .notEmpty()
    .withMessage("Role is required")
    .isIn(["author", "admin"])
    .withMessage("Role must be author or admin"),
];

/* CATEGORY VALIDATION */
const categoryValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .isLength({ min: 5, max: 25 })
    .withMessage("Category name must be 5 to 25 characters long"),

  body("description")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Description must be at most 100 characters"),
];

/* ARTICLE VALIDATION */
const articleValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 5, max: 100 })
    .withMessage("Title must be 5 to 100 characters long"),

  body("content")
    .trim()
    .notEmpty()
    .withMessage("Content is required")
    .isLength({ min: 50 })
    .withMessage("Content must be 50 to 1500 characters long"),

  body("category")
    .notEmpty()
    .withMessage("Category is required")
    .isMongoId()
    .withMessage("Category must be a valid ID"),

  body("image").custom((value, { req }) => {
    if (!req.file) return true;

    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowed.includes(req.file.mimetype)) {
      throw new Error("Image must be jpeg, png, gif, or webp");
    }

    const maxSize = 2 * 1024 * 1024; // 2MB
    if (req.file.size > maxSize) {
      throw new Error("Image must be 2MB or smaller");
    }

    return true;
  }),
];

module.exports = {
  loginvalidation,
  UserValidation,
  UserUpdateValidation,
  categoryValidation,
  articleValidation,
};
