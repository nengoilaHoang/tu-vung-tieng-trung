const { execFile } = require("node:child_process");
const { readFile } = require("node:fs/promises");
const { createServer } = require("node:http");
const { extname, resolve, sep } = require("node:path");

const host = "127.0.0.1";
const rootDir = resolve(__dirname);
const pages = new Map([
    ["/", "index.html"],
    ["/index.html", "index.html"],
    ["/style.css", "style.css"],
    ["/singing.css", "singing.css"],
    ["/real-listening.css", "real-listening.css"],
    ["/app.js", "app.js"],
    ["/singing.js", "singing.js"],
    ["/real-listening.js", "real-listening.js"],
    ["/data/data.json", "data/data.json"],
    ["/datas/index.json", "datas/index.json"],
    ["/datas/songs/index.json", "datas/songs/index.json"],
    ["/datas/real-listening/index.json", "datas/real-listening/index.json"],
]);
const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".lrc": "text/plain; charset=utf-8",
    ".srt": "text/plain; charset=utf-8",
    ".vtt": "text/vtt; charset=utf-8",
};

const safeSegment = "[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?";
const safeFile = "[^/\\\\:*?\"<>|\\u0000-\\u001f]+";
const legacyImagePattern = new RegExp(`^/data/images/${safeFile}\\.svg$`, "iu");
const songJsonPattern = new RegExp(`^/datas/songs/(${safeSegment})\\.json$`, "iu");
const songImagePattern = new RegExp(`^/datas/songs/images/(${safeFile}\\.(?:svg|png|jpg|jpeg|webp))$`, "iu");
const songAudioPattern = new RegExp(`^/datas/songs/audio/(${safeFile}\\.(?:mp3|m4a|wav|ogg))$`, "iu");
const songLrcPattern = new RegExp(`^/datas/songs/lrc/(${safeFile}\\.lrc)$`, "iu");
const realListenJsonPattern = new RegExp(`^/datas/real-listening/(${safeSegment})\\.json$`, "iu");
const realListenImagePattern = new RegExp(`^/datas/real-listening/images/(${safeFile}\\.(?:svg|png|jpg|jpeg|webp))$`, "iu");
const realListenAudioPattern = new RegExp(`^/datas/real-listening/audio/(${safeFile}\\.(?:mp3|m4a|wav|ogg|mp4|webm))$`, "iu");
const realListenSubPattern = new RegExp(`^/datas/real-listening/subtitles/(${safeFile}\\.(?:srt|vtt))$`, "iu");
const lessonJsonPattern = new RegExp(`^/datas/(${safeSegment})/(data|listening)\\.json$`, "iu");
const lessonImagePattern = new RegExp(`^/datas/(${safeSegment})/images/(${safeFile}\\.(?:svg|png|jpg|webp))$`, "iu");

