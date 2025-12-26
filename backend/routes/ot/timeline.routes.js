const express = require("express");
const router = express.Router();

const OtTracking = require("../../models/OtTracking");
const authMiddleware = require("../../middleware/authMiddleware");

/**
 * GET /api/ot/timeline/:patientId
 * View OT tracking timeline (READ ONLY)
 */
router.get(
  "/timeline/:patientId",
  authMiddleware,
  async (req, res) => {
    try {
      const { patientId } = req.params;

      const tracking = await OtTracking.findOne({ patientId });

      if (!tracking) {
        return res.status(404).json({ message: "OT tracking not found" });
      }

      const timeline = tracking.stages.map((stage) => {
        let durationMinutes = null;

        if (stage.inTime && stage.outTime) {
          durationMinutes = Math.round(
            (stage.outTime - stage.inTime) / 60000
          );
        }

        return {
          stage: stage.stage,
          inTime: stage.inTime,
          outTime: stage.outTime,
          durationMinutes,
          remarks: stage.remarks || "",
        };
      });

      res.json({
        patientId: tracking.patientId,
        currentStage:
          tracking.stages[tracking.currentStageIndex]?.stage,
        completed: tracking.completed,
        timeline,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to fetch timeline" });
    }
  }
);

module.exports = router;