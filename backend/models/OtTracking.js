const mongoose = require("mongoose");

const stageSchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    inTime: { type: Date, required: true },
    outTime: { type: Date },
    remarks: { type: String, default: "" },
    scannedBy: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      role: String
    }
  },
  { _id: false }
);

const otTrackingSchema = new mongoose.Schema(
  {
    patientId: {
  type: String,
  required: true,
  unique: true
},


    currentStageIndex: {
      type: Number,
      default: 0
    },

    stages: {
      type: [stageSchema],
      default: []
    },

    completed: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);


module.exports = mongoose.model("OtTracking", otTrackingSchema);
