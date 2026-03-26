
const express = require("express");
const router = express.Router();
const pool = require("../db-connection/pool");
const result = require("../utils/result");


router.get("/profile", (req, res) => {
    if (req.headers.role !== "admin") {
        return res.send(result.createResult("Access denied: Admin only"));
    }

    const token = req.headers.token;
    
  
    const email = req.headers.email;
    
    if (!email) {
        return res.send(result.createResult("Email not found"));
    }

    const sql = `
        SELECT 
            u.email, 
            u.role,
            a.name,
            a.profile_pic,
            a.mobile_no
        FROM Users u
        LEFT JOIN AdminDetails a ON u.email = a.email
        WHERE u.email = ? AND u.role = 'admin'
    `;

    pool.query(sql, [email], (err, data) => {
        if (err) return res.send(result.createResult(err));
        if (data.length === 0) return res.send(result.createResult("Admin not found"));
        res.send(result.createResult(null, data[0]));
    });
});


router.put("/profile", (req, res) => {
    if (req.headers.role !== "admin") {
        return res.send(result.createResult("Access denied: Admin only"));
    }

    const { email, name, profile_pic, mobile_no } = req.body;

    if (!email || !name) {
        return res.send(result.createResult("Email and name are required"));
    }

    
    const checkSql = "SELECT * FROM AdminDetails WHERE email = ?";
    pool.query(checkSql, [email], (err, checkData) => {
        if (err) return res.send(result.createResult(err));

        if (checkData.length === 0) {
          
            const insertSql = `
                INSERT INTO AdminDetails (email, name, profile_pic, mobile_no)
                VALUES (?, ?, ?, ?)
            `;
            pool.query(insertSql, [email, name, profile_pic || null, mobile_no || null], (err, insertData) => {
                if (err) return res.send(result.createResult(err));
                res.send(result.createResult(null, { message: "Profile created successfully" }));
            });
        } else {
            
            const updateSql = `
                UPDATE AdminDetails 
                SET name = ?, profile_pic = ?, mobile_no = ?
                WHERE email = ?
            `;
            pool.query(updateSql, [name, profile_pic || null, mobile_no || null, email], (err, updateData) => {
                if (err) return res.send(result.createResult(err));
                res.send(result.createResult(null, { message: "Profile updated successfully" }));
            });
        }
    });
});


router.put("/change-password", (req, res) => {
    if (req.headers.role !== "admin") {
        return res.send(result.createResult("Access denied: Admin only"));
    }

    const { email, current_password, new_password } = req.body;

    if (!email || !current_password || !new_password) {
        return res.send(result.createResult("All fields are required"));
    }

  
    const verifySql = "SELECT * FROM Users WHERE email = ? AND password = ?";
    pool.query(verifySql, [email, current_password], (err, data) => {
        if (err) return res.send(result.createResult(err));
        if (data.length === 0) {
            return res.send(result.createResult("Current password is incorrect"));
        }

     
        const updateSql = "UPDATE Users SET password = ? WHERE email = ?";
        pool.query(updateSql, [new_password, email], (err, updateData) => {
            if (err) return res.send(result.createResult(err));
            res.send(result.createResult(null, { message: "Password changed successfully" }));
        });
    });
});

router.get("/enrolled-student", (req, res) => {
    if (req.headers.role !== "admin") {
        return res.send(
            result.createResult("Access denied: Admin only")
        );
    }

    const sql = `
    SELECT
      c.course_id,
      c.course_name,
      c.fees,
      c.start_date,
      c.end_date,
      c.video_expire_days,
      s.reg_no,
      s.name AS student_name,
      s.email,
      s.mobile_no
      FROM Courses c
      LEFT JOIN Students s ON c.course_id = s.course_id
      WHERE s.email NOT LIKE '%@admin%' OR s.email IS NULL
      ORDER BY c.course_id, s.reg_no
      `;

    pool.query(sql, (err, rows) => {
        if (err) return res.send(result.createResult(err));

        const coursesMap = {};

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];

         
            if (!coursesMap[row.course_id]) {
                coursesMap[row.course_id] = {
                    course_id: row.course_id,
                    course_name: row.course_name,
                    fees: row.fees,
                    start_date: row.start_date,
                    end_date: row.end_date,
                    video_expire_days: row.video_expire_days,
                    registered_students: 0,
                    students: []
                };
            }

            if (row.reg_no) {
                coursesMap[row.course_id].registered_students += 1;

                coursesMap[row.course_id].students.push({
                    reg_no: row.reg_no,
                    name: row.student_name,
                    email: row.email,
                    mobile_no: row.mobile_no
                });
            }
        }

       
        const finalResult = Object.values(coursesMap);

        res.send(result.createResult(null, finalResult));
    });
});


router.get("/dashboard-stats", (req, res) => {
    if (req.headers.role !== "admin") {
        return res.send(
            result.createResult("Access denied: Admin only")
        );
    }

    const stats = {};

    
    pool.query("SELECT COUNT(*) as total_courses FROM Courses", (err, coursesResult) => {
        if (err) return res.send(result.createResult(err));
        stats.total_courses = coursesResult[0].total_courses;


        pool.query("SELECT COUNT(*) as total_students FROM Students WHERE email NOT LIKE '%@admin%'", (err, studentsResult) => {
            if (err) return res.send(result.createResult(err));
            stats.total_students = studentsResult[0].total_students;

            
            pool.query("SELECT COUNT(*) as total_videos FROM Videos", (err, videosResult) => {
                if (err) return res.send(result.createResult(err));
                stats.total_videos = videosResult[0].total_videos;

      
                const earningsSql = `
                    SELECT COALESCE(SUM(c.fees), 0) as total_earnings
                    FROM Courses c
                    INNER JOIN Students s ON c.course_id = s.course_id
                `;
                pool.query(earningsSql, (err, earningsResult) => {
                    if (err) return res.send(result.createResult(err));
                    stats.total_earnings = parseFloat(earningsResult[0].total_earnings) || 0;

                    res.send(result.createResult(null, stats));
                });
            });
        });
    });
});

module.exports = router;
