
const express = require("express");
const crypto = require("crypto-js");
const jwt = require(`jsonwebtoken`);
const pool = require(`../db-connection/pool`);
const result = require(`../utils/result`);
const config = require(`../utils/secret`);

const router = express.Router();


router.post("/signin", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.send(
            result.createResult("Email and password are required")
        );
    }

    const hashedPassword = crypto.SHA256(password).toString();

    const sql = `
    SELECT email, role
    FROM Users
    WHERE email = ? AND password = ?
  `;

    pool.query(sql, [email, hashedPassword], (error, data) => {
        if (error) {
            return res.send(result.createResult(error));
        }

        if (data.length === 0) {
            return res.send(
                result.createResult("Invalid email or password OR user not registered")
            );
        }

        const user = data[0];

        const payload = {
            email: user.email,
            role: user.role
        };

        const token = jwt.sign(payload , config.SECRET);

        res.send(
            result.createResult(null, {
                message: "Signin successful",
                token,
                role: user.role
            })
        );
    });
});



module.exports = router;
