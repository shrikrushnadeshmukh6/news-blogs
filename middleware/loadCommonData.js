const newsModel = require("../models/News");
const categoryModel = require("../models/category");
const settingsModel = require("../models/settings");
const NodeCache = require("node-cache");

const myCache = new NodeCache();

const loadCommonData = async (req, res, next) => {
  try {
    var latestNews = myCache.get("latestNewsCache");
    var categories = myCache.get("categoriesCache");
    var settings = myCache.get("settingsCache");

    if (!latestNews && !categories && !settings) {
      const settings = await settingsModel.findOne().lean();
      const latestNews = await newsModel
        .find()
        .populate("category", { name: 1, slug: 1 })
        .populate("author", "fullname")
        .sort({ careatedAt: -1 })
        .limit(5)
        .lean();

      const categoriesInUse = await newsModel.distinct("category");
      const categories = await categoryModel
        .find({
          _id: { $in: categoriesInUse },
        })
        .lean();

      myCache.set("latestNewsCache", latestNews, 60 * 60);
      myCache.set("categoriesCache", categories, 60 * 60);
      myCache.set("settingsCache", settings, 3600);
    }

    res.locals.settings = settings;
    res.locals.latestNews = latestNews;
    res.locals.categories = categories;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = loadCommonData;
