const axios = require("axios");
const fs = require("fs");

exports.verifyURL = (url) => {

    try {

        const parsedURL = new URL(url);

        if (
            parsedURL.protocol !== "http:" &&
            parsedURL.protocol !== "https:"
        ) {
            return {
                success: false,
                message: "Only HTTP and HTTPS URLs are allowed"
            };
        }

        const hostname = parsedURL.hostname.toLowerCase();

        const blockedHosts = [
            "localhost",
            "127.0.0.1",
            "0.0.0.0",
            "::1"
        ];

        if (blockedHosts.includes(hostname)) {
            return {
                success: false,
                message: "This URL is not allowed"
            };
        }

        return {
            success: true
        };

    } catch {

        return {
            success: false,
            message: "Invalid URL"
        };

    }

};


// TEMPORARY: validation bypass for testing
exports.validateVideoURL = async (url) => {

    return {
        success: true
    };

};


// Download Video
exports.downloadVideo = async (url, filePath) => {

   console.log("DOWNLOAD URL:", url);

    const response = await axios({

        method: "GET",

        url: url,

        responseType: "stream",

        timeout: 30000

       });

    console.log("RESPONSE STATUS:", response.status);

    console.log(
        "CONTENT TYPE:",
        response.headers["content-type"]
    );

     return new Promise((resolve, reject) => {

        const writer = fs.createWriteStream(filePath);

        response.data.pipe(writer);

        writer.on("finish", () => {

            console.log("FILE SAVED SUCCESSFULLY");

            resolve(true);

        });

        writer.on("error", (error) => {

            console.error("FILE WRITE ERROR:", error);

            reject(error);

        });

    });

};