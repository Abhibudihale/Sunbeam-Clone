//Manage Videos
import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Form, Button, Table, Modal, Alert } from "react-bootstrap";
import { toast } from "react-toastify";
import { getAllVideos, getAllCourses, addVideo, updateVideo, deleteVideo } from "../../Services/video_services";

function Managevideos() {
  const [videos, setVideos] = useState([]);
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    course_id: "",
    title: "",
    description: "",
    youtube_url: ""
  });
  const [loading, setLoading] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [error, setError] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState("");

  const token = sessionStorage.getItem("token");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch courses for dropdown and display
      const coursesResult = await getAllCourses();
      console.log("Courses API response:", coursesResult);
      
      if (coursesResult.status === "success") {
        setCourses(coursesResult.data || []);
      } else {
        setError(coursesResult.error || "Failed to fetch courses");
      }

      // Fetch videos
      const videosResult = await getAllVideos(selectedCourse || null);
      console.log("Videos API response:", videosResult);
      
      if (videosResult.status === "success") {
        setVideos(videosResult.data || []);
      } else {
        setError(videosResult.error || "Failed to fetch videos");
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCourse]);

  const handleInputChange = (e) => {
    let { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const convertToEmbedUrl = (url) => {
    if (!url) return "";
    
    // Already an embed URL
    if (url.includes("youtube.com/embed/")) {
      return url;
    }
    
    // Extract video ID from various YouTube URL formats
    let videoId = null;
    
    // Format: https://www.youtube.com/watch?v=VIDEO_ID
    const watchMatch = url.match(/[?&]v=([^&#]+)/);
    if (watchMatch) {
      videoId = watchMatch[1];
    }
    
    // Format: https://youtu.be/VIDEO_ID
    if (!videoId) {
      const shortMatch = url.match(/youtu\.be\/([^?&#]+)/);
      if (shortMatch) {
        videoId = shortMatch[1];
      }
    }
    
    // Format: https://www.youtube.com/embed/VIDEO_ID
    if (!videoId) {
      const embedMatch = url.match(/youtube\.com\/embed\/([^?&#]+)/);
      if (embedMatch) {
        videoId = embedMatch[1];
      }
    }
    
    // Format: https://www.youtube.com/v/VIDEO_ID (old format)
    if (!videoId) {
      const vMatch = url.match(/youtube\.com\/v\/([^?&#]+)/);
      if (vMatch) {
        videoId = vMatch[1];
      }
    }
    
    // If we found a video ID, convert to embed URL
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
    
    // Return original URL if not a YouTube URL
    return url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await addVideo(formData);
      if (result.status === "success") {
        toast.success("Video added successfully!");
        setFormData({
          course_id: "",
          title: "",
          description: "",
          youtube_url: ""
        });
        fetchData();
      } else {
        toast.error(result.error || "Failed to add video");
      }
    } catch (err) {
      toast.error("Error adding video: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (videoId) => {
    if (!window.confirm("Are you sure you want to delete this video?")) {
      return;
    }

    try {
      const result = await deleteVideo(videoId);
      if (result.status === "success") {
        toast.success("Video deleted successfully!");
        fetchData();
      } else {
        toast.error(result.error || "Failed to delete video");
      }
    } catch (err) {
      toast.error("Error deleting video");
      console.error(err);
    }
  };

  const handleEditClick = (video) => {
    setEditingVideo(video);
    setFormData({
      course_id: video.course_id,
      title: video.title,
      description: video.description,
      youtube_url: video.youtube_url
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateVideo(editingVideo.video_id, formData);
      if (result.status === "success") {
        toast.success("Video updated successfully!");
        setShowEditModal(false);
        setEditingVideo(null);
        setFormData({
          course_id: "",
          title: "",
          description: "",
          youtube_url: ""
        });
        fetchData();
      } else {
        toast.error(result.error || "Failed to update video");
      }
    } catch (err) {
      toast.error("Error updating video: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingVideo(null);
    setFormData({
      course_id: "",
      title: "",
      description: "",
      youtube_url: ""
    });
  };

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return "";
    const videoId = url.split("v=")[1] || url.split("/").pop();
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get videos for a specific course
  const getVideosForCourse = (courseId) => {
    console.log("Filtering videos - courseId:", courseId, "type:", typeof courseId);
    console.log("Available videos:", videos.map(v => ({id: v.video_id, courseId: v.course_id, title: v.title})));
    return videos.filter(v => {
      const match = v.course_id == courseId;
      console.log(`Video ${v.video_id}: course_id=${v.course_id} (${typeof v.course_id}) == ${courseId} (${typeof courseId}) = ${match}`);
      return match;
    });
  };

  if (loading) {
    return (
      <Container className="mt-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <Row>
        {/* Add Video Form */}
        <Col md={4}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">Add New Video</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Select Course</Form.Label>
                  <Form.Select
                    name="course_id"
                    value={formData.course_id}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select a course</option>
                    {courses.map((course) => (
                      <option key={course.course_id} value={course.course_id}>
                        {course.course_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Video Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter video title"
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
                    placeholder="Enter video description"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>YouTube URL</Form.Label>
                  <Form.Control
                    type="url"
                    name="youtube_url"
                    value={formData.youtube_url}
                    onChange={handleInputChange}
                    required
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                  <Form.Text className="text-muted">
                    Example: https://www.youtube.com/watch?v=dQw4w9WgXcQ
                  </Form.Text>
                </Form.Group>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? "Adding..." : "Add Video"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        {/* Videos List */}
        <Col md={8}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">All Videos</h5>
              <div className="d-flex gap-2">
                <Form.Select
                  style={{ width: "180px" }}
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                >
                  <option value="">All Courses</option>
                  {courses.map((course) => (
                    <option key={course.course_id} value={course.course_id}>
                      {course.course_name}
                    </option>
                  ))}
                </Form.Select>
                <Button variant="light" size="sm" onClick={fetchData}>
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
                  <p className="text-muted small">Make sure you have added courses first.</p>
                </div>
              ) : selectedCourse ? (
                // Show videos for selected course
                <div>
                  <h6 className="mb-3">
                    {courses.find(c => c.course_id == selectedCourse)?.course_name}
                  </h6>
                  {getVideosForCourse(selectedCourse).length === 0 ? (
                    <div className="text-center py-4">
                      <p className="text-muted mb-0">No videos found for this course.</p>
                    </div>
                  ) : (
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Title</th>
                          <th>Added Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {getVideosForCourse(selectedCourse).map((video) => (
                          <tr key={video.video_id}>
                            <td>{video.video_id}</td>
                            <td>
                              <a 
                                href={video.youtube_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                              >
                                {video.title}
                              </a>
                            </td>
                            <td>{formatDate(video.added_at)}</td>
                            <td>
                              <Button
                                variant="warning"
                                size="sm"
                                className="me-2"
                                onClick={() => handleEditClick(video)}
                              >
                                <i className="bi bi-pencil"></i> Edit
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDelete(video.video_id)}
                              >
                                <i className="bi bi-trash"></i> Delete
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </div>
              ) : (
                // Show all courses with their videos
                <div>
                  {courses.map((course) => {
                    const courseVideos = getVideosForCourse(course.course_id);
                    return (
                      <div key={course.course_id} className="mb-4">
                        <h6 className="text-primary border-bottom pb-2 mb-3">
                          {course.course_name}
                          <span className="badge bg-secondary ms-2">{courseVideos.length} videos</span>
                        </h6>
                        {courseVideos.length === 0 ? (
                          <p className="text-muted small ms-2">No videos added yet.</p>
                        ) : (
                          <Table striped bordered hover responsive size="sm" className="ms-2">
                            <thead>
                              <tr>
                                <th style={{ width: "60px" }}>ID</th>
                                <th style={{ width: "40%" }}>Title</th>
                                <th style={{ width: "20%" }}>Added Date</th>
                                <th style={{ width: "25%" }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {courseVideos.map((video) => (
                                <tr key={video.video_id}>
                                  <td>{video.video_id}</td>
                                  <td>
                                    <a 
                                      href={video.youtube_url} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                    >
                                      {video.title}
                                    </a>
                                  </td>
                                  <td>{formatDate(video.added_at)}</td>
                                  <td>
                                    <Button
                                      variant="warning"
                                      size="sm"
                                      className="me-1"
                                      onClick={() => handleEditClick(video)}
                                    >
                                      <i className="bi bi-pencil"></i>
                                    </Button>
                                    <Button
                                      variant="danger"
                                      size="sm"
                                      onClick={() => handleDelete(video.video_id)}
                                    >
                                      <i className="bi bi-trash"></i>
                                    </Button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </Table>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Edit Video Modal */}
      <Modal show={showEditModal} onHide={closeEditModal} size="lg">
        <Modal.Header closeButton className="bg-warning text-dark">
          <Modal.Title>Edit Video</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleEditSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Select Course</Form.Label>
              <Form.Select
                name="course_id"
                value={formData.course_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a course</option>
                {courses.map((course) => (
                  <option key={course.course_id} value={course.course_id}>
                    {course.course_name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Video Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="Enter video title"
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
                placeholder="Enter video description"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>YouTube URL</Form.Label>
              <Form.Control
                type="url"
                name="youtube_url"
                value={formData.youtube_url}
                onChange={handleInputChange}
                required
                placeholder="https://www.youtube.com/watch?v=..."
              />
              {formData.youtube_url && (
                <div className="mt-2 p-2 bg-light rounded small">
                  <strong>Embed URL:</strong> {formData.youtube_url}
                </div>
              )}
            </Form.Group>

            {formData.youtube_url && (
              <div className="mb-3">
                <Form.Label>Preview</Form.Label>
                <div className="ratio ratio-16x9">
                  <iframe
                    src={getYouTubeEmbedUrl(formData.youtube_url)}
                    title="Video preview"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            )}

            <div className="d-flex gap-2">
              <Button
                type="submit"
                variant="warning"
                disabled={loading}
              >
                {loading ? "Updating..." : "Update Video"}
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

export default Managevideos;
