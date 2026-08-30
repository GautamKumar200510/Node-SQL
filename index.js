// const { faker } = require("@faker-js/faker");
// const mysql = require("mysql2");

// const connection = mysql.createConnection({
//     host: "localhost",
//     user: "root",
//     database: "delta_app",
//     password: "1234"
// });

// // Generate random user
// let getRandomUser = () => {
//     return {
//         id: faker.string.uuid(),
//         username: faker.internet.username(),
//         email: faker.internet.email(),
//         password: faker.internet.password()
//     };
// };

// // Create 100 users
// let users = [];

// for (let i = 1; i <= 20; i++) {
//     let user = getRandomUser();

//     users.push([
//         user.id,
//         user.username,
//         user.email,
//         user.password
//     ]);
// }

// // Bulk Insert
// // let q = "INSERT INTO users (id, username, email, password) VALUES ?";

// // connection.query(q, [users], (err, result) => {
// //     if (err) {
// //         console.log("Error:", err);
// //         return;
// //     }

// //     console.log("100 users inserted successfully!");
// //     console.log(result);

// //     connection.end();
// // });



const { faker } = require("@faker-js/faker");
const mysql = require("mysql2");
const express = require("express");
const path = require("path");
const methodOverride = require("method-override");

const app = express();

// Middleware
app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

// MySQL connection
const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    database: "delta_app",
    password: "1234",
});


// ==================== HOME ROUTE ====================

app.get("/", (req, res) => {
    let q = "SELECT COUNT(*) AS count FROM users";

    connection.query(q, (err, result) => {
        if (err) {
            console.log(err);
            return res.send("Some error in DB");
        }

        let count = result[0].count;

        res.render("home.ejs", { count });
    });
});


// ==================== SHOW USERS ROUTE ====================

app.get("/user", (req, res) => {
    let q = "SELECT * FROM users";

    connection.query(q, (err, users) => {
        if (err) {
            console.log(err);
            return res.send("Some error in DB");
        }

        console.log(users);

        res.render("showuser.ejs", { users });
    });
});


// ==================== EDIT ROUTE ====================

app.get("/user/:id/edit", (req, res) => {
    let { id } = req.params;

    let q = "SELECT * FROM users WHERE id = ?";

    connection.query(q, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.send("Some error in DB");
        }

        if (result.length === 0) {
            return res.send("User not found");
        }

        let user = result[0];

        console.log(user);

        res.render("edit.ejs", { user });
    });
});


// ==================== UPDATE ROUTE ====================

// UPDATE (DB) Route
app.patch("/user/:id", (req, res) => {
    let { id } = req.params;
    let { password: formPass, username: newUsername } = req.body;

    let q = "SELECT * FROM users WHERE id = ?";

    connection.query(q, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.send("Some error in DB");
        }

        if (result.length === 0) {
            return res.send("User not found");
        }

        let user = result[0];

        if (formPass !== user.password) {
            return res.send("WRONG password");
        }

        // Update username
        let updateQuery = "UPDATE users SET username = ? WHERE id = ?";

        connection.query(
            updateQuery,
            [newUsername, id],
            (err, result) => {
                if (err) {
                    console.log(err);
                    return res.send("Some error in DB");
                }

                console.log(result);
                res.send("User updated successfully!");
            }
        );
    });
});
// ==================== START SERVER ====================

app.listen(8080, () => {
    console.log("server is listening to port 8080");
});