import { useEffect, useState } from "react";
import { getDashboardStats, getEnrolledStudents } from "../../Services/admin_services";

const AdminDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [openCourseId, setOpenCourseId] = useState(null);
  const [stats, setStats] = useState({
    total_courses: 0,
    total_students: 0,
    total_videos: 0,
    total_earnings: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch dashboard stats
      const statsResponse = await getDashboardStats();
      console.log("Stats Response:", statsResponse);
      if (statsResponse && statsResponse.status === "success") {
        setStats(statsResponse.data);
        console.log("Total Courses:", statsResponse.data.total_courses);
        console.log("Total Students (enrolled only, excluding admin):", statsResponse.data.total_students);
        console.log("Total Videos:", statsResponse.data.total_videos);
        console.log("Total Earnings:", statsResponse.data.total_earnings);
      }

      // Fetch enrolled students
      const studentsResponse = await getEnrolledStudents();
      console.log("Students Response:", studentsResponse);
      if (studentsResponse && studentsResponse.status === "success") {
        const coursesData = studentsResponse.data || [];
        console.log("Number of courses with students:", coursesData.length);
        coursesData.forEach(course => {
          console.log(`Course: ${course.course_name}, Students: ${course.registered_students}`);
        });
        setCourses(coursesData);
      } else if (studentsResponse && studentsResponse.status === "error") {
        setError(studentsResponse.error || "Failed to fetch courses");
      }
    } catch (err) {
      setError("Failed to load dashboard data: " + err.message);
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const toggleStudents = (courseId) => {
    setOpenCourseId(openCourseId === courseId ? null : courseId);
  };

  const handleCardClick = (type) => {
    setModalType(type);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
  };

  if (loading) {
    return (
      <div className="container mt-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container my-4">
      {/* Statistics Cards */}
      <h2 className="mb-4">Admin Dashboard</h2>
      
      <div className="row g-4 mb-5">
        {/* Total Courses Card */}
        <div className="col-md-3 col-sm-6">
          <div 
            className="card h-100 border-0 shadow-sm card-hover"
            onClick={() => handleCardClick('courses')}
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div className="card-body text-center">
              <div className="icon-container mb-3">
                <i className="bi bi-book fs-1 text-primary"></i>
              </div>
              <h5 className="card-title text-muted mb-2">Total Courses</h5>
              <h2 className="fw-bold text-primary">{stats.total_courses}</h2>
              <small className="text-muted">Click to view details</small>
            </div>
          </div>
        </div>

        {/* Total Students Card */}
        <div className="col-md-3 col-sm-6">
          <div 
            className="card h-100 border-0 shadow-sm card-hover"
            onClick={() => handleCardClick('students')}
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div className="card-body text-center">
              <div className="icon-container mb-3">
                <i className="bi bi-people fs-1 text-success"></i>
              </div>
              <h5 className="card-title text-muted mb-2">Total Students</h5>
              <h2 className="fw-bold text-success">{stats.total_students}</h2>
              <small className="text-muted">Click to view by course</small>
            </div>
          </div>
        </div>

        {/* Total Videos Card */}
        <div className="col-md-3 col-sm-6">
          <div 
            className="card h-100 border-0 shadow-sm card-hover"
            onClick={() => handleCardClick('videos')}
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div className="card-body text-center">
              <div className="icon-container mb-3">
                <i className="bi bi-play-circle fs-1 text-warning"></i>
              </div>
              <h5 className="card-title text-muted mb-2">Total Videos</h5>
              <h2 className="fw-bold text-warning">{stats.total_videos}</h2>
              <small className="text-muted">Click to view details</small>
            </div>
          </div>
        </div>

        {/* Total Earnings Card */}
        <div className="col-md-3 col-sm-6">
          <div 
            className="card h-100 border-0 shadow-sm card-hover"
            onClick={() => handleCardClick('earnings')}
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div className="card-body text-center">
              <div className="icon-container mb-3">
                <i className="bi bi-currency-rupee fs-1 text-danger"></i>
              </div>
              <h5 className="card-title text-muted mb-2">Total Earnings</h5>
              <h2 className="fw-bold text-danger">{formatCurrency(stats.total_earnings)}</h2>
              <small className="text-muted">Click to view details</small>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for card details */}
      {showModal && (
        <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {modalType === 'students' && 'Students by Course'}
                  {modalType === 'courses' && 'All Courses'}
                  {modalType === 'videos' && 'Videos by Course'}
                  {modalType === 'earnings' && 'Earnings by Course'}
                </h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <div className="modal-body">
                {modalType === 'students' && (
                  <div className="table-responsive">
                    <table className="table table-bordered table-striped">
                      <thead className="table-dark">
                        <tr>
                          <th>Course Name</th>
                          <th>Number of Students</th>
                        </tr>
                      </thead>
                      <tbody>
                        {courses.map((course) => (
                          <tr key={course.course_id}>
                            <td>{course.course_name}</td>
                            <td>
                              <span className="badge bg-success fs-6">
                                {course.registered_students}
                              </span>
                            </td>
                          </tr>
                        ))}
                        <tr className="table-secondary">
                          <td><strong>Total</strong></td>
                          <td><strong>{stats.total_students}</strong></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
                {modalType === 'courses' && (
                  <div className="table-responsive">
                    <table className="table table-bordered table-striped">
                      <thead className="table-dark">
                        <tr>
                          <th>Course ID</th>
                          <th>Course Name</th>
                          <th>Fees</th>
                          <th>Students</th>
                        </tr>
                      </thead>
                      <tbody>
                        {courses.map((course) => (
                          <tr key={course.course_id}>
                            <td>{course.course_id}</td>
                            <td>{course.course_name}</td>
                            <td>₹{course.fees}</td>
                            <td>{course.registered_students}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {modalType === 'videos' && (
                  <div className="alert alert-info">
                    Video details by course - Feature coming soon
                  </div>
                )}
                {modalType === 'earnings' && (
                  <div className="table-responsive">
                    <table className="table table-bordered table-striped">
                      <thead className="table-dark">
                        <tr>
                          <th>Course Name</th>
                          <th>Students</th>
                          <th>Course Fee</th>
                          <th>Total Earnings</th>
                        </tr>
                      </thead>
                      <tbody>
                        {courses.map((course) => (
                          <tr key={course.course_id}>
                            <td>{course.course_name}</td>
                            <td>{course.registered_students}</td>
                            <td>₹{course.fees}</td>
                            <td>₹{course.fees * course.registered_students}</td>
                          </tr>
                        ))}
                        <tr className="table-success">
                          <td colSpan="3"><strong>Total</strong></td>
                          <td><strong>{formatCurrency(stats.total_earnings)}</strong></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Registered Courses Section */}
      <h2 className="text-center mb-4">Registered Courses</h2>

      <div className="row">
        {courses.map((course) => (
          <div className="col-md-6 mb-4" key={course.course_id}>
            <div className="card shadow h-100">
              <div className="card-body">
                <h5 className="card-title text-primary">
                  {course.course_name}
                </h5>

                <p className="text-muted">
                  {course.course_name === "MERN"
                    ? "Full-stack development using MongoDB, Express, React & Node."
                    : "Master data analysis, Python, ML & AI fundamentals."}
                </p>

                <hr />

                <p>
                  <strong>Fees:</strong> ₹{course.fees}
                </p>
                <p>
                  <strong>Start Date:</strong>{" "}
                  {new Date(course.start_date).toDateString()}
                </p>
                <p>
                  <strong>📅 End Date:</strong>{" "}
                  {new Date(course.end_date).toDateString()}
                </p>
                <p>
                  <strong>🎥 Video Expiry:</strong> {course.video_expire_days}{" "}
                  days
                </p>

                <div className="alert alert-info py-2">
                  Total Fees: <strong>₹{course.fees}</strong>
                </div>

                <p>
                  <strong>👥 Registered Students:</strong>{" "}
                  <span className="badge bg-success">
                    {course.registered_students}
                  </span>
                </p>

                <button
                  className="btn btn-primary w-100"
                  onClick={() => toggleStudents(course.course_id)}
                >
                  {openCourseId === course.course_id
                    ? "Hide Registered Students"
                    : `View Registered Students (${course.registered_students})`}
                </button>

                {openCourseId === course.course_id && (
                  <div className="mt-4">
                    <h6 className="text-success mb-2">👨‍🎓 Enrolled Students</h6>

                    {course.students.length === 0 ? (
                      <p className="text-danger">No students enrolled</p>
                    ) : (
                      <table className="table table-sm table-bordered">
                        <thead className="table-light">
                          <tr>
                            <th>Reg No</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Mobile</th>
                          </tr>
                        </thead>
                        <tbody>
                          {course.students.map((student) => (
                            <tr key={student.reg_no}>
                              <td>{student.reg_no}</td>
                              <td>{student.name}</td>
                              <td>{student.email}</td>
                              <td>{student.mobile_no}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal backdrop */}
      {showModal && <div className="modal-backdrop fade show"></div>}
    </div>
  );
};

export default AdminDashboard;
