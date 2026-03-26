import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Spinner, Alert, Modal, Table, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import { useSession } from "../Context/SessionContext";
import "./Home.css"; // Import custom CSS for Home page

const Home = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [email, setEmail] = useState("");
  const [subscribeMessage, setSubscribeMessage] = useState("");
  const navigate = useNavigate();
  const { user } = useSession();

  const isAdmin = user?.role === "admin";
  const token = sessionStorage.getItem("token");

  console.log("User role:", user?.role);
  console.log("Is admin:", isAdmin);
  console.log("Token:", token);

  // Fetch courses based on user role
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log("Fetching courses...");

        if (isAdmin) {
          console.log("Admin detected, fetching enrolled students...");
          // Fetch enrolled students for admin
          const url = "http://localhost:3000/admin/enrolled-student";
          console.log("API URL:", url);
          console.log("Token:", token ? "Present" : "Missing");
          console.log("Role header:", "admin");
          
          const response = await axios.get(url, {
            headers: {
              token: token,
              role: "admin"
            }
          });
          
          console.log("Response status:", response.status);
          console.log("Response data:", response.data);
          
          if (response.data && response.data.status === "success") {
            const data = response.data.data;
            console.log("Courses data:", data);
            console.log("Number of courses:", Array.isArray(data) ? data.length : 0);
            setCourses(Array.isArray(data) ? data : []);
          } else if (response.data && response.data.status === "error") {
            console.error("API Error:", response.data.error);
            setError("API Error: " + response.data.error);
          } else {
            console.error("Invalid response format:", response.data);
            setError("Failed to fetch courses - invalid response format");
          }
        } else {
          console.log("Student detected, fetching active courses...");
          // Fetch active courses for students
          const response = await axios.get("http://localhost:3000/course/all-active-courses");
          console.log("API Response:", response.data);
          
          if (response.data.status === "success") {
            setCourses(response.data.data || []);
          } else {
            setError(response.data.message || "Failed to fetch courses");
          }
        }
      } catch (err) {
        console.error("Error fetching courses:", err);
        console.error("Error response:", err.response);
        setError("Unable to connect to server: " + (err.message || "Unknown error"));
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [isAdmin, token]);

  const handleRegisterClick = (courseId) => {
    navigate(`/register/${courseId}`);
  };

  const handleViewStudents = (course) => {
    setSelectedCourse(course);
    setShowStudentsModal(true);
  };

  const closeStudentsModal = () => {
    setShowStudentsModal(false);
    setSelectedCourse(null);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribeMessage("Thank you for subscribing to our newsletter!");
      setEmail("");
      setTimeout(() => setSubscribeMessage(""), 5000);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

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
          <Alert.Heading>Error Loading Courses</Alert.Heading>
          <p>{error}</p>
          <hr />
          <p className="mb-0 small">
            <strong>Debug Info:</strong><br />
            User Role: {user?.role || "Not logged in"}<br />
            Token: {token ? token.substring(0, 20) + "..." : "No token"}<br />
            Is Admin: {isAdmin ? "Yes" : "No"}
          </p>
          <p className="mt-2 mb-0 small">
            Please check:<br />
            1. Backend server is running on http://localhost:3000<br />
            2. You are logged in as admin<br />
            3. Database has courses and students data
          </p>
        </Alert>
        
        {/* Debug: Direct API Test */}
        <Alert variant="info" className="mt-3">
          <Alert.Heading>Quick Fix</Alert.Heading>
          <p>Make sure you have:</p>
          <ul>
            <li>Created admin user: <code>admin@sunbeam.com</code> with password <code>Sunbeam</code></li>
            <li>Inserted courses in the database</li>
            <li>Students enrolled in courses</li>
          </ul>
        </Alert>
      </Container>
    );
  }

  return (
    <div style={{ fontFamily: "Arial, sans-serif" }}>
      {/* Hero Section - Only for non-admin users */}
      {!isAdmin && (
        <div
          className="hero-section"
          style={{
            background: "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            padding: "120px 20px",
            textAlign: "center",
            color: "white",
          }}
        >
          <Container>
            <h4
              style={{
                fontSize: "1.5rem",
                marginBottom: "15px",
                fontWeight: "normal",
                letterSpacing: "2px",
              }}
            >
              Welcome to Sunbeam
            </h4>
            <h1
              style={{
                fontSize: "2.8rem",
                fontWeight: "bold",
                marginBottom: "20px",
                textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
              }}
            >
              Upgrade Your Career with Industry Ready Skills
            </h1>
            <Button
              variant="warning"
              size="lg"
              style={{
                fontWeight: "bold",
                padding: "12px 40px",
                borderRadius: "25px",
                color: "#333",
              }}
              onClick={() => courses.length > 0 && handleRegisterClick(courses[0]?.course_id)}
            >
              Get Started
            </Button>
          </Container>
        </div>
      )}

      {/* Admin Dashboard Header */}
      {isAdmin && (
        <div
          style={{
            background: "linear-gradient(135deg, #0b5e95 0%, #1a8fc4 100%)",
            padding: "60px 20px",
            textAlign: "center",
            color: "white",
          }}
        >
          <Container>
            <h1
              style={{
                fontSize: "2.5rem",
                fontWeight: "bold",
                marginBottom: "10px",
              }}
            >
              Admin Dashboard - Registered Courses
            </h1>
            <p className="mb-0">Manage your courses and view enrolled students</p>
          </Container>
        </div>
      )}

      {/* Courses Section */}
      <Container fluid style={{ padding: "60px 80px", backgroundColor: "#f8f9fa" }}>
        <h2
          style={{
            textAlign: "center",
            marginBottom: "50px",
            fontWeight: "bold",
            color: "#333",
          }}
        >
          {isAdmin ? "All Registered Courses" : "Available Courses"}
        </h2>

        <Row>
          {courses.length > 0 ? (
            courses.map((course) => (
              <Col md={6} lg={4} key={course.course_id} className="mb-4">
                <Card
                  style={{
                    border: "none",
                    borderRadius: "15px",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                    overflow: "hidden",
                    height: "100%",
                  }}
                >
                  {/* Course Image Placeholder */}
                  <div
                    style={{
                      height: "160px",
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                    }}
                  >
                    <span style={{ fontSize: "60px", color: "white" }}>📚</span>
                    {isAdmin && (
                      <span
                        style={{
                          position: "absolute",
                          top: "10px",
                          right: "10px",
                          background: "rgba(255,255,255,0.9)",
                          padding: "5px 12px",
                          borderRadius: "20px",
                          fontSize: "0.85rem",
                          fontWeight: "bold",
                          color: "#0b5e95",
                        }}
                      >
                        {course.registered_students} Students
                      </span>
                    )}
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

                    {/* Course Details for Admin */}
                    {isAdmin && (
                      <div className="mb-3">
                        <p className="mb-1">
                          <strong>Fees:</strong> ₹{course.fees}
                        </p>
                        <p className="mb-1">
                          <strong>Start:</strong> {formatDate(course.start_date)}
                        </p>
                        <p className="mb-0">
                          <strong>End:</strong> {formatDate(course.end_date)}
                        </p>
                        <p className="mb-0 text-muted small mt-1">
                          <strong>Video Expiry:</strong> {course.video_expire_days} days
                        </p>
                      </div>
                    )}

                    {/* Course Description for Students */}
                    {!isAdmin && course.description && (
                      <Card.Text
                        style={{
                          color: "#666",
                          fontSize: "0.9rem",
                          marginBottom: "20px",
                        }}
                      >
                        {course.description.length > 100
                          ? `${course.description.substring(0, 100)}...`
                          : course.description}
                      </Card.Text>
                    )}

                    {/* Admin: View Enrolled Students Button */}
                    {isAdmin && (
                      <div className="d-grid gap-2">
                        <Button
                          variant="primary"
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: "8px",
                            fontWeight: "bold",
                          }}
                          onClick={() => handleViewStudents(course)}
                        >
                          👥 View Enrolled Students ({course.registered_students})
                        </Button>
                      </div>
                    )}

                    {/* Student: Register Button */}
                    {!isAdmin && (
                      <div style={{ textAlign: "center" }}>
                        <Button
                          variant="primary"
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: "8px",
                            fontWeight: "bold",
                          }}
                          onClick={() => handleRegisterClick(course.course_id)}
                        >
                          Register
                        </Button>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <Col className="text-center">
              <Alert variant="info">
                <p className="mb-0">No courses available at the moment.</p>
              </Alert>
            </Col>
          )}
        </Row>
      </Container>

      {/* Features Section */}
      <Container fluid className="features-section" style={{ padding: "80px 20px", backgroundColor: "#fff" }}>
        <Container>
          <h2
            style={{
              textAlign: "center",
              marginBottom: "50px",
              fontWeight: "bold",
              color: "#333",
            }}
          >
            Why Choose Sunbeam?
          </h2>
          <Row>
            <Col md={6} lg={3} className="mb-4">
              <Card
                className="feature-card h-100"
                style={{
                  border: "none",
                  borderRadius: "15px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                  textAlign: "center",
                  padding: "30px 20px",
                }}
              >
                <div className="feature-icon mb-3" style={{ fontSize: "50px" }}>
                  👨‍🏫
                </div>
                <Card.Title style={{ fontWeight: "bold", color: "#333", marginBottom: "15px" }}>
                  Expert Instructors
                </Card.Title>
                <Card.Text style={{ color: "#666", fontSize: "0.9rem" }}>
                  Learn from industry experts with years of practical experience
                </Card.Text>
              </Card>
            </Col>
            <Col md={6} lg={3} className="mb-4">
              <Card
                className="feature-card h-100"
                style={{
                  border: "none",
                  borderRadius: "15px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                  textAlign: "center",
                  padding: "30px 20px",
                }}
              >
                <div className="feature-icon mb-3" style={{ fontSize: "50px" }}>
                  ♾️
                </div>
                <Card.Title style={{ fontWeight: "bold", color: "#333", marginBottom: "15px" }}>
                  Lifetime Access
                </Card.Title>
                <Card.Text style={{ color: "#666", fontSize: "0.9rem" }}>
                  Get lifetime access to course materials and updates
                </Card.Text>
              </Card>
            </Col>
            <Col md={6} lg={3} className="mb-4">
              <Card
                className="feature-card h-100"
                style={{
                  border: "none",
                  borderRadius: "15px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                  textAlign: "center",
                  padding: "30px 20px",
                }}
              >
                <div className="feature-icon mb-3" style={{ fontSize: "50px" }}>
                  💻
                </div>
                <Card.Title style={{ fontWeight: "bold", color: "#333", marginBottom: "15px" }}>
                  Remote Learning
                </Card.Title>
                <Card.Text style={{ color: "#666", fontSize: "0.9rem" }}>
                  Learn from anywhere in the world with our online courses
                </Card.Text>
              </Card>
            </Col>
            <Col md={6} lg={3} className="mb-4">
              <Card
                className="feature-card h-100"
                style={{
                  border: "none",
                  borderRadius: "15px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                  textAlign: "center",
                  padding: "30px 20px",
                }}
              >
                <div className="feature-icon mb-3" style={{ fontSize: "50px" }}>
                  📜
                </div>
                <Card.Title style={{ fontWeight: "bold", color: "#333", marginBottom: "15px" }}>
                  Certification
                </Card.Title>
                <Card.Text style={{ color: "#666", fontSize: "0.9rem" }}>
                  Earn recognized certificates upon course completion
                </Card.Text>
              </Card>
            </Col>
          </Row>
        </Container>
      </Container>

      {/* Statistics Section */}
      <div
        className="stats-section"
        style={{
          background: "linear-gradient(135deg, #0b5e95 0%, #1a8fc4 100%)",
          padding: "80px 20px",
          color: "white",
        }}
      >
        <Container>
          <Row>
            <Col xs={6} md={3} className="text-center mb-4">
              <h2 style={{ fontSize: "3rem", fontWeight: "bold", marginBottom: "10px" }}>15+</h2>
              <p style={{ fontSize: "1.2rem", marginBottom: 0 }}>Students</p>
            </Col>
            <Col xs={6} md={3} className="text-center mb-4">
              <h2 style={{ fontSize: "3rem", fontWeight: "bold", marginBottom: "10px" }}>10+</h2>
              <p style={{ fontSize: "1.2rem", marginBottom: 0 }}>Courses</p>
            </Col>
            <Col xs={6} md={3} className="text-center mb-4">
              <h2 style={{ fontSize: "3rem", fontWeight: "bold", marginBottom: "10px" }}>50+</h2>
              <p style={{ fontSize: "1.2rem", marginBottom: 0 }}>Instructors</p>
            </Col>
            <Col xs={6} md={3} className="text-center mb-4">
              <h2 style={{ fontSize: "3rem", fontWeight: "bold", marginBottom: "10px" }}>20+</h2>
              <p style={{ fontSize: "1.2rem", marginBottom: 0 }}>Countries</p>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Newsletter Section */}
      <Container fluid className="newsletter-section" style={{ padding: "80px 20px", backgroundColor: "#f8f9fa" }}>
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6} className="text-center">
              <h2
                style={{
                  fontWeight: "bold",
                  color: "#333",
                  marginBottom: "20px",
                }}
              >
                Subscribe to our newsletter
              </h2>
              <p style={{ color: "#666", marginBottom: "30px" }}>
                Stay updated with the latest courses and offers from Sunbeam
              </p>
              <Form onSubmit={handleSubscribe} className="d-flex gap-2 justify-content-center flex-wrap">
                <Form.Control
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    maxWidth: "400px",
                    borderRadius: "25px",
                    padding: "12px 20px",
                  }}
                />
                <Button
                  variant="primary"
                  type="submit"
                  style={{
                    borderRadius: "25px",
                    padding: "12px 30px",
                    fontWeight: "bold",
                    background: "#0b5e95",
                    border: "none",
                  }}
                >
                  Subscribe
                </Button>
              </Form>
              {subscribeMessage && (
                <Alert variant="success" className="mt-3">
                  {subscribeMessage}
                </Alert>
              )}
            </Col>
          </Row>
        </Container>
      </Container>

      {/* View Enrolled Students Modal */}
      <Modal show={showStudentsModal} onHide={closeStudentsModal} size="lg">
        <Modal.Header closeButton style={{ background: "#0b5e95", color: "white" }}>
          <Modal.Title>
            👥 Enrolled Students - {selectedCourse?.course_name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCourse?.students && selectedCourse.students.length > 0 ? (
            <Table striped bordered hover responsive>
              <thead style={{ background: "#f8f9fa" }}>
                <tr>
                  <th>Reg No</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                </tr>
              </thead>
              <tbody>
                {selectedCourse.students.map((student) => (
                  <tr key={student.reg_no}>
                    <td>{student.reg_no}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.mobile_no}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <Alert variant="warning">
              No students enrolled in this course yet.
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeStudentsModal}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Home;
