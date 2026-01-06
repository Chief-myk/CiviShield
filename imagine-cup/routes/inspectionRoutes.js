const express = require("express");
const router = express.Router();
const inspection = require("../controllers/inspectionController");
const upload = require("../utils/upload");

router.post("/", upload.single("photo"), inspection.createInspection);
router.get("/", inspection.getAllInspections);
router.get("/:id", inspection.getInspectionById);
router.delete("/:id", inspection.deleteInspection);

module.exports = router;
