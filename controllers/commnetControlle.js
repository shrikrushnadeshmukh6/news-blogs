const commentModel = require("../models/comment");
const newsModel = require("../models/News");

const createErrorMessage = require("../utils/error-message");
const { validationResult } = require("express-validator");
const allComments = async (req, res) => {
  try {
    const comments = await commentModel.find().populate("article", "title");

    console.log("All Comments:", comments);

    res.render("admin/comments", {
      comments,
      role: req.user.role,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

const updateCommnetStatus = async (req, res, next) => {
  try {
    const comment = await commnetModel.findByIdAndUpdate(req.params.id, {
      status: req.body.status,
    });
    if (!comment) {
      return next(createErrorMessage("comment Not Found", 404));
    }
    res.render("admin/comments", { role: req.user.role });
  } catch (error) {
    next(createErrorMessage("Error updataing comment satus", 500));
  }
};

const deleteComment = async (req, res) => {
  try {
    const comment = await commentModel.findByIdAndDelete(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
      data: comment,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error deleting comment",
      error: error.message,
    });
  }
};

module.exports = {
  allComments,
  updateCommnetStatus,
  deleteComment,
};
