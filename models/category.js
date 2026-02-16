const mongoose = require("mongoose");

const slugify = require("slugify");
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true, 
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

categorySchema.pre("validate", async function () {
  this.slug = slugify(this.name, { lower: true });
});

module.exports = mongoose.model("Category", categorySchema);
