//ManageCourses
import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Form, Button, Table, Modal, Alert } from "react-bootstrap";
import { toast } from "react-toastify";
import axios from "axios";
import config from "../../Services/config";
import { getAllCourses, addCourse, updateCourse, deleteCourse } from "../../Services/courses_services";

function Managecourses() {
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    course_name: "",
    description: "",
    fees: "",
    start_date: "",
    end_date: "",
    video_expire_days: 15
  });
  const [loading, setLoading] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAllCourses();
      console.log("Courses API response:", result);
      
      if (result.status === "success") {
        setCourses(result.data || []);
        if (result.data && result.data.length === 0) {
          setError("No courses found in database. Please add courses or run the SQL script to insert sample data.");
        }
      } else {
        setError(result.error || "Failed to fetch courses");
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      setError("Error connecting to server. Please check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await addCourse(formData);
      if (result.status === "success") {
        toast.success("Course added successfully!");
        setFormData({
          course_name: "",
          description: "",
          fees: "",
          start_date: "",
          end_date: "",
          video_expire_days: 15
        });
        fetchCourses();
      } else {
        toast.error(result.error || "Failed to add course");
      }
    } catch (error) {
      toast.error("Error adding course: " + (error.message || "Unknown error"));
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm("Are you sure you want to delete this course?")) {
      return;
    }

    try {
      console.log("Deleting course with ID:", courseId);
      const result = await deleteCourse(courseId);
      console.log("Delete response:", result);
      
      if (result.status === "success") {
        toast.success("Course deleted successfully!");
        fetchCourses();
      } else {
        toast.error(result.error || "Failed to delete course");
      }
    } catch (error) {
      toast.error("Error deleting course: " + error.message);
      console.error("Delete error:", error);
    }
  };

  const handleEditClick = (course) => {
    setEditingCourse(course);
    setFormData({
      course_name: course.course_name,
      description: course.description,
      fees: course.fees,
      start_date: course.start_date.split('T')[0],
      end_date: course.end_date.split('T')[0],
      video_expire_days: course.video_expire_days
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateCourse(editingCourse.course_id, formData);
      if (result.status === "success") {
        toast.success("Course updated successfully!");
        setShowEditModal(false);
        setEditingCourse(null);
        setFormData({
          course_name: "",
          description: "",
          fees: "",
          start_date: "",
          end_date: "",
          video_expire_days: 15
        });
        fetchCourses();
      } else {
        toast.error(result.error || "Failed to update course");
      }
    } catch (error) {
      toast.error("Error updating course: " + (error.message || "Unknown error"));
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingCourse(null);
    setFormData({
      course_name: "",
      description: "",
      fees: "",
      start_date: "",
      end_date: "",
      video_expire_days: 15
    });
  };

  return (
    <Container fluid className="py-4">
      <Row>
        {/* Add Course Form */}
        <Col md={4}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">Add New Course</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Course Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="course_name"
                    value={formData.course_name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter course name"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    rows={3}
                    placeholder="Enter course description"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Fees (₹)</Form.Label>
                  <Form.Control
                    type="number"
                    name="fees"
                    value={formData.fees}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter course fees"
                  />
                </Form.Group>

                <Row>
                  <Col xs={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Start Date</Form.Label>
                      <Form.Control
                        type="date"
                        name="start_date"
                        value={formData.start_date}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col xs={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>End Date</Form.Label>
                      <Form.Control
                        type="date"
                        name="end_date"
                        value={formData.end_date}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Video Expire Days</Form.Label>
                  <Form.Control
                    type="number"
                    name="video_expire_days"
                    value={formData.video_expire_days}
                    onChange={handleInputChange}
                    min="1"
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? "Adding..." : "Add Course"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        {/* Course List */}
        <Col md={8}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">All Courses</h5>
              <div>
                <Button variant="light" size="sm" className="me-2" onClick={fetchCourses}>
                  <i className="bi bi-arrow-clockwise"></i> Refresh
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              {error && (
                <Alert variant="warning" className="mb-3">
                  {error}
                </Alert>
              )}
              {courses.length === 0 && !error ? (
                <div className="text-center py-4">
                  <p className="text-muted mb-3">No courses found in database.</p>
                  <p className="text-muted small">Make sure you have:</p>
                  <ul className="text-muted small text-start d-inline-block">
                    <li>Run the SQL script to create tables and insert sample data</li>
                    <li>Started the backend server</li>
                    <li>Logged in as admin user</li>
                  </ul>
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Course Name</th>
                      <th>Fees</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course) => (
                      <tr key={course.course_id}>
                        <td>{course.course_id}</td>
                        <td>{course.course_name}</td>
                        <td>₹{course.fees}</td>
                        <td>{new Date(course.start_date).toLocaleDateString()}</td>
                        <td>{new Date(course.end_date).toLocaleDateString()}</td>
                        <td>
                          <Button
                            variant="warning"
                            size="sm"
                            className="me-2"
                            onClick={() => handleEditClick(course)}
                          >
                            <i className="bi bi-pencil"></i> Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(course.course_id)}
                          >
                            <i className="bi bi-trash"></i> Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Edit Course Modal */}
      <Modal show={showEditModal} onHide={closeEditModal} size="lg">
        <Modal.Header closeButton className="bg-warning text-dark">
          <Modal.Title>Edit Course</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleEditSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Course Name</Form.Label>
              <Form.Control
                type="text"
                name="course_name"
                value={formData.course_name}
                onChange={handleInputChange}
                required
                placeholder="Enter course name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={3}
                placeholder="Enter course description"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Fees (₹)</Form.Label>
              <Form.Control
                type="number"
                name="fees"
                value={formData.fees}
                onChange={handleInputChange}
                required
                placeholder="Enter course fees"
              />
            </Form.Group>

            <Row>
              <Col xs={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col xs={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Video Expire Days</Form.Label>
              <Form.Control
                type="number"
                name="video_expire_days"
                value={formData.video_expire_days}
                onChange={handleInputChange}
                min="1"
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button
                type="submit"
                variant="warning"
                disabled={loading}
              >
                {loading ? "Updating..." : "Update Course"}
              </Button>
              <Button
                variant="secondary"
                onClick={closeEditModal}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default Managecourses;
