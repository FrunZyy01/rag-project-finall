# Dokumentasi Arsitektur Sistem (Cloudflare Integration)

## 1. Overview Perubahan Arsitektur

Pada progress ini, sistem telah bermigrasi dari penggunaan **Ngrok** menjadi **Cloudflare Tunnel**. Perubahan ini dilakukan untuk meningkatkan keamanan, stabilitas koneksi, dan manajemen akses yang lebih terpusat.

**Sebelumnya (Ngrok):**
`Internet` -> `Ngrok Public URL` -> `Localhost` -> `Docker`

**Sekarang (Cloudflare Zero Trust):**
`Internet` -> `Cloudflare Edge (WAF + DNS)` -> `Cloudflare Tunnel (cloudflared)` -> `Localhost` -> `Docker Containers`

---

## 2. Topologi Jaringan

Berikut adalah diagram alur data pada arsitektur baru:

```mermaid
graph LR
    User[User / Telegram Bot] -- HTTPS --> CF[Cloudflare Edge]
    subgraph "Cloudflare Security"
        CF --> WAF[WAF Firewall Rules]
        WAF --> DNS[DNS Management]
    end

    DNS -- Encrypted Tunnel --> Laptop[Laptop Server]

    subgraph "Local Environment (Docker)"
        Laptop -->|Port 5679| N8N[n8n Workflow Automation]
        Laptop -->|Port 3000| WebApp[SJK Web App]
    end
```
