const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || "";

// --- Helper: HTML Head & Style Standar ---
function baseHead(title) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<style>
  :root{
    --bg:#0b0f14;
    --panel:#121822;
    --panel2:#0f1520;
    --text:#e6edf3;
    --muted:#9aa7b2;
    --border:rgba(255,255,255,0.10);
    --accent:#4f8cff;
    --accent2:#63e6be;
    --danger:#ff4f4f;
  }
  *{box-sizing:border-box}
  body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,sans-serif;background:var(--bg);color:var(--text)}
  a{color:var(--accent);text-decoration:none}
  .page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}
  .card{width:100%;max-width:420px;background:linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03));border:1px solid var(--border);border-radius:18px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,0.35)}
  .brand{display:flex;gap:10px;align-items:center;margin-bottom:14px}
  .dot{width:12px;height:12px;border-radius:50%;background:var(--accent2);box-shadow:0 0 0 6px rgba(99,230,190,0.12)}
  h1{font-size:20px;margin:0}
  p{color:var(--muted);margin:8px 0 0}
  .field{margin-top:14px}
  label{display:block;font-size:12px;color:var(--muted);margin-bottom:6px}
  input{width:100%;padding:12px 12px;border-radius:12px;border:1px solid var(--border);background:rgba(0,0,0,0.25);color:var(--text);outline:none}
  input:focus{border-color:rgba(79,140,255,0.6);box-shadow:0 0 0 4px rgba(79,140,255,0.12)}
  .row{display:flex;gap:10px;margin-top:16px}
  button{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:rgba(79,140,255,0.16);color:var(--text);cursor:pointer;font-weight:600}
  button:hover{background:rgba(79,140,255,0.22)}
  .ghost{background:transparent}
  .ghost:hover{background:rgba(255,255,255,0.06)}
  .msg{margin-top:12px;font-size:13px;color:var(--muted)}
  .msg.err{color:#ff9b9b}
  .msg.ok{color:#b6f7d9}
  .small{margin-top:12px;font-size:13px;color:var(--muted)}
</style>
</head>`;
}

// --- Helper: Script Inisialisasi Supabase (Untuk Login/Register) ---
function supabaseInitScript() {
  return `<script>
  const SUPABASE_URL = ${JSON.stringify(SUPABASE_URL)};
  const SUPABASE_ANON_KEY = ${JSON.stringify(SUPABASE_ANON_KEY)};
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn("SUPABASE_URL / SUPABASE_ANON_KEY belum di-set di .env");
  }
  // Gunakan var check agar tidak error redeclare
  var supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
</script>`;
}

/** * HALAMAN LOGIN
 */
app.get("/login", (req, res) => {
  res.send(`${baseHead("Login — WebApp SJK")}
<body>
  <div class="page">
    <div class="card">
      <div class="brand"><div class="dot"></div><div>
        <h1>Login</h1>
        <p>Masuk untuk melanjutkan ke chatbot</p>
      </div></div>

      <form id="loginForm">
        <div class="field">
          <label>Email</label>
          <input type="email" id="email" placeholder="nama@email.com" required />
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" id="password" placeholder="••••••••" required />
        </div>

        <div class="row">
          <button type="submit">Masuk</button>
        </div>
      </form>

      <div id="msg" class="msg"></div>
      <div class="small">Belum punya akun? <a href="/register">Register</a></div>
    </div>
  </div>

  ${supabaseInitScript()}
  <script>
    (async function(){
      const { data: { session } } = await supabase.auth.getSession();
      if (session) window.location.href = "/";
    })();

    const msgEl = document.getElementById("msg");
    document.getElementById("loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      msgEl.textContent = "Login...";
      msgEl.className = "msg";

      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        msgEl.textContent = error.message;
        msgEl.className = "msg err";
        return;
      }
      msgEl.textContent = "Berhasil! Mengalihkan...";
      msgEl.className = "msg ok";
      window.location.href = "/";
    });
  </script>
</body>
</html>`);
});

/** * HALAMAN REGISTER
 */
app.get("/register", (req, res) => {
  res.send(`${baseHead("Register — WebApp SJK")}
