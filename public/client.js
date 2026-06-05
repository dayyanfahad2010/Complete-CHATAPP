// const socket = io();
// let messages = document.getElementById("message-input");
// let sendBtn = document.getElementById("send-btn");
// let onlineCount = document.getElementById("online-count");
// sendBtn.addEventListener("click", () => {
//     let message = messages.value;             
//     socket.emit("send-message", message);
//     messages.value = "";
// });
// socket.on("online-users", (count) => {
//     onlineCount.innerText = ` ${count}`;
// });

const socket = io();
 
// ── DOM refs ──────────────────────────────────────────────
const usernameModal   = document.getElementById("username-modal");
const usernameInput   = document.getElementById("username-input");
const joinBtn         = document.getElementById("join-btn");
 
const messageInput    = document.getElementById("message-input");
const sendBtn         = document.getElementById("send-btn");
const messagesList    = document.getElementById("messages");
const onlineCount     = document.getElementById("online-count");
const typingIndicator = document.getElementById("typing-indicator");
 
// ── State ─────────────────────────────────────────────────
let myUsername = "";
let typingTimeout;
 
// ── Helpers ───────────────────────────────────────────────
function appendMessage(text, type, sender = "") {
  const li = document.createElement("li");
  li.classList.add(type); // "mine" | "other" | "system"
 
  if (type !== "system" && sender) {
    const senderEl = document.createElement("div");
    senderEl.classList.add("msg-sender");
    senderEl.textContent = sender;
    li.appendChild(senderEl);
  }
 
  const textNode = document.createTextNode(text);
  li.appendChild(textNode);
 
  messagesList.appendChild(li);
  messagesList.scrollTop = messagesList.scrollHeight;
}
 
function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || !myUsername) return;
 
  // Emit to server with sender info
  socket.emit("send-message", { text, sender: myUsername });
  appendMessage(text, "mine", "You");
  messageInput.value = "";
 
  // Stop typing indicator
  socket.emit("typing", "");
}
 
// ── Join flow ─────────────────────────────────────────────
joinBtn.addEventListener("click", () => {
  const name = usernameInput.value.trim();
  if (!name) return;
 
  myUsername = name;
  socket.emit("joined-user", myUsername);
  usernameModal.style.display = "none";
  messageInput.focus();
});
 
usernameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") joinBtn.click();
});
 
// ── Send message ──────────────────────────────────────────
sendBtn.addEventListener("click", sendMessage);
 
messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});
 
// ── Typing indicator ──────────────────────────────────────
messageInput.addEventListener("input", () => {
  if (!myUsername) return;
 
  socket.emit("typing", myUsername);
 
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socket.emit("typing", ""); // stop typing
  }, 1500);
});
 
// ── Socket events ─────────────────────────────────────────
 
// Incoming message from another user
socket.on("receive-message", ({ text, sender }) => {
  if (sender === myUsername) return; // already shown locally
  appendMessage(text, "other", sender);
});
 
// User joined
socket.on("user-joined", (userName) => {
  if (userName === myUsername) return;
  appendMessage(`${userName} joined chat`, "system");
});
 
// User left
socket.on("user-left", (userName) => {
  if (!userName) return;
  appendMessage(`${userName} left chat`, "system");
});
 
// Online count
socket.on("online-users", (count) => {
  onlineCount.textContent = count;
});
 
// Typing indicator
socket.on("someone-typing", (typist) => {
  if (!typist) {
    typingIndicator.textContent = "";
  } else {
    typingIndicator.textContent = `${typist} typing...`;
  }
});