const express = require("express");
const path = require("path");
const rateLimit = require("express-rate-limit");

const downloadRoute = require("./routes/download");

const app = express();

app.use(express.json());
const downloadLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    max: 10,

    message: {

        success: false,

        message:
            "Too many download requests. Please try again later."

    }

});

app.use(express.static(path.join(__dirname, "public")));

app.use(
    "/download",
    downloadLimiter,
    downloadRoute
);
app.get("/", (req, res) => {

    res.sendFile(path.join(__dirname, "public", "index.html"));

});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Server Running On Port ${PORT}`);
});