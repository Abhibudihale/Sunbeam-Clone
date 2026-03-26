const mysql = require(`mysql2`);

const pool = mysql.createPool({
    host : "localhost",
    user : "root",
    password : "root",
    database : "Sunbeam_Online_portal_db"
});


module.exports = pool;