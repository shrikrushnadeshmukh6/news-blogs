const mongoose = require("mongoose");
const bcryptjs = require("bcryptjs");
const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
      enum: ["admin", "author"],
      default: "author",
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  // if password not modified, do nothing
  if (!this.isModified("password")) return;

  // hash password
  this.password = await bcryptjs.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (password) {
  return bcryptjs.compare(password, this.password);
};

module.exports = mongoose.model("User", userSchema);
