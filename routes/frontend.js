const express = require("express");
const router = express.Router();

const siteController = require("../controllers/siteController");
const loadcommonData = require("../middleware/loadCommonData");
const isLoggedIn = require("../middleware/isLogin");
router.use(loadcommonData);

router.get("/", siteController.index);
router.get("/category/:name", siteController.articleByCategories);
router.get("/single/:id", siteController.singleArticle);
router.get("/search", siteController.search);
router.get("/author/:name", siteController.author);
router.post("/single/:id/comment", siteController.addComnet);

router.get("/testing", siteController.testing);

// 404 middleware

router.use(isLoggedIn, (req, res, next) => {
  res.status(404).render("admin/404", {
    message: "Page Not Found",
    role: req.user?.role || null,
  });
});

//500 Error Handeling
router.use((err, req, res, next) => {
  console.log(err.stack);
  const status = err.status || 500;

  res.status(status).render("errors", {
    message: err.message || "Internal Server Error",
    status: status,
  });
});

module.exports = router;
