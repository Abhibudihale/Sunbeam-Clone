const express = require("express");
const cors = require("cors");
const path = require('path');


const userRouter = require('./routes/user');
const adminRouter = require(`./routes/admin`);
const courseRouter = require(`./routes/courses`);
const studentRouter = require(`./routes/students`);
const videoRouter = require(`./routes/videos`);
const homeworkRouter = require(`./routes/homework`);


const { authUser } = require("./utils/auth");

const app = express() ; 

//Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors({
  origin: true,
  credentials: true
}));  

// Serve uploaded files
app.use('/homework/files', express.static(path.join(__dirname, 'uploads/homework')));
app.use('/homework/submissions', express.static(path.join(__dirname, 'uploads/submissions')));

//Authentication Middleware
app.use(authUser);

app.use("/user" , userRouter );
app.use("/admin", adminRouter);
app.use("/course", courseRouter);
app.use("/student", studentRouter);
app.use("/video", videoRouter);
app.use("/homework", homeworkRouter);


app.listen(3000 , "localhost", ()=>{
    console.log(`Server is starting at http://localhost:3000`);
});