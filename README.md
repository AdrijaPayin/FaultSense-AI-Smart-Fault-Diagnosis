# 🔧 FaultSense AI — Smart Fault Diagnosis System

> **Project 3** from Prof. Satyajit Chakrabarti's Engineering AI Projects Series

An AI-powered industrial fault diagnosis chatbot that analyzes sensor data and error logs using Claude API to diagnose faults, suggest fixes, and predict failures.

---

## 🚀 Features

- **Error Log Analysis** — Paste PLC/machine logs and get instant AI diagnosis
- **Sensor Data Input** — Add custom sensor readings (temperature, vibration, pressure, etc.)
- **Real-time Chat** — Ask follow-up questions about faults and repairs
- **Severity Classification** — Automatic CRITICAL / WARNING / HEALTHY assessment
- **Predictive Insights** — AI predicts future failures before they happen
- **Export Reports** — Download diagnosis sessions as text reports
- **3 Example Logs** — Pre-loaded examples for testing (motor, compressor, pump faults)
- **Multiple Machine Types** — CNC, Motor, Pump, Boiler, Robot Arm, and more

---

## 🛠️ Tech Stack

- **React 18** + Vite
- **Claude claude-sonnet-4-20250514** via Anthropic API
- **Lucide React** for icons
- **CSS Modules** for styling

---

## ⚙️ Setup & Run

### Prerequisites
- Node.js 18+
- Claude API key from [console.anthropic.com](https://console.anthropic.com)

### Install & Run

```bash
git clone https://github.com/YOUR_USERNAME/faultsense-ai.git
cd faultsense-ai
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🌐 Deploy to Vercel (Free)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project**
3. Import your GitHub repo
4. Click **Deploy** — done!

No environment variables needed (API key entered in-app by user).

---

## 🌐 Deploy to Netlify (Free)

```bash
npm run build
# Drag & drop the /dist folder to netlify.com/drop
```

---

## 📖 How to Use

1. **Enter your Claude API key** in the top-right field (stored locally in browser)
2. **Select machine type** from the dropdown (Motor, Pump, CNC, etc.)
3. **Enter Machine ID** for the report
4. Choose input mode:
   - **Error Logs tab** — Paste system/PLC error logs
   - **Sensors tab** — Enter individual sensor readings with normal ranges
5. Click **Run Diagnosis** for a full AI analysis
6. Use the **chat box** to ask follow-up questions
7. **Export** the report as a text file

---

## 📁 Project Structure

```
faultsense-ai/
├── index.html
├── vite.config.js
├── package.json
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx          # Main application component
    ├── App.module.css   # Component styles
    └── index.css        # Global styles
```

---

## 🎓 Academic Context

This project is part of a series of 10 AI-powered engineering tools designed to demonstrate practical applications of generative AI in engineering education.

**Built with:** Claude API (Anthropic) | React | Vite

---

## 📄 License

MIT License — Free to use for educational purposes.
