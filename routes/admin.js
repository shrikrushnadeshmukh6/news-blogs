const express = require("express");
const { route } = require("./frontend");
const router = express.Router();

const userController = require("../controllers/userController");
const articleController = require("../controllers/articleController");
const categoryController = require("../controllers/categoryController");
const commnetControlle = require("../controllers/commnetControlle");
const isLoggedIn = require("../middleware/isLogin");
const upload = require("../middleware/multer");
const isAdmin = require("../middleware/isAdmin");
const isValid = require("../middleware/validation");
//loin routes
router.get("/", userController.loginPage);
router.post("/index", isValid.loginvalidation, userController.adminLogin);
router.get("/logout", userController.logout);
router.get("/dashboard", isLoggedIn, userController.dashboard);
router.get("/settings", isLoggedIn, isAdmin, userController.settings);
router.post(
  "/save-settings",
  isLoggedIn,
  isAdmin,
  upload.single("website_logo"),
  userController.saveSettings,
);

//users routes

router.get("/users", isLoggedIn, isAdmin, userController.allUsers);
router.get(
  "/add-user",
  isLoggedIn,
  isAdmin,

  userController.addUserPage,
);
router.post(
  "/add-user",
  isLoggedIn,
  isAdmin,
  isValid.UserValidation,
  userController.addUser,
);
router.get(
  "/update-user/:id",
  isLoggedIn,
  isAdmin,
  userController.updateUserPage,
);
router.post(
  "/update-user/:id",
  isLoggedIn,
  isAdmin,
  isValid.UserUpdateValidation,
  userController.updateUser,
);
router.delete(
  "/delete-user/:id",
  isLoggedIn,
  isAdmin,
  userController.deleteUser,
);

//category routes
// category routes
router.get("/category", isLoggedIn, isAdmin, categoryController.allCategory);
router.get(
  "/add-category",
  isLoggedIn,
  isAdmin,
  categoryController.addCategoryPage,
);
router.post(
  "/add-category",
  isLoggedIn,
  isValid.categoryValidation,
  isAdmin,
  categoryController.addCategory,
);

router.get(
  "/update-category/:id",
  isLoggedIn,
  isAdmin,
  categoryController.updateCategoryPage,
);

router.post(
  "/update-category/:id",
  isLoggedIn,
  isAdmin,
  isValid.categoryValidation,
  categoryController.updateCategory,
);

router.get(
  "/delete-category/:id",
  isLoggedIn,
  isAdmin,
  categoryController.deleteCategory,
);

//news routes
router.get("/article", isLoggedIn, articleController.allArticle);
router.get("/add-article", isLoggedIn, articleController.addArticlePage);
router.post(
  "/add-article",
  isLoggedIn,
  upload.single("image"),
  isValid.articleValidation,
  articleController.addArticle,
);
router.get(
  "/update-article/:id",
  isLoggedIn,
  articleController.updateArticlePage,
);
router.post(
  "/update-article/:id",
  isLoggedIn,
  isValid.articleValidation,
  upload.single("image"),
  articleController.updateArticle,
);
router.delete(
  "/delete-article/:id",
  isLoggedIn,
  articleController.deleteArticle,
);

//commments routes

router.get("/comments", isLoggedIn, commnetControlle.allComments);
router.put(
  "/update-comment-status/:id",
  isLoggedIn,
  commnetControlle.updateCommnetStatus,
);
router.get("/delete-comment/:id", isLoggedIn, commnetControlle.deleteComment);

// 404 middleware

router.use(isLoggedIn, (req, res, next) => {
  res.status(404).render("admin/404", {
    message: "Page Not Found",
    role: req.user?.role || null,
  });
});

router.use(isLoggedIn, (err, req, res, next) => {
  console.log(err.stack);
  const status = err.status || 500;
  let view;
  switch (status) {
    case 401:
      view = "admin/401";
    case 404:
      view = "admin/404";

    case 500:
      view = "admin/500";
    default:
      view = "admin/500";
  }

  res.status(status).render("admin/500", {
    message: err.message || "Internal Server Error",
    role: req.user?.role || null,
  });
});

// router.use(isLoggedIn, (err, req, res, next) => {
//   console.log(err.stack);
//   res.status(500).render("admin/500", {
//     message: err.message || "Internal Server Error",
//     role: req.user?.role || null,
//   });
// });

module.exports = router;
