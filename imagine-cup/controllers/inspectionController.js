const db = require("../config/db");

exports.createInspection = (req, res) => {
  const {
    user_id,
    structure_type,
    gps_location,
    structure_age,
    material_type,
    date_of_inspection
  } = req.body;

  const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

  //  Dummy AI response 
  const ai = {
    damage_type: "Shear Crack",
    severity_score: 0.78,
    risk_level: "High",
    failure_probability_percent: 72,
    estimated_time_to_failure_months: 14,
    confidence_level: "Medium-High",
    recommended_action: "Structural reinforcement within 90 days",
    ai_summary:
      "Crack location at base combined with high load suggests accelerated structural fatigue.",
    image_after_crack_predicted: "predicted_image_url"
  };

  db.query(
    `INSERT INTO inspections
      (user_id, structure_type, gps_location, structure_age, material_type, date_of_inspection, photo_url,
      damage_type, severity_score, risk_level, failure_probability_percent,
      estimated_time_to_failure_months, confidence_level, recommended_action, ai_summary, image_after_crack_predicted)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      user_id,
      structure_type,
      gps_location,
      structure_age,
      material_type,
      date_of_inspection,
      photo_url,
      ai.damage_type,
      ai.severity_score,
      ai.risk_level,
      ai.failure_probability_percent,
      ai.estimated_time_to_failure_months,
      ai.confidence_level,
      ai.recommended_action,
      ai.ai_summary,
      ai.image_after_crack_predicted
    ],
    (err, result) => {
      if (err) return res.status(500).json(err);

      res.json({
        inspection_id: result.insertId,
        photo_url: `${req.protocol}://${req.get("host")}${photo_url}`,
        ...ai
      });
    }
  );
};

exports.getAllInspections = (req, res) => {
  db.query("SELECT * FROM inspections", (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
};

exports.getInspectionById = (req, res) => {
  db.query(
    "SELECT * FROM inspections WHERE inspection_id=?",
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows[0]);
    }
  );
};

exports.deleteInspection = (req, res) => {
  db.query(
    "DELETE FROM inspections WHERE inspection_id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Inspection deleted" });
    }
  );
};
