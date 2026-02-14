const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "chatapp"
});

db.connect(err => {
    if (err) throw err;
    console.log("MySQL connected");
});

const express = require("express");
const app = express();
const http = require("http");
const server = http.createServer(app);

const { Server } = require("socket.io");
const io = new Server(server);

// Serve frontend files
app.use(express.static("public"));

// When a user connects
io.on("connection", (socket) => {

    db.query("SELECT username, message FROM messages", (err, results) => {
    if (!err) {
        results.forEach(row => {
            socket.emit("chat message", row);
        });
    }
    });

    console.log("User connected:", socket.id);

    socket.on("chat message", data => {

    const sql = "INSERT INTO messages (username, message) VALUES (?, ?)";
    db.query(sql, [data.username, data.message]);

    io.emit("chat message", data);
    });


    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});


server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
