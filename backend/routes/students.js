
const express = require("express");
const crypto = require("crypto-js");
const pool = require("../db-connection/pool");
const result = require("../utils/result");

const router = express.Router();


router.get("/profile", (req, res) => {
  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const email = req.headers.email;

  if (!email) {
    return res.send(result.createResult("Email not found"));
  }

  const sql = `
    SELECT 
      s.name,
      s.email,
      s.mobile_no,
      s.profile_pic,
      s.reg_no
    FROM Students s
    WHERE s.email = ?
  `;

  pool.query(sql, [email], (err, data) => {
    if (err) return res.send(result.createResult(err));
    if (data.length === 0) return res.send(result.createResult("Student not found"));
    res.send(result.createResult(null, data[0]));
  });
});


router.put("/profile", (req, res) => {
  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const email = req.headers.email;
  const { name, mobile_no, profile_pic } = req.body;

  if (!email || !name) {
    return res.send(result.createResult("Email and name are required"));
  }

  const sql = `
    UPDATE Students 
    SET name = ?, mobile_no = ?, profile_pic = ?
    WHERE email = ?
  `;

  pool.query(sql, [name, mobile_no || null, profile_pic || null, email], (err, data) => {
    if (err) return res.send(result.createResult(err));
    res.send(result.createResult(null, { message: "Profile updated successfully" }));
  });
});

router.post("/register-course", (req, res) => {
  const { name, email, mobile_no, course_id, password } = req.body;

  if (!name || !email || !mobile_no || !course_id) {
    return res.status(400).json(result.createResult("name, email, mobile_no and course_id are required"));
  }

  const hashedPassword = crypto.SHA256(password || "Sunbeam").toString();

 
  const checkUserSql = "SELECT email FROM Users WHERE email = ?";

  pool.query(checkUserSql, [email], (err, users) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json(result.createResult("Database error: " + err.message));
    }

    const insertStudentSql = `
      INSERT INTO Students (name, email, course_id, mobile_no, profile_pic, progress)
      VALUES (?, ?, ?, ?, NULL, 0)
    `;

    const insertStudent = () => {
      pool.query(
        insertStudentSql,
        [name, email, course_id, mobile_no],
        (err) => {
          if (err) {
            console.error("Student insert error:", err);
            if (err.code === 'ER_DUP_ENTRY') {
              return res.status(400).json(result.createResult("You are already registered for this course"));
            }
            return res.status(500).json(result.createResult("Database error: " + err.message));
          }

          res.send(
            result.createResult(null, {
              message: "Course registered successfully",
              defaultPassword: "Sunbeam"
            })
          );
        }
      );
    };

   
    if (users.length === 0) {
      const insertUserSql = `
        INSERT INTO Users (email, password, role)
        VALUES (?, ?, 'student')
      `;

      pool.query(insertUserSql, [email, hashedPassword], (err) => {
        if (err) {
          console.error("User insert error:", err);
          return res.status(500).json(result.createResult("Database error: " + err.message));
        }
        insertStudent();
      });
    } else {

      insertStudent();
    }
  });
});


router.put("/change-password", (req, res) => {

  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const { oldPassword, newPassword } = req.body;
  const email = req.headers.email; 

  if (!oldPassword || !newPassword) {
    return res.send(result.createResult("Old and new password are required"));
  }

  
  const oldHashed = crypto.SHA256(oldPassword).toString();
  const newHashed = crypto.SHA256(newPassword).toString();

   
  const checkSql = `
    SELECT email FROM Users
    WHERE email = ? AND password = ?
  `;

  pool.query(checkSql, [email, oldHashed], (err, data) => {
    if (err) {
      return res.send(result.createResult(err));
    }

    if (data.length === 0) {
      return res.send(result.createResult("Old password is incorrect"));
    }

    
    const updateSql = `
      UPDATE Users
      SET password = ?
      WHERE email = ?
    `;

    pool.query(updateSql, [newHashed, email], (err2) => {
      if (err2) {
        return res.send(result.createResult(err2));
      }

      res.send(
        result.createResult(null, {
          message: "Password changed successfully"
        })
      );
    });
  });
});


router.get("/my-courses", (req, res) => {

   
  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const email = req.headers.email; 

  if (!email) {
    return res.send(result.createResult("Student email is required"));
  }

  const sql = `
    SELECT
      c.course_id,
      c.course_name,
      c.description,
      c.fees,
      c.start_date,
      c.end_date,
      s.progress
    FROM Students s
    JOIN Courses c ON s.course_id = c.course_id
    WHERE s.email = ?
  `;

  pool.query(sql, [email], (err, data) => {
    if (err) {
      return res.send(result.createResult(err));
    }

    res.send(result.createResult(null, data));
  });
});




