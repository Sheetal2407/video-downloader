const path = require("path");
const fs = require("fs");

const downloadService =
    require("../services/downloadService");

exports.downloadVideo = async (req, res) => {

    try {

        const { url } = req.body;

        // 1. URL Check
        const result =
            await downloadService.verifyURL(url);

        if (!result.success) {

            return res.status(400).json(result);

        }

        // 2. Video URL Check
        const videoCheck =
            await downloadService.validateVideoURL(url);

        if (!videoCheck.success) {

            return res.status(400).json(videoCheck);

        }

        // 3. Downloads Folder
        const downloadFolder =
            path.join(__dirname, "../downloads");

        if (!fs.existsSync(downloadFolder)) {

            fs.mkdirSync(downloadFolder, {
                recursive: true
            });

        }

        // 4. File Name
        const fileName =
            `video-${Date.now()}.mp4`;

        const filePath =
            path.join(downloadFolder, fileName);

        // 5. Download Video
        await downloadService.downloadVideo(
            url,
            filePath
        );

        // 6. Send File to User
        res.download(
            filePath,
            fileName,
            (error) => {

                if (error) {

                    console.error(
                        "Download Error:",
                        error
                    );

                }

                // Delete file after download
                if (fs.existsSync(filePath)) {

                    fs.unlink(
                        filePath,
                        (deleteError) => {

                            if (deleteError) {

                                console.error(
                                    "File Delete Error:",
                                    deleteError
                                );

                            }

                        }
                    );

                }

            }
        );

    }

    catch (error) {

       console.error("SERVER ERROR MESSAGE:", error.message);

    console.error("SERVER ERROR FULL:", error);

    return res.status(500).json({

        success: false,

        message: error.message

        });

    }

};