function resolveSafeFile(urlPath) {
    const mapped = pages.get(urlPath);
    if (mapped) return mapped;

    if (legacyImagePattern.test(urlPath)) {
        return urlPath.slice(1);
    }

    const songJsonMatch = urlPath.match(songJsonPattern);
    if (songJsonMatch) {
        return `datas/songs/${songJsonMatch[1]}.json`;
    }

    const songImageMatch = urlPath.match(songImagePattern);
    if (songImageMatch) {
        const fileName = songImageMatch[1];
        if (fileName === "." || fileName === ".." || fileName.includes("..")) return null;
        return `datas/songs/images/${fileName}`;
    }

    const songAudioMatch = urlPath.match(songAudioPattern);
    if (songAudioMatch) {
        const fileName = songAudioMatch[1];
        if (fileName === "." || fileName === ".." || fileName.includes("..")) return null;
        return `datas/songs/audio/${fileName}`;
    }

    const songLrcMatch = urlPath.match(songLrcPattern);
    if (songLrcMatch) {
        const fileName = songLrcMatch[1];
        if (fileName === "." || fileName === ".." || fileName.includes("..")) return null;
        return `datas/songs/lrc/${fileName}`;
    }

    const realListenJsonMatch = urlPath.match(realListenJsonPattern);
    if (realListenJsonMatch) {
        return `datas/real-listening/${realListenJsonMatch[1]}.json`;
    }

    const realListenImageMatch = urlPath.match(realListenImagePattern);
    if (realListenImageMatch) {
        const fileName = realListenImageMatch[1];
        if (fileName === "." || fileName === ".." || fileName.includes("..")) return null;
        return `datas/real-listening/images/${fileName}`;
    }

    const realListenAudioMatch = urlPath.match(realListenAudioPattern);
    if (realListenAudioMatch) {
        const fileName = realListenAudioMatch[1];
        if (fileName === "." || fileName === ".." || fileName.includes("..")) return null;
        return `datas/real-listening/audio/${fileName}`;
    }

    const realListenSubMatch = urlPath.match(realListenSubPattern);
    if (realListenSubMatch) {
        const fileName = realListenSubMatch[1];
        if (fileName === "." || fileName === ".." || fileName.includes("..")) return null;
        return `datas/real-listening/subtitles/${fileName}`;
    }

    const lessonJsonMatch = urlPath.match(lessonJsonPattern);
    if (lessonJsonMatch) {
        return `datas/${lessonJsonMatch[1]}/${lessonJsonMatch[2].toLowerCase()}.json`;
    }

    const lessonImageMatch = urlPath.match(lessonImagePattern);
    if (lessonImageMatch) {
        const fileName = lessonImageMatch[2];
        if (fileName === "." || fileName === ".." || fileName.includes("..")) return null;
        return `datas/${lessonImageMatch[1]}/images/${fileName}`;
    }

    return null;
}

function parsePort() {
    const portArgIndex = process.argv.indexOf("--port");
    if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
        const parsed = Number.parseInt(process.argv[portArgIndex + 1], 10);
        if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535) return parsed;
    }
    if (process.env.PORT) {
        const parsed = Number.parseInt(process.env.PORT, 10);
        if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535) return parsed;
    }
    return 0;
}

const server = createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" }).end();
        return;
    }

    try {
        const urlPath = decodeURIComponent(request.url.split("?")[0]);
        const relativeFile = resolveSafeFile(urlPath);
        if (!relativeFile) {
            response.writeHead(404).end();
            return;
        }

        const absoluteFile = resolve(rootDir, relativeFile);
        if (absoluteFile !== rootDir && !absoluteFile.startsWith(rootDir + sep)) {
            response.writeHead(403).end();
            return;
        }

        const body = await readFile(absoluteFile);
        const contentType = contentTypes[extname(absoluteFile).toLowerCase()] || "application/octet-stream";
        response.writeHead(200, {
            "Content-Type": contentType,
            "Cache-Control": "no-store",
        });
        response.end(request.method === "HEAD" ? undefined : body);
    } catch (error) {
        if (error instanceof URIError) {
            response.writeHead(400).end();
            return;
        }
        const missing = error.code === "ENOENT" || error.code === "ENOTDIR" || error.code === "EISDIR";
        response.writeHead(missing ? 404 : 500).end();
    }
});

server.on("error", (error) => {
    console.error(`Không mở được trang học: ${error.message}`);
    process.exitCode = 1;
});

server.listen(parsePort(), host, () => {
    const address = `http://${host}:${server.address().port}/`;
    console.log(`Góc tiếng Trung: ${address}`);
    console.log("Đóng cửa sổ này khi học xong.");

    if (process.argv.includes("--open")) {
        execFile(
            "powershell.exe",
            ["-NoProfile", "-Command", `Start-Process -FilePath '${address}'`],
            { windowsHide: true },
            (error) => {
                if (error) console.error(`Mở địa chỉ này trong trình duyệt: ${address}`);
            }
        );
    }
});
