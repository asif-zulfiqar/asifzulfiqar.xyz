// A stand-in for Resend's HTTP API, for `npm run test:e2e:send`. Tests never
// reach the real service. The last line of an email is the sender's name:
// "Fail..." gets a 500, "Slow..." an answer after 12 s. Everything else is
// accepted and kept in memory, so a test can read what was sent.
import { createServer } from "node:http";

const PORT = Number(process.env.FAKE_RESEND_PORT ?? 3002);
const KEY = process.env.FAKE_RESEND_KEY ?? "test-key";
const received = [];

const answer = (response, status, body) => {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
};

createServer((request, response) => {
  if (request.method === "GET" && request.url === "/emails") {
    answer(response, 200, received);
    return;
  }
  if (request.method !== "POST" || request.url !== "/emails") {
    answer(response, 404, { message: "Not found" });
    return;
  }
  let raw = "";
  request.on("data", (chunk) => (raw += chunk));
  request.on("end", () => {
    if (request.headers.authorization !== `Bearer ${KEY}`) {
      answer(response, 401, { message: "Bad key" });
      return;
    }
    let email;
    try {
      email = JSON.parse(raw);
    } catch {
      answer(response, 422, { message: "Bad JSON" });
      return;
    }
    const name = String(email.text ?? "")
      .split("\n")
      .at(-1);
    if (name?.startsWith("Fail")) {
      answer(response, 500, { message: "Refused" });
      return;
    }
    const accept = () => {
      received.push(email);
      answer(response, 200, { id: String(received.length) });
    };
    if (name?.startsWith("Slow")) setTimeout(accept, 12_000);
    else accept();
  });
}).listen(PORT);
