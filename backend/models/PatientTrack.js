const mongoose = require("mongoose");

const stageSchema = new mongoose.Schema({
  stage: {
    type: String,
    enum: [
      "DAYCARE_IN",
      "DAYCARE_OUT",
      "OT_IN",
      "OT_OUT",
      "RECOVERY_IN",
      "RECOVERY_OUT"
    ],
    required: true
  },
  enteredAt: {
    type: Date,
    required: true
  },
  exitedAt: {
    type: Date
  },
  remarks: {
    type: String
  },
  scannedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }
});

const patientTrackSchema = new mongoose.Schema(
  {
    billId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bill",
      required: true,
      unique: true
    },
    patientId: String,
    patientName: String,
    age: Number,

    currentStage: {
      type: String,
      default: null
    },

    stages: [stageSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("PatientTrack", patientTrackSchema);