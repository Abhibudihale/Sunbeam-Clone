import React from "react";
import { Container, Row, Col, Card } from "react-bootstrap";

const About = () => {
  return (
    <>
      {/* Header Section */}
      <Container fluid className="bg-primary text-white py-5 text-center">
        <h1 className="display-5 fw-bold">About Sunbeam</h1>
        <p className="lead">
          Empowering professionals with cutting-edge training and solutions since the late 90's
        </p>
      </Container>

      {/* Content Sections */}
      <Container className="my-5">
        <Row className="mb-4">
          <Col md={{ span: 10, offset: 1 }}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <h4 className="text-primary fw-bold mb-3">
                  💡 Our Philosophy
                </h4>
                <p className="text-muted">
                  At Sunbeam we believe retaining a competitive edge is imperative for any individual in today's professional world. Companies are restructuring their organizations & reengineering their business processes. Not only have the challenges become more demanding, but also the rewards of staying at the forefront seem to be promising.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="mb-4">
          <Col md={{ span: 10, offset: 1 }}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <h4 className="text-primary fw-bold mb-3">
                  ⭐ Our Expertise
                </h4>
                <p className="text-muted">
                  In this scenario, technical & personal skills which provide effective solutions & time critical support are of principal significance for the long term growth of professionals. Sunbeam's expertise in effectively delivering training, solutions & services has made it a favored institution to many students & professionals focused on an aggressive career growth strategy.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row>
          <Col md={{ span: 10, offset: 1 }}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <h4 className="text-primary fw-bold mb-3">
                  🏆 Our Success
                </h4>
                <p className="text-muted">
                  Sunbeam's proven track record in bringing about effective transformations in individuals is backed by a solid understanding of the rapidly changing needs of the industry & the global business scenario. Sunbeam's success has been built on its comprehensively researched, innovative training methodologies, deployment of technology and an emphasis on transformational & industry-relevant programs offering value-added services to its clients.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default About;