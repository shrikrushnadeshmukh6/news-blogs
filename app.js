const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const ejs = require("ejs");
const cookieParser = require("cookie-parser");
const minifyHTML = require("express-minify-html-terser");
var compression = require("compression");
const session = require("express-session");

const expressLayouts = require("express-ejs-layouts");
const flash = require("connect-flash");
require("dotenv").config();

// midlewares
app.use(
  compression({
    level: 9,
    threshold: 10 * 1024,
  }),
);
app.use(
  minifyHTML({
    override: true,
    exception_url: false,
    htmlMinifier: {
      removeComments: true,
      collapseWhitespace: true,
      collapseBooleanAttributes: true,
      removeAttributeQuotes: true,
      removeEmptyAttributes: true,
      minifyJS: true,
    },
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(expressLayouts);
app.use(express.static(path.join(__dirname, "public"), { maxAge: "1d" }));
app.use(cookieParser());

//midlewates
app.set("layout", "layout");
app.set("view engine", "ejs");
mongoose.connect(process.env.MONGODB_URI);

//routes

app.use("/admin", (req, res, next) => {
  res.locals.layout = "admin/layout";
  next();
});

app.use("/admin", require("./routes/admin"));

app.use("/", require("./routes/frontend"));
app.listen(3000, () => {
  console.log(" Server Started on http://localhost:3000");
});