<body>
  <div class="page">
    <div class="card">
      <div class="brand"><div class="dot"></div><div>
        <h1>Register</h1>
        <p>Buat akun baru untuk menyimpan chat history</p>
      </div></div>

      <form id="registerForm">
        <div class="field">
          <label>Email</label>
          <input type="email" id="email" placeholder="nama@email.com" required />
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" id="password" placeholder="min. 6 karakter" required />
        </div>

        <div class="row">
          <button type="submit">Buat Akun</button>
          <button class="ghost" type="button" onclick="window.location.href='/login'">Kembali</button>
        </div>
      </form>

      <div id="msg" class="msg"></div>
      <div class="small">Sudah punya akun? <a href="/login">Login</a></div>
    </div>
  </div>

  ${supabaseInitScript()}
  <script>
    (async function(){
      const { data: { session } } = await supabase.auth.getSession();
      if (session) window.location.href = "/";
    })();

    const msgEl = document.getElementById("msg");
    document.getElementById("registerForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      msgEl.textContent = "Membuat akun...";
      msgEl.className = "msg";

      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        msgEl.textContent = error.message;
        msgEl.className = "msg err";
        return;
      }

      msgEl.textContent = "Akun dibuat. Cek email untuk verifikasi (jika perlu), lalu Login.";
      msgEl.className = "msg ok";
    });
  </script>
