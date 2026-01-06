const db = require("../config/db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const transporter = require("../utils/email");

// SIGNUP
exports.signup = async (req, res) => {
  const { full_name, email, password, user_type } = req.body;

  const hash = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (full_name,email,password_hash,user_type) VALUES (?,?,?,?)",
    [full_name, email, hash, user_type],
    (err, result) => {
      if (err) return res.status(400).json(err);
      res.json({ message: "User registered successfully" });
    }
  );
};

// LOGIN
exports.login = (req, res) => {
  const { email, password, user_type } = req.body;

  db.query("SELECT * FROM users WHERE email=?", [email], async (err, rows) => {
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });

    const user = rows[0];

    if (user.user_type !== user_type)
      return res.status(401).json({ message: "Wrong user type" });

    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) return res.status(401).json({ message: "Wrong password" });

    res.json({
      message: "Login success",
      user_id: user.user_id,
      full_name: user.full_name,
      user_type: user.user_type
    });
  });
};

// FORGOT PASSWORD
exports.forgotPassword = (req, res) => {
  const { email } = req.body;

  db.query("SELECT * FROM users WHERE email=?", [email], (err, rows) => {
    if (rows.length === 0) return res.json({ message: "If email exists, link sent" });

    const user = rows[0];
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600000);

    db.query(
      "INSERT INTO password_reset_tokens (user_id,token,expires_at) VALUES (?,?,?)",
      [user.user_id, token, expires]
    );

    const link = `http://localhost:3000/reset-password?token=${token}`;

    transporter.sendMail({
      to: email,
      subject: "Password Reset",
      text: `Reset here: ${link}`
    });

    res.json({ message: "Reset link sent" });
  });
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
  const { token, new_password } = req.body;

  db.query(
    "SELECT * FROM password_reset_tokens WHERE token=? AND used=FALSE AND expires_at>NOW()",
    [token],
    async (err, rows) => {
      if (rows.length === 0)
        return res.status(400).json({ message: "Invalid or expired token" });

      const reset = rows[0];
      const hash = await bcrypt.hash(new_password, 10);

      db.query("UPDATE users SET password_hash=? WHERE user_id=?", [
        hash,
        reset.user_id
      ]);

      db.query("UPDATE password_reset_tokens SET used=TRUE WHERE id=?", [
        reset.id
      ]);

      res.json({ message: "Password reset successful" });
    }
  );
};
