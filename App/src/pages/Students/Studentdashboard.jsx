//Student Dashboard
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Button, Alert, Badge, ProgressBar } from "react-bootstrap";
import axios from "axios";
import NotificationPopup from "../../components/NotificationPopup";

function Studentdashboard() {
  const [pendingHomework, setPendingHomework] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    fetchDashboardData();
    fetchNotificationsOnLogin();
  }, []);

  const fetchNotificationsOnLogin = async () => {
    try {
      const response = await axios.get("http://localhost:3000/homework/student/notifications", {
        headers: { token, role: "student" },
      });

      if (response.data.status === "success") {
        // Check for unread homework notifications
        const unreadHomework = response.data.data.filter(
          (n) => n.type === "homework" && !n.is_read
        );
        setNotifications(unreadHomework);
        
        // Show popup if there are unread homework notifications
        if (unreadHomework.length > 0) {
          setShowNotificationPopup(true);
        }
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [homeworkRes, coursesRes] = await Promise.all([
        axios.get("http://localhost:3000/homework/student/my-homework", {
          headers: { token, role: "student" },
        }),
        axios.get("http://localhost:3000/student/my-courses", {
          headers: { token, role: "student" },
        }),
      ]);

      if (homeworkRes.data.status === "success") {
        setPendingHomework(homeworkRes.data.data.filter(h => !h.submission_status));
      }

      if (coursesRes.data.status === "success") {
        setMyCourses(coursesRes.data.data || []);
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getDaysRemaining = (dueDate) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getUrgencyBadge = (days) => {
    if (days < 0) return <Badge bg="danger">Overdue</Badge>;
    if (days <= 1) return <Badge bg="danger">Due Today</Badge>;
    if (days <= 3) return <Badge bg="warning">Due Soon</Badge>;
    return <Badge bg="info">Upcoming</Badge>;
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading dashboard...</p>
      </Container>
    );
  }

  return (
    <Container fluid style={{ padding: "20px" }}>
      {/* Welcome Section */}
      <Row className="mb-4">
        <Col>
          <Card style={{ background: "linear-gradient(135deg, #0b5e95 0%, #1a8fc4 100%)", color: "white", border: "none" }}>
            <Card.Body>
              <h4>Welcome back, {sessionStorage.getItem("student_name") || "Student"}! 👋</h4>
              <p className="mb-0">Here's what's happening with your courses today.</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Stats Row */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-primary">{pendingHomework.length}</div>
              <div className="text-muted">Pending Homework</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-success">{myCourses.length}</div>
              <div className="text-muted">Enrolled Courses</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-info">
                {myCourses.reduce((acc, course) => acc + (course.progress || 0), 0) / Math.max(myCourses.length, 1)}%
              </div>
              <div className="text-muted">Avg. Progress</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Pending Homework Section */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header style={{ background: "#0b5e95", color: "white", border: "none" }}>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">📚 Pending Homework</h5>
                {pendingHomework.length > 0 && (
                  <Badge bg="danger">{pendingHomework.length} Pending</Badge>
                )}
              </div>
            </Card.Header>
            <Card.Body>
              {pendingHomework.length > 0 ? (
                pendingHomework.slice(0, 4).map((hw) => {
                  const daysRemaining = getDaysRemaining(hw.due_date);
                  const progress = Math.max(0, Math.min(100, (7 - daysRemaining) / 7 * 100));
                  
                  return (
                    <Alert 
                      key={hw.homework_id} 
                      variant={daysRemaining < 0 ? "danger" : daysRemaining <= 2 ? "warning" : "light"}
                      className="mb-3"
                    >
                      <Row className="align-items-center">
                        <Col md={8}>
                          <div className="d-flex align-items-start gap-3">
                            <div className="bg-primary bg-opacity-10 p-2 rounded">
                              <i className="bi bi-book fs-4 text-primary"></i>
                            </div>
                            <div>
                              <h6 className="mb-1">{hw.title}</h6>
                              <p className="mb-1 text-muted small">{hw.course_name}</p>
                              <div className="d-flex gap-2 align-items-center">
                                {getUrgencyBadge(daysRemaining)}
                                <span className="small">
                                  Due: {formatDate(hw.due_date)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Col>
                        <Col md={4} className="text-end">
                          <Button 
                            variant={daysRemaining < 0 ? "outline-danger" : daysRemaining <= 2 ? "outline-warning" : "outline-primary"}
                            size="sm"
                            onClick={() => navigate("/student/homework")}
                          >
                            {daysRemaining < 0 ? "Complete Now" : "Start Homework"}
                          </Button>
                        </Col>
                      </Row>
                      {daysRemaining > 0 && daysRemaining <= 7 && (
                        <ProgressBar 
                          now={progress} 
                          variant={daysRemaining < 2 ? "danger" : "warning"} 
                          className="mt-2" 
                          style={{ height: "4px" }}
                        />
                      )}
                    </Alert>
                  );
                })
              ) : (
                <Alert variant="success" className="text-center py-4">
                  <i className="bi bi-check-circle fs-1 d-block mb-2"></i>
                  <h5>All caught up! 🎉</h5>
                  <p className="mb-0">You have no pending homework at the moment.</p>
                </Alert>
              )}
              
              {pendingHomework.length > 4 && (
                <div className="text-center mt-3">
                  <Button variant="link" onClick={() => navigate("/student/homework")}>
                    View All {pendingHomework.length} Homework →
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row>
        <Col md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header style={{ background: "#0b5e95", color: "white", border: "none" }}>
              <h5 className="mb-0">⚡ Quick Actions</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col sm={6} className="mb-3">
                  <Button 
                    variant="outline-primary" 
                    className="w-100 p-3"
                    onClick={() => navigate("/student/homework")}
                  >
                    <i className="bi bi-book fs-3 d-block mb-2"></i>
                    View Homework
                  </Button>
                </Col>
                <Col sm={6} className="mb-3">
                  <Button 
                    variant="outline-success" 
                    className="w-100 p-3"
                    onClick={() => navigate("/student/my-courses")}
                  >
                    <i className="bi bi-play-circle fs-3 d-block mb-2"></i>
                    My Courses
                  </Button>
                </Col>
                <Col sm={6}>
                  <Button 
                    variant="outline-info" 
                    className="w-100 p-3"
                    onClick={() => navigate("/courses")}
                  >
                    <i className="bi bi-search fs-3 d-block mb-2"></i>
                    Browse Courses
                  </Button>
                </Col>
                <Col sm={6}>
                  <Button 
                    variant="outline-secondary" 
                    className="w-100 p-3"
                    onClick={() => navigate("/student/certificate")}
                  >
                    <i className="bi bi-award fs-3 d-block mb-2"></i>
                    My Certificates
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header style={{ background: "#0b5e95", color: "white", border: "none" }}>
              <h5 className="mb-0">📖 My Courses</h5>
            </Card.Header>
            <Card.Body>
              {myCourses.length > 0 ? (
                myCourses.slice(0, 3).map((course) => (
                  <div key={course.course_id} className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-semibold">{course.course_name}</span>
                      <Badge bg="primary">{course.progress || 0}%</Badge>
                    </div>
                    <ProgressBar 
                      now={course.progress || 0} 
                      variant="success" 
                      style={{ height: "8px" }}
                    />
                  </div>
                ))
              ) : (
                <Alert variant="info" className="text-center">
                  <p className="mb-2">No courses enrolled yet.</p>
                  <Button variant="primary" size="sm" onClick={() => navigate("/courses")}>
                    Browse Courses
                  </Button>
                </Alert>
              )}
              {myCourses.length > 3 && (
                <Button variant="link" className="w-100" onClick={() => navigate("/student/my-courses")}>
                  View All Courses →
                </Button>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Homework Notification Popup */}
      <NotificationPopup 
        show={showNotificationPopup} 
        onHide={() => setShowNotificationPopup(false)} 
      />
    </Container>
  );
}

export default Studentdashboard;
