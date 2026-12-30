
const http = require("node:http");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-6-luna";
const ALLOWED_ORIGIN = "https://jarvis-assistant-1f23.onrender.com";

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Vary": "Origin"
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;

  if (origin && origin !== ALLOWED_ORIGIN) {
    return send(res, 403, { error: "Origen no autorizado." });
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  if (req.method === "GET" && req.url === "/health") {
    return send(res, 200, { status: "ok" });
  }

  if (req.method !== "POST" || req.url !== "/chat") {
    return send(res, 404, { error: "Ruta no encontrada." });
  }

  if (!API_KEY) {
    return send(res, 503, { error: "Falta configurar la clave API." });
  }

  let body = "";

  req.on("data", chunk => {
    body += chunk;
    if (body.length > 12000) {
      req.destroy();
    }
  });

  req.on("end", async () => {
    try {
      const data = JSON.parse(body || "{}");
      const message = typeof data.message === "string"
  ? data.message.trim()
  : "";
      const history = Array.isArray(data.history)
  ? data.history.slice(-12).filter(item =>
      item &&
      ["user", "assistant"].includes(item.role) &&
      typeof item.content === "string" &&
      item.content.length <= 1000
    )
  : [];

      if (!message || message.length > 1000) {
        return send(res, 400, {
          error: "Mensaje vacío o demasiado largo."
        });
      }

      const response = await fetch(
        "https://api.openai.com/v1/responses",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: MODEL,
            instructions:
              "Eres JARVIS, un asistente virtual inteligente, " +
              "respetuoso y prudente. Habla en español, con un " +
              "tono formal, sereno y conciso, inspirado en un " +
              "asistente tecnológico británico.",
            input: history.length ? history : message,
            max_output_tokens: 350
          }),
          signal: AbortSignal.timeout(25000)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        console.error("OpenAI error:", response.status);
        return send(res, 502, {
          error: "El servicio de inteligencia artificial no respondió."
        });
      }

      const reply = (result.output || [])
        .flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n");

      return send(res, 200, {
        reply: reply || "No pude generar una respuesta."
      });

    } catch (error) {
      console.error(error.message);
      return send(res, 500, {
        error: "No se pudo procesar el mensaje."
      });
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("JARVIS API iniciado.");
});
