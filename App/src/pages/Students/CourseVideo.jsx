import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button, Spinner, Alert, ListGroup, ProgressBar } from "react-bootstrap";
import { useParams, useNavigate } from "react-router-dom";
import { getCourseVideos } from "../../Services/student_services";
import logo from "../../assets/logo.png";

function CourseVideo() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [watchingVideo, setWatchingVideo] = useState(null);
  const [studentName, setStudentName] = useState("");
  const [courseExpired, setCourseExpired] = useState(false);
  const [expiredDate, setExpiredDate] = useState(null);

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
  const checkCourseExpiry = () => {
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
    const token = sessionStorage.getItem("token");
    const email = sessionStorage.getItem("email");
    
    if (!token || !email) return;
    
    try {
      const response = await fetch("http://localhost:3000/student/profile", {
        headers: {
          token: token,
          role: "student",
          email: email
        }
      });
      
      const result = await response.json();
      if (result.status === "success" && result.data) {
        setStudentName(result.data.name || "Student");
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      setStudentName(sessionStorage.getItem("name") || "Student");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const email = sessionStorage.getItem("email");
      const token = sessionStorage.getItem("token");
      
      if (!email || !token) {
        setError("Please login to view this course");
        setLoading(false);
        return;
      }

      // Check if course has expired
      if (checkCourseExpiry()) {
        setError(`This course has expired on ${expiredDate?.toLocaleDateString()}. Please contact support for extension.`);
        setLoading(false);
        return;
      }

      try {
        console.log("Fetching videos for course:", courseId);
        const result = await getCourseVideos(courseId);
        console.log("API result:", result);
        
        if (result.status === "success") {
          if (result.data && result.data.course && result.data.videos) {
            setCourse(result.data.course);
            
            const progress = getProgress(courseId);
            const videosWithProgress = result.data.videos.map(video => ({
              ...video,
              watched: progress.watchedVideos.includes(video.video_id)
            }));
            
            setVideos(videosWithProgress);
            
            if (result.data.videos.length > 0) {
              setSelectedVideo(result.data.videos[0]);
              setWatchingVideo(result.data.videos[0]);
            }
          } else if (result.data && Array.isArray(result.data)) {
            const videosArray = result.data;
            if (videosArray.length > 0) {
              setCourse({
                course_id: courseId,
                course_name: videosArray[0].course_name || "Course",
                description: videosArray[0].description
              });
              
              const progress = getProgress(courseId);
              const videosWithProgress = videosArray.map(video => ({
                ...video,
                watched: progress.watchedVideos.includes(video.video_id)
              }));
              
              setVideos(videosWithProgress);
              setSelectedVideo(videosArray[0]);
              setWatchingVideo(videosArray[0]);
            } else {
              setError("No videos found for this course");
            }
          } else {
            setError("Invalid response format from server");
          }
        } else {
          let errorMsg = "Failed to load course videos";
          if (result.error) {
            errorMsg = typeof result.error === "string" ? result.error : JSON.stringify(result.error);
          } else if (result.message) {
            errorMsg = typeof result.message === "string" ? result.message : JSON.stringify(result.message);
          }
          setError(errorMsg);
        }
      } catch (err) {
        console.error("Error fetching course videos:", err);
        setError("Failed to load course videos: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    fetchStudentProfile();
  }, [courseId]);

  const getYouTubeVideoId = (url) => {
    if (!url) {
      console.warn("YouTube URL is null or undefined");
      return null;
    }
    
    if (url.includes("youtube.com/embed/")) {
      const parts = url.split("youtube.com/embed/");
      if (parts[1]) {
        const videoId = parts[1].split("?")[0].split("&")[0];
        console.log("Extracted video ID from embed URL:", videoId);
        return videoId.length === 11 ? videoId : null;
      }
    }
    
    if (url.includes("youtu.be/")) {
      const parts = url.split("youtu.be/");
      if (parts[1]) {
        const videoId = parts[1].split("?")[0].split("&")[0];
        console.log("Extracted video ID from youtu.be:", videoId);
        return videoId.length === 11 ? videoId : null;
      }
    }
    
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2] && match[2].length === 11) ? match[2] : null;
    console.log("Extracted video ID:", videoId, "from URL:", url);
    return videoId;
  };

  const handleVideoClick = (video) => {
    if (courseExpired) return;
    setSelectedVideo(video);
    setWatchingVideo(video);
  };

  const handleMarkWatched = async () => {
    if (!watchingVideo || courseExpired) return;

    const progress = getProgress(courseId);
    
    if (!progress.watchedVideos.includes(watchingVideo.video_id)) {
      progress.watchedVideos.push(watchingVideo.video_id);
      saveProgress(courseId, progress.watchedVideos, videos.length);

      setVideos(prev => prev.map(v => 
        v.video_id === watchingVideo.video_id ? { ...v, watched: true } : v
      ));
      
      setSelectedVideo(prev => ({ ...prev, watched: true }));
    }
  };

  const downloadCertificate = () => {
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
          <div class="course-name">${course?.course_name || "Course"}</div>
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

  const watchedCount = videos.filter(v => v.watched).length;
  const progressPercent = videos.length > 0 ? Math.round((watchedCount / videos.length) * 100) : 0;

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading course videos...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant={courseExpired ? "danger" : "danger"}>
          <Alert.Heading>
            {courseExpired ? <><i className="bi bi-exclamation-triangle me-2"></i>Course Expired</> : "Error"}
          </Alert.Heading>
          <p>{error}</p>
          {courseExpired && (
            <p>Please contact Sunbeam support for course extension.</p>
          )}
        </Alert>
        <Button variant="primary" onClick={() => navigate("/my-courses")}>
          Back to My Courses
        </Button>
      </Container>
    );
  }

  const renderVideoPlayer = () => {
    if (courseExpired) {
      return (
        <Alert variant="danger">
          <Alert.Heading><i className="bi bi-exclamation-triangle me-2"></i>Course Expired</Alert.Heading>
          <p>This course has expired on <strong>{expiredDate?.toLocaleDateString()}</strong>.</p>
          <p>Please contact Sunbeam support for course extension.</p>
        </Alert>
      );
    }

    if (!watchingVideo) {
      return (
        <Alert variant="warning" className="m-3">
          <strong>No video selected</strong>
          <p className="mb-0 mt-2">Select a video from the list to start watching.</p>
        </Alert>
      );
    }

    const videoId = getYouTubeVideoId(watchingVideo.youtube_url);
    
    if (!videoId) {
      return (
        <Alert variant="warning" className="m-3">
          <strong>Video not available</strong>
          <p className="mb-0 mt-2">The video URL is invalid or missing.</p>
          <small className="text-muted">URL: {watchingVideo.youtube_url || "No URL provided"}</small>
        </Alert>
      );
    }

    return (
      <React.Fragment>
        <div className="video-container">
          <iframe
            width="100%"
            height="450"
            src={`https://www.youtube.com/embed/${videoId}`}
            title={watchingVideo.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        <Card.Body>
          <Card.Title className="d-flex justify-content-between align-items-center">
            {watchingVideo.title}
            {watchingVideo.watched ? (
              <span className="badge bg-success"><i className="bi bi-check-circle me-1"></i>Watched</span>
            ) : (
              <span className="badge bg-warning text-dark">Not Watched</span>
            )}
          </Card.Title>
          <Card.Text className="text-muted">
            {watchingVideo.description}
          </Card.Text>
          {!watchingVideo.watched && (
            <Button variant="primary" onClick={handleMarkWatched}>
              <i className="bi bi-check-circle me-2"></i>
              Mark as Watched
            </Button>
          )}
          {progressPercent === 100 && (
            <Alert variant="success" className="mt-3">
              <i className="bi bi-trophy me-2"></i>
              Congratulations! You've completed this course.
            </Alert>
          )}
        </Card.Body>
      </React.Fragment>
    );
  };

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Button variant="secondary" onClick={() => navigate("/my-courses")}>
          ← Back to My Courses
        </Button>
        <h3 className="mb-0">{course?.course_name || "Course"}</h3>
        {progressPercent === 100 && !courseExpired && (
          <Button variant="success" onClick={downloadCertificate}>
            <i className="bi bi-award me-2"></i>
            Download Certificate
          </Button>
        )}
      </div>

      {courseExpired && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading><i className="bi bi-exclamation-triangle me-2"></i>Course Expired</Alert.Heading>
          <p>This course has expired on <strong>{expiredDate?.toLocaleDateString()}</strong>.</p>
          <p>Please contact Sunbeam support for course extension.</p>
        </Alert>
      )}

      <Card className="mb-4">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span>Course Progress</span>
            <span className="fw-bold">{progressPercent}% Complete</span>
          </div>
          <ProgressBar 
            now={progressPercent} 
            variant={progressPercent === 100 ? "success" : "primary"}
          />
          <small className="text-muted mt-2 d-block">
            {watchedCount} of {videos.length} videos watched
          </small>
        </Card.Body>
      </Card>

      <Row>
        <Col lg={8}>
          <Card className="mb-4">
            {renderVideoPlayer()}
          </Card>
        </Col>

        <Col lg={4}>
          <Card>
            <Card.Header>
              <strong>Course Content</strong>
            </Card.Header>
            <ListGroup variant="flush" style={{ maxHeight: '500px', overflowY: 'auto' }}>
              {videos.length === 0 ? (
                <ListGroup.Item>No videos available</ListGroup.Item>
              ) : (
                videos.map((video, index) => (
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
                        <div>
                          <div className={selectedVideo?.video_id === video.video_id ? "text-white" : ""}>
                            {video.title}
                          </div>
                          <small className={selectedVideo?.video_id === video.video_id ? "text-white-50" : "text-muted"}>
                            {video.youtube_url ? "Video" : "Content"}
                          </small>
                        </div>
                      </div>
                      {video.watched ? (
                        <i className="bi bi-check-circle-fill text-success"></i>
                      ) : (
                        <i className="bi bi-circle text-muted"></i>
                      )}
                    </div>
                  </ListGroup.Item>
                ))
              )}
            </ListGroup>
          </Card>
        </Col>
      </Row>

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
      `}</style>
    </Container>
  );
}

export default CourseVideo;
