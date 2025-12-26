const mongoose = require("mongoose");

const billSchema = new mongoose.Schema(
  {
    // ===== Patient Details =====
    patientName: { type: String, required: true },
    uhid: { type: String, required: true },
    age: { type: Number, required: true },
    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "OTHER"],
      required: true,
    },

    // ===== Operation Details =====
    procedureName: { type: String, required: true },

    // ===== Billing =====
    amount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PAID"],
      default: "UNPAID",
    },

    // ===== QR =====
    qrCodeData: { type: String }, // JSON string
    qrGeneratedAt: { type: Date },

    // ===== Bill Status =====
    billStatus: {
      type: String,
      enum: ["ACTIVE", "CANCELLED", "COMPLETED"],
      default: "ACTIVE",
    },

    // ===== Cancellation =====
    cancelledAt: Date,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    cancellationRemarks: String,

    // ===== Audit =====
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bill", billSchema);