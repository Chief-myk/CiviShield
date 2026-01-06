const db = require("../config/db");

exports.getAllUsers = (req, res) => {
  db.query("SELECT user_id, full_name, email, user_type FROM users", (err, rows) => {
    res.json(rows);
  });
};

exports.getUserById = (req, res) => {
  db.query(
    "SELECT user_id, full_name, email, user_type FROM users WHERE user_id=?",
    [req.params.id],
    (err, rows) => res.json(rows[0])
  );
};

exports.deleteUser = (req, res) => {
  db.query("DELETE FROM users WHERE user_id=?", [req.params.id]);
  res.json({ message: "User deleted" });
};