</body>
</html>`);
});

/** * CHAT APP UTAMA (Halaman Home)
 */
app.get("/", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MEI NEXUS</title>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <style>
    body { margin: 0; font-family: sans-serif; background: #0b0f14; color: #e6edf3; height: 100vh; overflow: hidden; }
    .container { display: flex; height: 100vh; }
    .sidebar { width: 300px; background: #0f1520; border-right: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; padding: 12px; gap: 10px; }
    .brand { display: flex; gap: 10px; align-items: center; padding: 8px 10px; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; background: rgba(255,255,255,0.03); }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: #63e6be; box-shadow: 0 0 0 6px rgba(99,230,190,0.12); }
    .brand-title { font-weight: 700; font-size: 13px; }
    .brand-sub { font-size: 12px; color: rgba(230,237,243,0.65); }
    .btn { border: 1px solid rgba(255,255,255,0.10); background: rgba(79,140,255,0.14); color: #e6edf3; padding: 10px 12px; border-radius: 12px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; }
    .btn:hover { background: rgba(79,140,255,0.20); }
    .btn-ghost { background: transparent; margin-top: auto; }
    .btn-ghost:hover { background: rgba(255,255,255,0.06); }
    .chat-history { flex: 1; overflow-y: auto; padding: 2px; }
    .chat-history-item { padding: 10px; border-radius: 12px; cursor: pointer; margin-bottom: 6px; background: rgba(255,255,255,0.02); }
    .chat-history-item:hover { background: rgba(255,255,255,0.05); }
    .chat-history-item.active { border: 1px solid rgba(79,140,255,0.55); background: rgba(79,140,255,0.12); }
    .main { flex: 1; display: flex; flex-direction: column; background: #0b0f14; }
    .chat-header { padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02); }
    .chat-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 16px; }
    .message { display: flex; gap: 10px; max-width: 80%; }
    .message.user { align-self: flex-end; flex-direction: row-reverse; }
    .message-content { padding: 10px 14px; border-radius: 14px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.10); line-height: 1.5; font-size: 14px; }
    .message.user .message-content { background: rgba(79,140,255,0.16); border-color: rgba(79,140,255,0.35); }
    .chat-input-container { padding: 16px; border-top: 1px solid rgba(255,255,255,0.08); }
    .chat-input-form { display: flex; gap: 10px; }
    .chat-input { flex: 1; padding: 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.10); background: rgba(0,0,0,0.22); color: white; outline: none; }
    .chat-input:focus { border-color: #4f8cff; }
  </style>
</head>
<body>
  <div class="container">
    <div class="sidebar">
      <div class="brand">
        <div class="dot"></div>
        <div>
          <div class="brand-title">WebApp SJK</div>
          <div class="brand-sub" id="userEmail">Memuat akun...</div>
        </div>
      </div>
      <button class="btn" onclick="startNewChat()">+ Chat Baru</button>
      <div class="chat-history" id="chatHistory"></div>
      <button class="btn btn-ghost" onclick="logout()">Logout</button>
    </div>
    <div class="main">
      <div class="chat-header"><b id="chatTitle">Chat</b></div>
      <div class="chat-messages" id="chatMessages">
         <div style="text-align:center;color:#666;margin-top:20px;">Memuat data...</div>
      </div>
      <div class="chat-input-container">
        <form class="chat-input-form" onsubmit="sendMessage(event)">
          <input type="text" class="chat-input" id="chatInput" placeholder="Ketik pesan..." autocomplete="off" />
          <button type="submit" class="btn" style="width:auto;" id="sendBtn">Kirim</button>
        </form>
      </div>
    </div>
  </div>

  <script>
    // --- KONFIGURASI SUPABASE ---
    // Gunakan 'var' agar tidak error jika script re-run
    var SUPABASE_URL = ${JSON.stringify(SUPABASE_URL)};
    var SUPABASE_ANON_KEY = ${JSON.stringify(SUPABASE_ANON_KEY)};
    
    // Inisialisasi Client (Singleton pattern sederhana)
    if (!window.supabaseClient) {
        if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
            alert("FATAL ERROR: Supabase URL/KEY belum diset di .env server!");
        } else {
            window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        }
    }
    var supabase = window.supabaseClient;

    // --- LOGIKA APLIKASI ---
    let user = null;
    let chats = [];
    let currentChatId = null;

    // 1. Cek Login & Set User
    async function init() {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error || !session) {
        window.location.href = "/login";
        return;
      }
      
      user = session.user;
      const emailEl = document.getElementById("userEmail");
      if(emailEl) emailEl.textContent = user.email;
      
      await fetchChats();
      
      if (chats.length > 0) {
        loadChat(chats[0].id);
      } else {
        document.getElementById("chatMessages").innerHTML = '<div style="text-align:center;color:#666;margin-top:20px;">Belum ada chat. Klik "+ Chat Baru"</div>';
      }
    }

    // 2. Ambil Daftar Chat
    async function fetchChats() {
      if (!user) return;
      const { data, error } = await supabase
        .from("chats")
        .select("*")
        .eq("user_id", user.id) // Filter sesuai User ID
        .order("created_at", { ascending: false });

      if (error) console.error("Error fetch chats:", error);
      chats = data || [];
      renderHistory();
    }

    // 3. Buat Chat Baru
    async function startNewChat() {
      if (!user) return;
      const { data, error } = await supabase
        .from("chats")
        .insert({ title: "Chat Baru", user_id: user.id }) // Insert User ID
        .select()
        .single();

      if (error) {
        alert("Gagal buat chat: " + error.message);
        return;
      }
      
      chats.unshift(data);
      renderHistory();
      loadChat(data.id);
    }

    // 4. Load Isi Chat
    async function loadChat(id) {
      currentChatId = id;
      const chat = chats.find(c => c.id === id);
      document.getElementById("chatTitle").textContent = chat ? chat.title : "Chat";
      
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("chat_id", id)
        .order("created_at", { ascending: true });

      if (error) console.error(error);
      renderMessages(data || []);
    }

    // 5. Kirim Pesan
    async function sendMessage(e) {
      e.preventDefault();
      const input = document.getElementById("chatInput");
      const text = input.value.trim();
      if (!text || !currentChatId) return;

      input.value = "";
      
      // Tampil di layar (Optimistic UI)
      renderOneMessage({ role: 'user', content: text });

      // Simpan User Msg ke DB
      await supabase.from("messages").insert({ 
        chat_id: currentChatId, 
        role: 'user', 
        content: text, 
        user_id: user.id 
      });

      // Loading state
      const btn = document.getElementById("sendBtn");
      const oldText = btn.textContent;
      btn.textContent = "...";
      btn.disabled = true;

      try {
        // Panggil Endpoint AI
        const res = await fetch("/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: text })
        });
        const data = await res.json();
        const reply = data.answer || data.output || JSON.stringify(data);

        // Simpan AI Msg ke DB
        await supabase.from("messages").insert({ 
            chat_id: currentChatId, 
            role: 'assistant', 
            content: reply, 
            user_id: user.id 
        });

        // Refresh UI
        loadChat(currentChatId);

      } catch (err) {
        alert("Error: " + err.message);
        renderOneMessage({ role: 'assistant', content: "Error: " + err.message });
      } finally {
        btn.textContent = oldText;
        btn.disabled = false;
      }
    }

    // -- RENDER UTILS --
    function renderHistory() {
      const el = document.getElementById("chatHistory");
      el.innerHTML = "";
      chats.forEach(c => {
        const div = document.createElement("div");
        div.className = "chat-history-item" + (c.id === currentChatId ? " active" : "");
        div.textContent = c.title;
        div.onclick = () => loadChat(c.id);
        el.appendChild(div);
      });
    }

    function renderMessages(msgs) {
      const el = document.getElementById("chatMessages");
      el.innerHTML = "";
      msgs.forEach(renderOneMessage);
      scrollToBottom();
    }

    function renderOneMessage(msg) {
      const el = document.getElementById("chatMessages");
      const div = document.createElement("div");
      div.className = "message " + msg.role;
      div.innerHTML = \`<div class="message-content">\${msg.content}</div>\`;
      el.appendChild(div);
      scrollToBottom();
    }
    
    function scrollToBottom() {
        const el = document.getElementById("chatMessages");
        el.scrollTop = el.scrollHeight;
    }

    async function logout() {
      await supabase.auth.signOut();
      window.location.href = "/login";
    }

    // START
    init();
  </script>
</body>
</html>`);
});

/** BACKEND API */
app.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;
    // Kirim ke n8n
    const response = await axios.post(N8N_WEBHOOK_URL, { question });
    res.json(response.data);
  } catch (error) {
    console.error("Error di /ask:", error.message);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`WebApp running on http://localhost:${PORT}`);
});
