import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Form, Button, Spinner, Modal } from "react-bootstrap";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { registerUser } from "../../Services/student_services";
import { getCourseById } from "../../Services/courses_services";
import { useSession } from "../../Context/SessionContext";
import logo from "../../assets/logo.png";

const Register = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, isStudent } = useSession();

  const [courseName, setCourseName] = useState("");
  const [courseFees, setCourseFees] = useState(0);
  const [videoExpireDays, setVideoExpireDays] = useState(15);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Guard: invalid URL
  useEffect(() => {
    if (!courseId) {
      toast.error("Invalid course");
      navigate("/");
    }
  }, [courseId, navigate]);

  // Auto-fetch course details and pre-fill if logged in
  useEffect(() => {
    if (!courseId) return;

    const fetchCourse = async () => {
      try {
        const res = await getCourseById(courseId);

        if (res?.status === "error") {
          toast.error(res.error || "Course not found");
          return;
        }

        const course = res?.data?.[0];

        if (!course) {
          toast.error("Course not found");
          return;
        }

        setCourseName(course.course_name || "");
        setCourseFees(course.fees || 0);
        setVideoExpireDays(course.video_expire_days || 15);
        
        // Pre-fill form if logged in as student
        if (isLoggedIn() && isStudent()) {
          const storedEmail = sessionStorage.getItem("email");
          const storedName = sessionStorage.getItem("student_name");
          if (storedEmail) {
            setEmail(storedEmail);
          }
          if (storedName) {
            setName(storedName);
          }
        }
      } catch (error) {
        console.error(error);
        toast.error("Failed to load course details");
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, isLoggedIn, isStudent]);

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    // Validate form
    if (!name || !email || !mobileNo) {
      toast.error("Please fill in all fields");
      return;
    }
    // Show payment modal
    setShowPayment(true);
  };

  const handlePaymentDone = async () => {
    setProcessingPayment(true);
    
    // Simulate payment processing
    setTimeout(async () => {
      setPaymentSuccess(true);
      
      // Wait a bit then register user
      setTimeout(async () => {
        setShowPayment(false);
        setProcessingPayment(false);
        
        // Register user to course
        const result = await registerUser(name, email, "Sunbeam", courseId, mobileNo);

        if (result?.status === "success") {
          // Store registration date and expiry in localStorage
          const registrationData = {
            registeredAt: new Date().toISOString(),
            expireDays: videoExpireDays,
            courseId: courseId
          };
          localStorage.setItem(`course_${courseId}_registration`, JSON.stringify(registrationData));
          
          if (isLoggedIn() && isStudent()) {
            toast.success(`Registration successful! Course: ${courseName}`);
            navigate("/");
          } else {
            toast.success(`Registration successful! Please login.`);
            navigate("/login");
          }
        } else {
          toast.error(result?.error || "Registration failed");
        }
      }, 1000);
    }, 2000);
  };

  const handleClosePayment = () => {
    if (!processingPayment) {
      setShowPayment(false);
    }
  };

  // Generate UPI payment URL
  const generateUPIUrl = () => {
    const upiId = "sunbeam@upi";
    const amount = courseFees;
    const note = `Course Fee: ${courseName}`;
    return `upi://pay?pa=${upiId}&pn=SUNBEAM%20COMPUTER%20EDUCATION&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;
  };

  // Generate QR code URL using API
  const getQRCodeUrl = () => {
    const upiUrl = generateUPIUrl();
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiUrl)}`;
  };

  return (
    <>
      <Container fluid className="d-flex align-items-center justify-content-center min-vh-100 bg-light py-5">
        <Row className="w-100 justify-content-center">
          <Col md={6} lg={5}>
            <Card className="shadow-lg border-0 rounded">
              <Card.Body className="p-4 p-md-5">
                <div className="text-center mb-4">
                  <h3 className="fw-bold text-primary">Register</h3>
                  <p className="text-muted">Enroll in your selected course</p>
                  {isLoggedIn() && isStudent() && (
                    <span className="badge bg-success mb-2">Logged in as Student</span>
                  )}
                </div>

                <Form onSubmit={handleProceedToPayment}>
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="Enter email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoggedIn() && isStudent()}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Mobile Number</Form.Label>
                    <Form.Control
                      type="tel"
                      placeholder="Enter mobile number"
                      value={mobileNo}
                      onChange={(e) => setMobileNo(e.target.value)}
                      required
                    />
                  </Form.Group>

                  {/* Auto-selected course */}
                  <Form.Group className="mb-4">
                    <Form.Label>Course</Form.Label>
                    <Form.Control
                      type="text"
                      value={loading ? "Loading..." : courseName || "Course not found"}
                      readOnly
                      className="bg-light fw-semibold"
                    />
                  </Form.Group>

                  {/* Course Fees */}
                  <Form.Group className="mb-4">
                    <Form.Label>Course Fee</Form.Label>
                    <div className="bg-light p-2 rounded">
                      <span className="fw-bold fs-5">₹{courseFees}</span>
                    </div>
                  </Form.Group>

                  {/* Expiry Info */}
                  <div className="bg-info bg-opacity-10 p-3 rounded mb-4">
                    <i className="bi bi-info-circle me-2 text-info"></i>
                    <small className="text-info">
                      Videos will expire in <strong>{videoExpireDays} days</strong> from registration date.
                    </small>
                  </div>

                  <Button
                    type="submit"
                    variant="success"
                    className="w-100 fw-semibold"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Spinner size="sm" className="me-2" />
                        Loading...
                      </>
                    ) : (
                      "Proceed to Payment"
                    )}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Payment Modal with QR Code */}
      <Modal 
        show={showPayment} 
        onHide={handleClosePayment}
        centered
        size="lg"
      >
        <Modal.Header closeButton={!processingPayment}>
          <Modal.Title>
            <img src={logo} alt="Sunbeam Logo" style={{ width: "30px", height: "30px", marginRight: "10px" }} />
            Payment Gateway
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {!paymentSuccess ? (
            <Row>
              <Col md={6} className="text-center">
                <h5 className="mb-3">Scan to Pay</h5>
                <div className="bg-white p-3 rounded shadow-sm d-inline-block mb-3">
                  <img 
                    src={getQRCodeUrl()} 
                    alt="Payment QR Code" 
                    style={{ width: "200px", height: "200px" }}
                  />
                </div>
                <p className="text-muted small">
                  Scan with any UPI app
                </p>
                <div className="mt-3">
                  <p className="mb-1"><strong>Amount:</strong> ₹{courseFees}</p>
                  <p className="mb-1"><strong>UPI ID:</strong> sunbeam@upi</p>
                  <p className="text-muted small">Or pay using UPI apps like PhonePe, GPay, Paytm</p>
                </div>
              </Col>
              <Col md={6}>
                <h5 className="mb-3">Payment Details</h5>
                <Card className="mb-3">
                  <Card.Body>
                    <p className="mb-1"><strong>Course:</strong> {courseName}</p>
                    <p className="mb-1"><strong>Name:</strong> {name}</p>
                    <p className="mb-1"><strong>Email:</strong> {email}</p>
                    <p className="mb-0"><strong>Mobile:</strong> {mobileNo}</p>
                  </Card.Body>
                </Card>
                <div className="bg-light p-3 rounded">
                  <p className="mb-1"><strong>Total Amount:</strong></p>
                  <h3 className="text-success">₹{courseFees}</h3>
                </div>
              </Col>
            </Row>
          ) : (
            <div className="text-center py-4">
              <div className="mb-3">
                <i className="bi bi-check-circle-fill text-success" style={{ fontSize: "60px" }}></i>
              </div>
              <h4 className="text-success">Payment Successful!</h4>
              <p>Registering you to the course...</p>
              <Spinner animation="border" variant="primary" />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          {!paymentSuccess && (
            <>
              <Button variant="secondary" onClick={handleClosePayment} disabled={processingPayment}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handlePaymentDone}
                disabled={processingPayment}
              >
                {processingPayment ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-2"></i>
                    Done (Payment Complete)
                  </>
                )}
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Register;
