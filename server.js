const http = require("http");

const PORT = process.env.PORT || 3000;

// เก็บข้อมูลสถานะและคำสั่งของแต่ละห้อง
const rooms = {
  egg_link: {
    command: null,
    friend_status: null,
  },
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }

  // แปลง path เช่น /egg_link.json หรือ /egg_link/command.json
  const cleanUrl = (req.url || "/").split("?")[0];
  const parts = cleanUrl.replace(/^\/+|\/+$/g, "").split("/");

  if (!parts[0]) {
    return sendJson(res, 200, { ok: true, message: "Egg Relay Server is running" });
  }

  const roomName = parts[0].replace(/\.json$/i, "");
  const subKey = parts[1] ? parts[1].replace(/\.json$/i, "") : null;

  if (!rooms[roomName]) {
    rooms[roomName] = { command: null, friend_status: null };
  }

  if (req.method === "GET") {
    if (subKey) {
      return sendJson(res, 200, rooms[roomName][subKey] ?? null);
    }
    return sendJson(res, 200, rooms[roomName]);
  }

  if (req.method === "PUT" || req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      let parsed = null;
      try {
        parsed = body ? JSON.parse(body) : null;
      } catch (err) {
        return sendJson(res, 400, { error: "Invalid JSON" });
      }

      if (subKey) {
        rooms[roomName][subKey] = parsed;
        return sendJson(res, 200, { ok: true, [subKey]: parsed });
      } else {
        rooms[roomName] = { ...rooms[roomName], ...(parsed || {}) };
        return sendJson(res, 200, { ok: true, data: rooms[roomName] });
      }
    });
    return;
  }

  sendJson(res, 405, { error: "Method not allowed" });
});

server.listen(PORT, () => {
  console.log(`Relay server running on port ${PORT}`);
});
