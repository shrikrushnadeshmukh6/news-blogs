const mongoose = require("mongoose");

const categoryModel = require("../models/category");
const newsModel = require("../models/News");
const userModel = require("../models/users");
const commentModel = require("../models/comment");
const settingModel = require("../models/settings");
const paginate = require("../utils/paginate");
const createErrorMessage = require("../utils/error-message");
const index = async (req, res) => {
  const paginatedNews = await paginate(
    newsModel,
    {},
    req.query,
    {
      populate: [
        { path: "category", select: "name slug" },
        { path: "author", select: "fullname" },
      ],
    },
    { sort: "-createdAt" },
  );

  const settings = await settingModel.findOne();
  const latestNews = await newsModel
    .find()
    .populate("category", { name: 1, slug: 1 })
    .populate("author", "fullname")
    .sort({ careatedAt: -1 })
    .limit(5);

  const categoriesInUse = await newsModel.distinct("category");
  const categories = await categoryModel.find({
    _id: { $in: categoriesInUse },
  });

  // res.json({ paginatedNews, categories, latestNews, settings });
  res.render("index", {
    paginatedNews,
    categories,
    latestNews,
    settings,
    query: req.query,
  });
};

const articleByCategories = async (req, res, next) => {
  const category = await categoryModel.findOne({ slug: req.params.name });
  if (!category) {
    // return res.status(404).send("Category Not Found");
    return next(createErrorMessage("Category Not Found", 404));
  }

  const paginatedNews = await paginate(
    newsModel,
    { category: category._id },
    req.query,
    {
      populate: [
        { path: "category", select: "name slug" },
        { path: "author", select: "fullname" },
      ],
    },
    { sort: "-createdAt" },
  );
  res.render("category", { paginatedNews, category, query: req.query });
};

const singleArticle = async (req, res, next) => {
  const singleNews = await newsModel
    .findById(req.params.id)
    .populate("category", { name: 1, slug: 1 })
    .populate("author", "fullname")
    .sort({ createdAt: -1 });

  if (!singleNews) return next(createErrorMessage("Article Not Found", 404));

  const comments = await commentModel
    .find({ article: req.params.id, status: "Approved" })
    .sort("-createdAt");

  // const categoriesInUse = await newsModel.distinct("category");
  // const categories = await categoryModel.find({
  //   _id: { $in: categoriesInUse },
  // });
  // res.json({ singleNews, comments });
  res.render("single", { singleNews, comments });
};
const search = async (req, res) => {
  const searchQuery = req.query.search || "";

  const paginatedNews = await paginate(
    newsModel,
    {
      $or: [
        { title: { $regex: searchQuery, $options: "i" } },
        { content: { $regex: searchQuery, $options: "i" } },
      ],
    },
    req.query,
    {
      populate: [
        { path: "category", select: "name slug" },
        { path: "author", select: "fullname" },
      ],
    },
    { sort: "-createdAt" },
  );

  const categoriesInUse = await newsModel.distinct("category");
  const categories = await categoryModel.find({
    _id: { $in: categoriesInUse },
  });

  res.render("search", {
    paginatedNews,
    categories,
    searchQuery,
    query: req.query,
  });
};

const author = async (req, res, next) => {
  const author = await userModel.findOne({ _id: req.params.name });
  const { name } = req.params;

  if (!mongoose.Types.ObjectId.isValid(name)) {
    return next(createErrorMessage("Category Not Found", 404));

    // return res.status(404).render("404");
  }

  const paginatedNews = await paginate(
    newsModel,
    { author: req.params.name },
    req.query,
    {
      populate: [
        { path: "category", select: "name slug" },
        { path: "author", select: "fullname" },
      ],
    },
    { sort: "-createdAt" },
  );

  res.render("author", { paginatedNews, author, query: req.query });
};

const single = async (req, res) => {};
const addComnet = async (req, res) => {
  try {
    const { name, email, content } = req.body;

    const comment = new commentModel({
      name,
      email,
      content,
      article: req.params.id,
    });

    await comment.save();
    res.redirect(`/single/${req.params.id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error adding comment");
  }
};

const testing = async (req, res) => {
  // res.send("this is long string".repeat(50000));
  const news = await newsModel.find();
  res.json(news);
};

module.exports = {
  index,
  articleByCategories,
  singleArticle,
  search,
  author,
  single,
  addComnet,
  testing,
};
