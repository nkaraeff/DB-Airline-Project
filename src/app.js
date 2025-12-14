require("dotenv").config();
const express = require("express");
const path = require("path");
const exphbs = require("express-handlebars");

const userRoutes = require("./routes/user");
const adminRoutes = require("./routes/admin");
const pageRoutes = require("./routes/page.routes");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.locals.isAdmin = req.originalUrl.startsWith("/admin");
  next();
});

app.engine("hbs", exphbs.engine({
  extname: "hbs",
  defaultLayout: "main",
  layoutsDir: path.join(__dirname, "views/layouts")
}));
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

app.use("/", pageRoutes);

app.use("/api", userRoutes);
app.use("/api/admin", adminRoutes);

app.use((err, req, res, next) => {
  const status = err.status || 500;

  if (status >= 500) console.error(err);

  res.status(status).json({
    message: err.message || "Internal Server Error",
    code: err.code || "SERVER_ERROR",
  });
});
app.use((err, req, res, next) => {
  const status = err.status || 500;

  if (status >= 500) console.error(err);

  res.status(status).json({
    message: err.message || "Internal Server Error",
    code: err.code || "SERVER_ERROR",
  });
});


app.listen(3000, () => {
  console.log("Server running on port 3000");
});
