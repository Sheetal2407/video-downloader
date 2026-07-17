// ===============================
// Toast Notification
// ===============================
let currentDownloadController = null;
function showToast(message) {

    const toastMessage =
        document.getElementById("toastMessage");

    const toastElement =
        document.getElementById("liveToast");

    if (!toastMessage || !toastElement) {
        return;
    }

    toastMessage.innerHTML = message;

    const toast =
        new bootstrap.Toast(toastElement);

    toast.show();

}


// ===============================
// Download Function
// ===============================
exports.getVideoInfo = async (url) => {

    try {

        const response = await axios.head(url);

        return {

            success: true,

            contentType:
                response.headers["content-type"],

            contentLength:
                response.headers["content-length"]

        };

    }

    catch {

        return {

            success: false,

            message: "Video information not available"

        };

    }

};
async function downloadVideo() {

    const btn =
        document.getElementById("downloadBtn1");

    const url =
        document.getElementById("url").value.trim();

    const result =
        document.getElementById("result");

    const loading =
        document.getElementById("loading");

    const box =
        document.getElementById("progressBox");

    const bar =
        document.getElementById("progressBar");


    // Clear previous result

    result.innerHTML = "";


    // Empty URL Check

    if (url === "") {

        result.innerHTML =
            "<span style='color:red'>" +
            "Please Enter Video URL" +
            "</span>";

        showToast("⚠ Please Enter Video URL");

        return;

    }


    // URL Validation

    try {

        new URL(url);

    }

    catch {

        result.innerHTML =
            "<span style='color:red'>" +
            "Invalid URL" +
            "</span>";

        showToast("❌ Invalid URL");

        return;

    }


    // Disable Button

    btn.disabled = true;

    btn.innerHTML =
        "⏳ Downloading...";

        document.getElementById(
    "cancelBtn"
).style.display = "block";

    // Show Loading

    loading.style.display =
        "block";


    box.style.display =
        "block";


    bar.style.width =
        "0%";


    bar.innerHTML =
        "Starting...";

currentDownloadController =
    new AbortController();
    try {

        // Send Request

        const response =
            await fetch("/download", {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    url: url

                }),
                  signal:
            currentDownloadController.signal

            });


        // Error Response

        if (!response.ok) {

            let errorMessage =
                "Download Failed";

            try {

                const errorData =
                    await response.json();

                errorMessage =
                    errorData.message ||
                    errorMessage;

            }

            catch {

                // Ignore JSON error

            }

            throw new Error(
                errorMessage
            );

        }


        // Read Video Blob

       const blob =
    await response.blob();

const fileSize =
    formatFileSize(blob.size);


        // Complete Progress

        bar.style.width =
            "100%";


        bar.innerHTML =
            "100%";


        // Create Download URL

        const downloadURL =
            window.URL.createObjectURL(blob);


        // Create Download Link

        const link =
            document.createElement("a");


        link.href =
            downloadURL;


        link.download =
            `video-${Date.now()}.mp4`;


        document.body.appendChild(link);


        link.click();


        link.remove();


        window.URL.revokeObjectURL(
            downloadURL
        );


        // Success Message

      result.innerHTML =
    "<span style='color:green'>" +

    "✅ Video Downloaded Successfully" +

    "<br>" +

    "📦 File Size: " +

    fileSize +

    "</span>";


        showToast(
            "✅ Video Downloaded Successfully"
        );


        // Save History

        saveHistory(url);


    }


    catch (error) {

        console.error(
            "Download Error:",
            error
        );


        result.innerHTML =
            "<span style='color:red'>" +
            "❌ " +
            error.message +
            "</span>";


        showToast(
            "❌ " + error.message
        );

    }


    finally {

        loading.style.display =
            "none";


        btn.disabled =
            false;


        btn.innerHTML =
            "Download";

              document.getElementById(
        "cancelBtn"
    ).style.display = "none";

    currentDownloadController =
        null;

    }

}


// ===============================
// Save History
// ===============================

function saveHistory(url) {

    let history =
        JSON.parse(
            localStorage.getItem("history")
        ) || [];


    // Remove duplicate URL

    history =
        history.filter(
            item => item !== url
        );


    // Add latest first

    history.unshift(url);


    // Maximum 10 records

    history =
        history.slice(0, 10);


    localStorage.setItem(
        "history",
        JSON.stringify(history)
    );


    loadHistory();

}


// ===============================
// Load History
// ===============================

