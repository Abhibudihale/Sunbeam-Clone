import { Row, Col } from "react-bootstrap";

function Footer() {
  return (
    <footer className="bg-dark text-white pt-5 pb-4 mt-5">
      <div className="container">
        <Row className="mb-4">
          <Col md-4 className="mb-4">
            <h5 className="text-uppercase mb-4 fw-bold text-warning">
              Sunbeam Institute
            </h5>
            <p className="text-secondary">
              Empowering students with industry-relevant skills through quality
              education and hands-on training in software development.
            </p>
          </Col>

          <Col md-4 className="mb-4">
            <h5 className="text-uppercase mb-4 fw-bold">Our Branches</h5>
            <ul className="list-unstyled">
              <li className="mb-3">
                <i className="bi bi-geo-alt-fill text-warning me-2"></i>
                <strong>Karad</strong>
                <p className="text-secondary mb-0 ms-4 small">
                  Sunbeam, Near ST Stand, Karad
                </p>
              </li>
              <li className="mb-3">
                <i className="bi bi-geo-alt-fill text-warning me-2"></i>
                <strong>Hinjewadi</strong>
                <p className="text-secondary mb-0 ms-4 small">
                   Phase 2 of the Rajiv Gandhi Infotech Park, Hinjawadi, Pune
                </p>
              </li>
              <li className="mb-3">
                <i className="bi bi-geo-alt-fill text-warning me-2"></i>
                <strong>MarketYard Pune</strong>
                <p className="text-secondary mb-0 ms-4 small">
                  Sunbeam Building, Market Yard, Pune
                </p>
              </li>
            </ul>
          </Col>

          <Col md-4 className="mb-4">
            <h5 className="text-uppercase mb-4 fw-bold">Contact Us</h5>
            <ul className="list-unstyled">
              <li className="mb-3">
                <i className="bi bi-telephone-fill text-warning me-2"></i>
                <a
                  href="tel:+91 82 82 82 9806"
                  className="text-white text-decoration-none"
                >
                 +91 82 82 82 9806
                </a>
              </li>
              <li className="mb-3">
                <i className="bi bi-envelope-fill text-warning me-2"></i>
                <a
                  href="mailto:info@sunbeam.com"
                  className="text-white text-decoration-none"
                >
                   scc@sunbeaminfo.in
                </a>
              </li>
              <li className="mb-3">
                <i className="bi bi-globe text-warning me-2"></i>
                <a
                  href="https://www.sunbeam.com"
                  className="text-white text-decoration-none"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  www.sunbeam.com
                </a>
              </li>
            </ul>

            <div className="mt-4">
              <a
                href="https://m.facebook.com/pages/Sunbeam-Institute-Of-Information-Technology/207398239756285"
                className="text-white me-3 fs-5"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bi bi-facebook"></i>
              </a>
              <a
                href="https://www.instagram.com/sunbeamcomputingtechnologies?igsh=bGJvYnRyeGxmdGhw"
                className="text-white fs-5"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bi bi-instagram"></i>
              </a>
            </div>
          </Col>
        </Row>

        <Row className="border-top border-secondary pt-4">
          <Col className="text-center">
            <p className="mb-0 text-secondary">
              © {new Date().getFullYear()} Sunbeam Institute. All rights
              reserved.
            </p>
          </Col>
        </Row>
      </div>
    </footer>
  );
}

export default Footer;
