const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

console.log("SERVER FILE LOADED ✅");

const authRoutes = require("./routes/authRoutes");
const billingRoutes = require("./routes/billingRoutes");
console.log("Billing routes loaded ✅");
const otScanRoutes = require("./routes/ot/scan.routes");
const otTimelineRoutes = require("./routes/ot/timeline.routes");
const adminRoutes = require("./routes/admin.routes");
console.log("OT timeline routes loaded ✅");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/ot", otScanRoutes);
console.log("OT scan routes loaded ✅");
app.use("/api/auth", authRoutes);
app.use("/api/ot", otTimelineRoutes);
app.use("/api/billing", billingRoutes); // 🔴 THIS LINE IS CRITICAL
app.use("/api/admin", adminRoutes);


mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully ✅"))
  .catch((err) => console.error(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});