function loadHistory() {

    let history =
        JSON.parse(
            localStorage.getItem("history")
        ) || [];


    let html =
        "";


    history.forEach(
        (item, index) => {

            html += `

            <li class="list-group-item d-flex
            justify-content-between align-items-center">

                <div
                style="overflow:hidden">

                    <strong>
                        🎬 Video ${index + 1}
                    </strong>

                    <br>

                    <small
                    class="text-muted"
                    style="word-break:break-all">

                        ${item}

                    </small>

                </div>

                <button
                    class="btn btn-sm btn-danger"
                    onclick="deleteHistory(${index})">

                    🗑

                </button>

            </li>

            `;

        }
    );


    const historyList =
        document.getElementById(
            "historyList"
        );


    if (historyList) {

        historyList.innerHTML =
            html;

    }

}


// ===============================
// Delete History
// ===============================

function deleteHistory(index) {

    let history =
        JSON.parse(
            localStorage.getItem("history")
        ) || [];


    history.splice(
        index,
        1
    );


    localStorage.setItem(
        "history",
        JSON.stringify(history)
    );


    loadHistory();


    showToast(
        "🗑 History Deleted"
    );

}


// ===============================
// Clear History
// ===============================

function clearHistory() {

    localStorage.removeItem(
        "history"
    );


    loadHistory();


    showToast(
        "🗑 History Cleared"
    );

}


// ===============================
// Dark Mode
// ===============================

function toggleTheme() {

    document.body.classList.toggle(
        "dark-mode"
    );


    const btn =
        document.getElementById(
            "themeBtn"
        );


    if (
        document.body.classList.contains(
            "dark-mode"
        )
    ) {

        btn.innerHTML =
            "☀ Light Mode";


        localStorage.setItem(
            "theme",
            "dark"
        );

    }

    else {

        btn.innerHTML =
            "🌙 Dark Mode";


        localStorage.setItem(
            "theme",
            "light"
        );

    }

}


// ===============================
// Load Saved Theme
// ===============================

function loadTheme() {

    const theme =
        localStorage.getItem(
            "theme"
        );


    const btn =
        document.getElementById(
            "themeBtn"
        );


    if (
        theme === "dark"
    ) {

        document.body.classList.add(
            "dark-mode"
        );


        if (btn) {

            btn.innerHTML =
                "☀ Light Mode";

        }

    }

}


// ===============================
// Counter Animation
// ===============================

function animateCounter(
    id,
    end,
    suffix = ""
) {

    const element =
        document.getElementById(
            id
        );


    if (!element) {

        return;

    }


    let count =
        0;


    const speed =
        Math.ceil(
            end / 100
        );


    const timer =
        setInterval(
            () => {

                count += speed;


                if (
                    count >= end
                ) {

                    count =
                        end;


                    clearInterval(
                        timer
                    );

                }


                element.innerHTML =
                    count + suffix;

            },
            20
        );

}


// ===============================
// Page Load
// ===============================

window.addEventListener(
    "load",
    function () {

        // Load History

        loadHistory();


        // Load Theme

        loadTheme();


        // Counter Animation

        animateCounter(
            "downloadCount",
            10000,
            "+"
        );


        animateCounter(
            "userCount",
            5000,
            "+"
        );


        animateCounter(
            "successCount",
            99,
            "%"
        );

    }
);
function cancelDownload() {

    if (currentDownloadController) {

        currentDownloadController.abort();

        currentDownloadController =
            null;

    }

    const btn =
        document.getElementById(
            "downloadBtn1"
        );

    const cancelBtn =
        document.getElementById(
            "cancelBtn"
        );

    const loading =
        document.getElementById(
            "loading"
        );

    const result =
        document.getElementById(
            "result"
        );


    loading.style.display =
        "none";


    cancelBtn.style.display =
        "none";


    btn.disabled =
        false;


    btn.innerHTML =
        "Download";


    result.innerHTML =
        "<span style='color:orange'>" +
        "⚠ Download Cancelled" +
        "</span>";


    showToast(
        "⚠ Download Cancelled"
    );

}
// ===============================
// File Size Formatter
// ===============================

function formatFileSize(bytes) {

    if (bytes === 0) {

        return "0 Bytes";

    }

    const units = [

        "Bytes",
        "KB",
        "MB",
        "GB"

    ];

    const i =
        Math.floor(
            Math.log(bytes) /
            Math.log(1024)
        );

    return (

        parseFloat(
            (
                bytes /
                Math.pow(1024, i)
            ).toFixed(2)

        ) +

        " " +

        units[i]

    );

}