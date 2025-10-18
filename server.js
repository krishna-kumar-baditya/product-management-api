const express = require("express");
const app = express();
require("@dotenvx/dotenvx").config();
const db = require("./config/db");
const session = require('express-session')
const cors = require('cors')

const path = require('path')
// implement cors
app.use(cors({
    origin : 'http://localhost:5173',
}))

// static file
app.use('/uploads',express.static(path.join(__dirname,"/uploads")))
// form data handling
app.use(express.json());
app.use(
    express.urlencoded({
        extended: true,
    })
);

app.use(
    session({
        secret: "MyS3CR3T#@!@CGGmn",
        resave: false,
        saveUninitialized: true,
        cookie: { secure: false },
    })
);

app.use((req, res, next) => {
    let auth = require("./middlewares/auth.middleware")(req, res, next);
    app.use(auth.initialize());
    if (req.session.token && req.session.token != null) {
        req.headers["token"] = req.session.token;
    }
    next();
});

// api routes
// auth routes
app.use('/api/auth',require('./router/auth.routes'))
// user routes
app.use('/api/user',require('./router/user.routes'))

// Category routes
app.use("/api/category", require("./router/category.route"));
// Product routes
app.use("/api/product", require("./router/product.route"));
// Cart routes
app.use("/api/cart", require("./router/cart.routes"));
// Order routes
app.use("/api/order", require("./router/order.routes"));

const PORT = process.env.PORT;
app.listen(PORT, async () => {
    await db.connection();
    console.log(`server is running on http://127.0.0.1:${PORT}`);
});
