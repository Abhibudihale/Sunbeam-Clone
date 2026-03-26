const jwt = require("jsonwebtoken");
const result = require("./result");
const config = require("./secret");

function authUser(req, res, next) {

    const allowedUrls = ["/user/signup", "/user/signin", "/course/all-active-courses", "/student/register-course"];

    // Check if URL matches exact allowed URLs or is a dynamic route pattern
    const isAllowed = allowedUrls.includes(req.url) || 
                      req.url.match(/^\/course\/\d+$/); // Matches /course/:courseId with numeric ID

    if (isAllowed) {
        return next();
    } else {
        const token = req.headers.token;
        if (!token) {
            return res.send(result.createResult("Token is missing"));
        }
        try {

                const payload = jwt.verify(token, config.SECRET);

                req.headers.email = payload.email;
                req.headers.role = payload.role;

                next();
             
        } catch (err) {
            return res.send(result.createResult("Token is invalid"));
        }
    }
}

module.exports = {
    authUser
};
