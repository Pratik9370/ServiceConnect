const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const authRoutes = require("./routes/authRoutes");
const healthRoutes = require("./routes/healthRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const adminCategoryRoutes = require("./routes/adminCategoryRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const { serviceRouter, providerRouter } = require("./routes/discoveryRoutes");
const providerProfileRoutes = require("./routes/providerProfileRoutes");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(helmet());
app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/providers/services", serviceRoutes);
app.use("/api/services", serviceRouter);
app.use("/api/providers/profile", providerProfileRoutes);
app.use("/api/providers", providerRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
