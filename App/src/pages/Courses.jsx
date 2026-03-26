import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Spinner, Alert, ListGroup, ProgressBar } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import { useSession } from "../Context/SessionContext";
import { getCourseVideos } from "../Services/student_services";
import logo from "../assets/logo.png";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseVideos, setCourseVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [watchingVideo, setWatchingVideo] = useState(null);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videoError, setVideoError] = useState(null);
  const [studentName, setStudentName] = useState("");
  const [courseExpired, setCourseExpired] = useState(false);
  const [expiredDate, setExpiredDate] = useState(null);
  const { user, isLoggedIn } = useSession();
  const navigate = useNavigate();

  // Load progress from localStorage safely
  const getProgress = (courseId) => {
    try {
      const progressData = localStorage.getItem(`course_progress_${courseId}`);
      if (progressData) {
        return JSON.parse(progressData);
      }
    } catch (e) {
      console.error("Error reading progress:", e);
    }
    return { watchedVideos: [], progressPercent: 0 };
  };

  // Save progress to localStorage safely
  const saveProgress = (courseId, watchedVideos, totalVideos) => {
    try {
      const progressPercent = totalVideos > 0 ? Math.round((watchedVideos.length / totalVideos) * 100) : 0;
      const progressData = { watchedVideos, progressPercent, lastUpdated: new Date().toISOString() };
      localStorage.setItem(`course_progress_${courseId}`, JSON.stringify(progressData));
      return progressPercent;
    } catch (e) {
      console.error("Error saving progress:", e);
      return 0;
    }
  };

  // Check if course has expired
  const checkCourseExpiry = (courseId) => {
    try {
      const registrationData = localStorage.getItem(`course_${courseId}_registration`);
      if (registrationData) {
        const data = JSON.parse(registrationData);
        const registeredAt = new Date(data.registeredAt);
        const expireDays = data.expireDays || 15;
        const expiryDate = new Date(registeredAt);
        expiryDate.setDate(expiryDate.getDate() + expireDays);
        
        const now = new Date();
        if (now > expiryDate) {
          setCourseExpired(true);
          setExpiredDate(expiryDate);
          return true;
        }
      }
    } catch (e) {
      console.error("Error checking expiry:", e);
    }
    setCourseExpired(false);
    setExpiredDate(null);
    return false;
  };

  // Fetch student profile from database
  const fetchStudentProfile = async () => {
    if (!user?.token) return;
    
    try {
      const response = await axios.get("http://localhost:3000/student/profile", {
        headers: {
          token: user.token,
          role: user.role,
          email: user.email
        }
      });
      
      if (response.data.status === "success" && response.data.data) {
        setStudentName(response.data.data.name || "Student");
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      setStudentName(sessionStorage.getItem("name") || "Student");
    }
  };

  useEffect(() => {
    fetchCourses();
    if (isLoggedIn() && user?.role === "student") {
      fetchStudentProfile();
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (isLoggedIn() && user?.role === "student") {
        const response = await axios.get("http://localhost:3000/student/my-courses", {
          headers: {
            token: user.token,
            role: user.role,
            email: user.email
          }
        });
        
        if (response.data.status === "success") {
          const coursesWithProgress = (response.data.data || []).map(course => {
            const progress = getProgress(course.course_id);
            return { ...course, progress: progress.progressPercent };
          });
          setCourses(coursesWithProgress);
        } else {
          setError(response.data.message || "Failed to fetch courses");
        }
      } else {
        const response = await axios.get("http://localhost:3000/course/all-active-courses");
        
        if (response.data.status === "success") {
          setCourses(response.data.data);
        } else {
          setError(response.data.message || "Failed to fetch courses");
        }
      }
    } catch (err) {
      console.error("Error fetching courses:", err);
      setError("Unable to connect to server. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterClick = (courseId) => {
    navigate(`/register/${courseId}`);
  };

  const handleWatchClick = async (course) => {
    if (!isLoggedIn()) {
      navigate("/login");
      return;
    }
    
    // Check if course has expired
    if (checkCourseExpiry(course.course_id)) {
      setVideoError(`This course has expired on ${expiredDate?.toLocaleDateString()}. Please contact support for extension.`);
      setCourseVideos([]);
      setSelectedVideo(null);
      setWatchingVideo(null);
      setSelectedCourse(course);
      return;
    }
    
    setSelectedCourse(course);
    setVideosLoading(true);
    setVideoError(null);
    
    try {
      const result = await getCourseVideos(course.course_id);
      
      console.log("API Response:", result);
      
      if (result.status === "success") {
        if (result.data && result.data.videos && Array.isArray(result.data.videos)) {
          if (result.data.videos.length > 0) {
            const progress = getProgress(course.course_id);
            const videosWithProgress = result.data.videos.map(video => ({
              ...video,
              watched: progress.watchedVideos.includes(video.video_id)
            }));
            
            setCourseVideos(videosWithProgress);
            
            const firstUnwatched = videosWithProgress.find(v => !v.watched);
            if (firstUnwatched) {
              setSelectedVideo(firstUnwatched);
              setWatchingVideo(firstUnwatched);
            } else if (videosWithProgress.length > 0) {
              setSelectedVideo(videosWithProgress[0]);
              setWatchingVideo(videosWithProgress[0]);
            }
          } else {
            setCourseVideos([]);
            setVideoError("No videos added for this course yet.");
          }
        } else if (result.data && Array.isArray(result.data) && result.data.length > 0) {
          const progress = getProgress(course.course_id);
          const videosWithProgress = result.data.map(video => ({
            ...video,
            watched: progress.watchedVideos.includes(video.video_id)
          }));
          
          setCourseVideos(videosWithProgress);
          
          const firstUnwatched = videosWithProgress.find(v => !v.watched);
          if (firstUnwatched) {
            setSelectedVideo(firstUnwatched);
            setWatchingVideo(firstUnwatched);
          } else if (videosWithProgress.length > 0) {
            setSelectedVideo(videosWithProgress[0]);
            setWatchingVideo(videosWithProgress[0]);
          }
        } else {
          setCourseVideos([]);
          setVideoError("No videos available for this course yet.");
        }
      } else {
        console.error("Error fetching videos:", result.error);
        setVideoError(result.error || "Failed to load videos");
        setCourseVideos([]);
      }
    } catch (error) {
      console.error("Error fetching course videos:", error);
      setVideoError("Error loading videos: " + (error.message || "Please try again"));
      setCourseVideos([]);
    } finally {
      setVideosLoading(false);
    }
  };

  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    
    if (url.includes("youtube.com/embed/")) {
      const parts = url.split("youtube.com/embed/");
      if (parts[1]) {
        const videoId = parts[1].split("?")[0].split("&")[0];
        return videoId.length === 11 ? videoId : null;
      }
    }
    
    if (url.includes("youtu.be/")) {
      const parts = url.split("youtu.be/");
      if (parts[1]) {
        const videoId = parts[1].split("?")[0].split("&")[0];
        return videoId.length === 11 ? videoId : null;
      }
    }
    
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleVideoClick = (video) => {
    if (courseExpired) return;
    setSelectedVideo(video);
    setWatchingVideo(video);
  };

  const handleMarkWatched = async () => {
    if (!watchingVideo || !selectedCourse || courseExpired) return;

    const progress = getProgress(selectedCourse.course_id);
    
    if (!progress.watchedVideos.includes(watchingVideo.video_id)) {
      progress.watchedVideos.push(watchingVideo.video_id);
      const newProgressPercent = saveProgress(selectedCourse.course_id, progress.watchedVideos, courseVideos.length);

      setCourses(prev => prev.map(c => 
        c.course_id === selectedCourse.course_id 
          ? { ...c, progress: newProgressPercent }
          : c
      ));

      setCourseVideos(prev => prev.map(v => 
        v.video_id === watchingVideo.video_id ? { ...v, watched: true } : v
      ));
      
      setSelectedVideo(prev => ({ ...prev, watched: true }));
    }
  };

  const downloadCertificate = () => {
    if (!selectedCourse) return;
    
    const nameToUse = studentName || sessionStorage.getItem("name") || "Student";
    const email = sessionStorage.getItem("email") || "";
    
    const certificateContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Certificate of Completion</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Georgia', serif; 
            background: white; 
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 20px;
          }
          .certificate {
            width: 800px;
            border: 8px solid #1a365d;
            padding: 40px;
            text-align: center;
            position: relative;
            background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
          }
          .certificate::before {
            content: '';
            position: absolute;
            top: 10px;
            left: 10px;
            right: 10px;
            bottom: 10px;
            border: 2px solid #1a365d;
            pointer-events: none;
          }
          .header {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 30px;
          }
          .logo {
            width: 60px;
            height: 60px;
            margin-right: 15px;
          }
          .sunbeam-text {
            font-size: 28px;
            font-weight: bold;
            color: #1a365d;
          }
          .title {
            font-size: 36px;
            color: #1a365d;
            margin-bottom: 20px;
            font-weight: bold;
          }
          .subtitle {
            font-size: 18px;
            color: #4a5568;
            margin-bottom: 30px;
          }
          .student-name {
            font-size: 32px;
            color: #2d3748;
            margin-bottom: 10px;
            font-style: italic;
            border-bottom: 2px solid #e2e8f0;
            display: inline-block;
            padding-bottom: 10px;
            min-width: 300px;
          }
          .course-text {
            font-size: 18px;
            color: #4a5568;
            margin: 20px 0;
          }
          .course-name {
            font-size: 24px;
            color: #1a365d;
            font-weight: bold;
            margin: 10px 0;
          }
          .email-text {
            font-size: 14px;
            color: #718096;
            margin-bottom: 20px;
          }
          .footer {
            margin-top: 40px;
            display: flex;
            justify-content: space-between;
            padding: 0 40px;
          }
          .signature {
            text-align: center;
          }
          .signature-line {
            width: 150px;
            border-top: 2px solid #2d3748;
            margin: 0 auto 10px;
          }
          .signature-text {
            font-size: 14px;
            color: #4a5568;
          }
          .date {
            font-size: 16px;
            color: #4a5568;
          }
          .seal {
            width: 80px;
            height: 80px;
            background: #1a365d;
            border-radius: 50%;
            margin: 20px auto;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 12px;
            font-weight: bold;
            text-align: center;
            line-height: 1.2;
          }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="header">
            <img src="${logo}" alt="Sunbeam Logo" class="logo" />
            <div class="sunbeam-text">SUNBEAM COMPUTER EDUCATION</div>
          </div>
          <div class="title">Certificate of Completion</div>
          <div class="subtitle">This is to certify that</div>
          <div class="student-name">${nameToUse}</div>
          <div class="email-text">${email}</div>
          <div class="course-text">has successfully completed the course</div>
          <div class="course-name">${selectedCourse.course_name}</div>
          <div class="date">Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
          <div class="seal">COMPLETED<br>100%</div>
          <div class="footer">
            <div class="signature">
              <div class="signature-line"></div>
              <div class="signature-text">Director</div>
            </div>
            <div class="signature">
              <div class="signature-line"></div>
              <div class="signature-text">Instructor</div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(certificateContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.onload = () => {
      printWindow.print();
    };
  };

  const handleCloseVideo = () => {
    setSelectedCourse(null);
    setCourseVideos([]);
    setSelectedVideo(null);
    setWatchingVideo(null);
    setVideoError(null);
    setCourseExpired(false);
    setExpiredDate(null);
  };

  const watchedCount = courseVideos.filter(v => v.watched).length;
  const progressPercent = courseVideos.length > 0 ? Math.round((watchedCount / courseVideos.length) * 100) : 0;

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading courses...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <p>Make sure the backend server is running on http://localhost:3000</p>
        </Alert>
      </Container>
    );
  }

  return (
    <div style={{ fontFamily: "Arial, sans-serif" }}>
      {selectedCourse && (
        <Container fluid style={{ padding: "20px 80px", backgroundColor: "#f8f9fa" }}>
          <Card className="mb-4 video-section">
            <Card.Header className="d-flex justify-content-between align-items-center bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-play-circle me-2"></i>
                {selectedCourse.course_name}
              </h5>
              <div>
                {progressPercent === 100 && !courseExpired && (
                  <Button variant="success" size="sm" className="me-2" onClick={downloadCertificate}>
                    <i className="bi bi-award me-1"></i>
                    Download Certificate
                  </Button>
                )}
                <Button variant="light" size="sm" onClick={handleCloseVideo}>
                  <i className="bi bi-x-lg"></i> Close
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              {courseExpired ? (
                <Alert variant="danger">
                  <Alert.Heading><i className="bi bi-exclamation-triangle me-2"></i>Course Expired</Alert.Heading>
                  <p>This course has expired on <strong>{expiredDate?.toLocaleDateString()}</strong>.</p>
                  <p>Please contact Sunbeam support for course extension.</p>
                </Alert>
              ) : videosLoading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2">Loading videos...</p>
                </div>
              ) : videoError ? (
                <Alert variant="warning"><strong>Note:</strong> {videoError}</Alert>
              ) : courseVideos.length > 0 ? (
                <Row>
                  <Col lg={8}>
                    {watchingVideo && (
                      <>
                        <div className="video-container mb-3">
                          <iframe
                            width="100%"
                            height="400"
                            src={`https://www.youtube.com/embed/${getYouTubeVideoId(watchingVideo.youtube_url)}`}
                            title={watchingVideo.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <div>
                            <h5 className="mb-1">{watchingVideo.title}</h5>
                            {watchingVideo.watched ? (
                              <span className="badge bg-success"><i className="bi bi-check-circle me-1"></i>Watched</span>
                            ) : (
                              <span className="badge bg-warning text-dark">Not Watched</span>
                            )}
                          </div>
                          {!watchingVideo.watched && (
                            <Button variant="primary" onClick={handleMarkWatched}>
                              <i className="bi bi-check-circle me-2"></i>
                              Mark as Watched
                            </Button>
                          )}
                        </div>
                        {progressPercent === 100 && (
                          <Alert variant="success">
                            <i className="bi bi-trophy me-2"></i>
                            Congratulations! You've completed this course!
                          </Alert>
                        )}
                      </>
                    )}
                  </Col>
                  <Col lg={4}>
                    <div className="progress-section mb-3">
                      <div className="d-flex justify-content-between mb-1">
                        <small className="text-muted">Course Progress</small>
                        <small className="fw-semibold">{progressPercent}%</small>
                      </div>
                      <ProgressBar 
                        now={progressPercent} 
                        variant={progressPercent === 100 ? "success" : "primary"}
                      />
                      <small className="text-muted mt-1 d-block">
                        {watchedCount} of {courseVideos.length} videos watched
                      </small>
                    </div>
                    <ListGroup variant="flush" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      {courseVideos.map((video, index) => (
                        <ListGroup.Item 
                          key={video.video_id}
                          action
                          onClick={() => handleVideoClick(video)}
                          className={selectedVideo?.video_id === video.video_id ? "bg-primary text-white" : ""}
                          style={{ cursor: courseExpired ? "not-allowed" : "pointer" }}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center">
                              <span className="me-2">{index + 1}.</span>
                              <span className={selectedVideo?.video_id === video.video_id ? "text-white" : ""}>
                                {video.title}
                              </span>
                            </div>
                            {video.watched ? (
                              <i className="bi bi-check-circle-fill text-success"></i>
                            ) : (
                              <i className="bi bi-circle text-muted"></i>
                            )}
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Col>
                </Row>
              ) : (
                <Alert variant="info">No videos available for this course yet.</Alert>
              )}
            </Card.Body>
          </Card>
        </Container>
      )}

      <Container fluid style={{ padding: selectedCourse ? "20px 80px" : "60px 80px", backgroundColor: "#f8f9fa" }}>
        <h2
          style={{
            textAlign: "center",
            marginBottom: "50px",
            fontWeight: "bold",
            color: "#333",
          }}
        >
          {isLoggedIn() && user?.role === "student" ? "My Enrolled Courses" : "Available Courses"}
        </h2>

        <Row>
          {courses.length > 0 ? (
            courses.map((course) => (
              <Col md={6} lg={4} key={course.course_id || course.enrollment_id} className="mb-4">
                <Card
                  style={{
                    border: "none",
                    borderRadius: "15px",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "180px",
                      backgroundColor: "#e9ecef",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span style={{ fontSize: "60px", color: "#6c757d" }}>🎓</span>
                  </div>

                  <Card.Body style={{ padding: "25px" }}>
                    <Card.Title
                      style={{
                        fontSize: "1.3rem",
                        fontWeight: "bold",
                        marginBottom: "15px",
                        color: "#333",
                      }}
                    >
                      {course.course_name}
                    </Card.Title>

                    <Card.Text
                      style={{
                        color: "#666",
                        fontSize: "0.9rem",
                        marginBottom: "20px",
                      }}
                    >
                      {course.description}
                    </Card.Text>

                    {isLoggedIn() && user?.role === "student" && (
                      <div className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <small className="text-muted">Progress</small>
                          <small className="fw-semibold">{course.progress || 0}%</small>
                        </div>
                        <div
                          style={{
                            height: "8px",
                            backgroundColor: "#e9ecef",
                            borderRadius: "4px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${course.progress || 0}%`,
                              height: "100%",
                              backgroundColor: course.progress === 100 ? "#198754" : "#0d6efd",
                              transition: "width 0.3s ease",
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div style={{ textAlign: "center" }}>
                      <Button
                        variant="primary"
                        style={{
                          width: "100%",
                          padding: "10px",
                          borderRadius: "8px",
                          fontWeight: "bold",
                        }}
                        onClick={() =>
                          isLoggedIn() && user?.role === "student"
                            ? handleWatchClick(course)
                            : handleRegisterClick(course.course_id)
                        }
                      >
                        {isLoggedIn() && user?.role === "student" 
                          ? (course.progress === 100 ? "Review Course" : "Watch Now") 
                          : "Register"}
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <Col className="text-center">
              <Alert variant="info">
                <p className="mb-0">
                  {isLoggedIn() && user?.role === "student"
                    ? "You haven't enrolled in any courses yet."
                    : "No courses available at the moment."}
                </p>
                {!isLoggedIn() && (
                  <Button variant="primary" onClick={() => navigate("/login")}>
                    Login to Enroll
                  </Button>
                )}
              </Alert>
            </Col>
          )}
        </Row>
      </Container>

      <style>{`
        .video-container {
          position: relative;
          padding-bottom: 56.25%;
          height: 0;
          overflow: hidden;
        }
        
        .video-container iframe {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }
        
        .video-section {
          border-radius: 12px;
          overflow: hidden;
        }
        
        .progress-section {
          background: #f8f9fa;
          padding: 12px;
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
};

export default Courses;
