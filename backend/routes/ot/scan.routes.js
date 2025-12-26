const express = require("express");
const router = express.Router();

const OtTracking = require("../../models/OtTracking");
const { OT_STAGES } = require("../../constants/otStages");
const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

/**
 * POST /api/ot/scan/:patientId
 * Doctor / Nurse scans → move to next stage
 * 🔒 Double-scan safe (atomic lock)
 */
router.post(
  "/scan/:patientId",
  authMiddleware,
  roleMiddleware("DOCTOR", "NURSE"),
  async (req, res) => {
    try {
      const { patientId } = req.params;
      const { remarks = "" } = req.body;

      // 1️⃣ Read current tracking
      const tracking = await OtTracking.findOne({ patientId });

      if (!tracking) {
        return res.status(404).json({ message: "OT tracking not found" });
      }

      if (tracking.completed) {
        return res.status(400).json({ message: "OT already completed" });
      }

      const currentIndex = tracking.currentStageIndex;
      const nextIndex = currentIndex + 1;

      if (nextIndex >= OT_STAGES.length) {
        return res.status(400).json({ message: "Invalid next stage" });
      }

      const now = new Date();

      // 2️⃣ ATOMIC LOCK: move stage index only
      const locked = await OtTracking.findOneAndUpdate(
        {
          patientId,
          currentStageIndex: currentIndex, // 🔐 lock condition
        },
        {
          $set: { currentStageIndex: nextIndex },
        },
        { new: true }
      );

      // If lock failed → someone scanned first
      if (!locked) {
        return res.status(409).json({
          message: "Scan already processed by another user",
        });
      }

      // 3️⃣ SAFE ARRAY UPDATES (no race now)
      const prevStage = locked.stages[currentIndex];
      prevStage.outTime = now;

      locked.stages.push({
        stage: OT_STAGES[nextIndex],
        inTime: now,
        remarks,
        scannedBy: {
          userId: req.user.id,
          role: req.user.role,
        },
      });

      if (OT_STAGES[nextIndex] === "COMPLETED") {
        locked.completed = true;
      }

      await locked.save();

      res.json({
        message: "Scan successful",
        currentStage: OT_STAGES[nextIndex],
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Scan failed" });
    }
  }
);

module.exports = router;