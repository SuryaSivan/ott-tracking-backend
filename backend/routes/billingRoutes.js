const express = require("express");
const QRCode = require("qrcode");
const Bill = require("../models/Bill");

const auth = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

/**
 * ============================
 * CREATE BILL
 * ADMIN / BILLING
 * ============================
 */
router.post(
  "/create",
  auth,
  authorize("ADMIN", "BILLING"),
  async (req, res) => {
    try {
      const {
        patientName,
        uhid,
        age,
        gender,
        procedureName,
        amount,
      } = req.body;

      if (
        !patientName ||
        !uhid ||
        !age ||
        !gender ||
        !procedureName ||
        !amount
      ) {
        return res.status(400).json({ message: "All fields are required" });
      }

      const bill = await Bill.create({
        patientName,
        uhid,
        age,
        gender,
        procedureName,
        amount,
        createdBy: req.user.id,
      });

      res.status(201).json({
        message: "Bill created successfully ✅",
        bill,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

/**
 * ============================
 * LIST ALL BILLS
 * ADMIN / BILLING
 * ============================
 */
router.get(
  "/all",
  auth,
  authorize("ADMIN", "BILLING"),
  async (req, res) => {
    try {
      const bills = await Bill.find().sort({ createdAt: -1 });
      res.json(bills);
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

/**
 * ============================
 * MARK BILL AS PAID + GENERATE QR
 * ADMIN / BILLING
 * ============================
 */
router.put(
  "/pay/:id",
  auth,
  authorize("ADMIN", "BILLING"),
  async (req, res) => {
    try {
      const bill = await Bill.findById(req.params.id);

      if (!bill) {
        return res.status(404).json({ message: "Bill not found" });
      }

      if (bill.paymentStatus === "PAID") {
        return res.status(400).json({ message: "Already paid" });
      }

      bill.paymentStatus = "PAID";

      const qrPayload = {
        billId: bill._id,
        patientName: bill.patientName,
        uhid: bill.uhid,
        age: bill.age,
        gender: bill.gender,
        procedureName: bill.procedureName,
        generatedAt: new Date(),
      };

      bill.qrCodeData = JSON.stringify(qrPayload);
      bill.qrGeneratedAt = new Date();

      await bill.save();

      const qrImage = await QRCode.toDataURL(bill.qrCodeData);

      res.json({
        message: "Payment successful & QR generated ✅",
        bill,
        qrImage,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

/**
 * ============================
 * CANCEL BILL (PAID OR UNPAID)
 * ADMIN / BILLING
 * ============================
 */
router.put(
  "/cancel/:id",
  auth,
  authorize("ADMIN", "BILLING"),
  async (req, res) => {
    try {
      const { remarks } = req.body;

      if (!remarks) {
        return res
          .status(400)
          .json({ message: "Cancellation remarks required" });
      }

      const bill = await Bill.findById(req.params.id);

      if (!bill) {
        return res.status(404).json({ message: "Bill not found" });
      }

      if (bill.billStatus === "CANCELLED") {
        return res.status(400).json({ message: "Already cancelled" });
      }

      bill.billStatus = "CANCELLED";
      bill.cancelledAt = new Date();
      bill.cancelledBy = req.user.id;
      bill.cancellationRemarks = remarks;

      await bill.save();

      res.json({
        message: "Bill cancelled successfully ❌",
        bill,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

/**
 * ============================
 * GET SINGLE BILL
 * ADMIN / BILLING / DOCTOR / NURSE
 * ============================
 */
router.get(
  "/:id",
  auth,
  authorize("ADMIN", "BILLING", "DOCTOR", "NURSE"),
  async (req, res) => {
    try {
      const bill = await Bill.findById(req.params.id);
      if (!bill) {
        return res.status(404).json({ message: "Bill not found" });
      }
      res.json(bill);
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;