router.get("/my-course-with-videos", (req, res) => {

   
  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const email = req.headers.email;

  if (!email) {
    return res.send(result.createResult("Email missing from token"));
  }

  const sql = `
    SELECT 
      c.course_id,
      c.course_name,
      c.description,
      c.fees,
      c.start_date,
      c.end_date,
      s.progress,
      v.video_id,
      v.title AS video_title,
      v.description AS video_description,
      v.youtube_url,
      v.added_at
    FROM Students s
    JOIN Courses c ON s.course_id = c.course_id
    LEFT JOIN Videos v ON c.course_id = v.course_id
    WHERE s.email = ?
    ORDER BY v.added_at ASC
  `;

  pool.query(sql, [email], (err, data) => {
    if (err) {
      return res.send(result.createResult(err));
    }

    if (data.length === 0) {
      return res.send(result.createResult("No course or videos found"));
    }

    res.send(result.createResult(null, data));
  });
});


router.put("/update-progress", (req, res) => {
  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const email = req.headers.email;
  const { course_id, progress } = req.body;

  if (!email || !course_id || progress === undefined) {
    return res.send(result.createResult("Email, course_id, and progress are required"));
  }

  const sql = `
    UPDATE Students
    SET progress = ?
    WHERE email = ? AND course_id = ?
  `;

  pool.query(sql, [progress, email, course_id], (err, data) => {
    if (err) {
      return res.send(result.createResult(err));
    }

    res.send(result.createResult(null, { message: "Progress updated successfully" }));
  });
});


router.get("/course-videos/:courseId", (req, res) => {
  const email = req.headers.email;
  const courseId = req.params.courseId;

  if (!email) {
    return res.send(result.createResult("Please login to access this course"));
  }

  
  const enrollmentSql = `
    SELECT * FROM Students WHERE email = ? AND course_id = ?
  `;

  pool.query(enrollmentSql, [email, courseId], (err, enrollment) => {
    if (err) {
      console.error("Enrollment check error:", err);
      return res.send(result.createResult(err));
    }

    if (enrollment.length === 0) {
      return res.send(result.createResult("You are not enrolled in this course"));
    }

  
    const courseAndVideosSql = `
      SELECT 
        c.course_id,
        c.course_name,
        c.description AS course_description,
        v.video_id,
        v.title,
        v.description AS video_description,
        v.youtube_url,
        v.added_at
      FROM Courses c
      LEFT JOIN Videos v ON c.course_id = v.course_id
      WHERE c.course_id = ?
      ORDER BY v.added_at ASC
    `;

    pool.query(courseAndVideosSql, [courseId], (err2, data) => {
      if (err2) {
        return res.send(result.createResult(err2));
      }

      if (data.length === 0) {
        return res.send(result.createResult("Course not found"));
      }

    
      const courseInfo = {
        course_id: data[0].course_id,
        course_name: data[0].course_name,
        description: data[0].course_description
      };

  
      const videos = data
        .filter(row => row.video_id) 
        .map(v => ({
          video_id: v.video_id,
          title: v.title,
          description: v.video_description,
          youtube_url: v.youtube_url,
          added_at: v.added_at
        }));

      res.send(result.createResult(null, {
        course: courseInfo,
        videos: videos
      }));
    });
  });
});


router.post("/mark-video-watched", (req, res) => {
  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const email = req.headers.email;
  const { course_id, video_id } = req.body;

  if (!email || !course_id || !video_id) {
    return res.send(result.createResult("Email, course_id, and video_id are required"));
  }


  res.send(result.createResult(null, { 
    message: "Video marked as watched"
  }));
});

router.get("/certificate/:courseId", (req, res) => {
  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const email = req.headers.email;
  const courseId = req.params.courseId;

  if (!email) {
    return res.send(result.createResult("Email not found"));
  }

  res.send(result.createResult(null, { message: "Certificate feature available" }));
});


router.get("/certificate-pdf/:courseId", (req, res) => {
  if (req.headers.role !== "student") {
    return res.send(result.createResult("Access denied: Students only"));
  }

  const email = req.headers.email;
  const courseId = req.params.courseId;

  if (!email) {
    return res.send(result.createResult("Email not found"));
  }

  res.send(result.createResult(null, { message: "Certificate PDF feature available" }));
});

module.exports = router;
