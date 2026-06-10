import { useState, useRef, useEffect } from 'react'
import {
  AlertTriangle, Activity, Terminal, Send, Plus, Trash2,
  ChevronDown, Cpu, Zap, Thermometer, Gauge, RotateCcw,
  Bot, User, Loader, Info, Download, Upload, Clock
} from 'lucide-react'
import styles from './App.module.css'

const MACHINE_TYPES = [
  'CNC Machine', 'Industrial Pump', 'Electric Motor', 'Conveyor Belt',
  'Hydraulic Press', 'Air Compressor', 'Steam Boiler', 'Robot Arm',
  'Generator', 'Heat Exchanger', 'Custom Machine'
]

const EXAMPLE_LOGS = [
  `[2024-01-15 08:23:11] WARN: Vibration sensor V3 reading 8.4mm/s (threshold: 7.0mm/s)
[2024-01-15 08:23:45] ERROR: Temperature spike T2 = 94°C (normal: 60-75°C)
[2024-01-15 08:24:02] WARN: Oil pressure P1 dropping: 42 PSI (min: 45 PSI)
[2024-01-15 08:25:17] ERROR: Bearing temperature BRG-02 = 110°C — CRITICAL
[2024-01-15 08:25:20] SYSTEM: Auto-shutdown triggered for safety`,

  `[2024-01-16 14:10:05] INFO: Motor started successfully — current draw 18A
[2024-01-16 14:12:33] WARN: Phase imbalance detected — Phase C: 208V (expected: 220V)
[2024-01-16 14:15:00] ERROR: Overcurrent on Phase A: 28A (rated: 22A)
[2024-01-16 14:15:03] FAULT: Thermal overload relay tripped
[2024-01-16 14:15:03] SYSTEM: Motor halted. Restart locked for 15 min`,

  `[2024-01-17 09:00:00] INFO: Compressor cycle started — inlet pressure 0.8 bar
[2024-01-17 09:04:22] WARN: Inter-cooler outlet temp high: 52°C (limit: 45°C)
[2024-01-17 09:08:45] WARN: Discharge pressure fluctuating ±0.3 bar
[2024-01-17 09:11:10] ERROR: Unloader valve stuck — pressure relief at 12.2 bar
[2024-01-17 09:11:12] ALERT: Emergency vent activated`
]

const EXAMPLE_SENSORS = [
  { label: 'Vibration (mm/s)', value: '8.4', normal: '0–7.0', status: 'warn' },
  { label: 'Temperature °C', value: '94', normal: '60–75', status: 'danger' },
  { label: 'Oil Pressure PSI', value: '42', normal: '45–65', status: 'warn' },
  { label: 'RPM', value: '1450', normal: '1480–1500', status: 'warn' },
  { label: 'Current (A)', value: '28', normal: '18–22', status: 'danger' },
]

function SensorRow({ sensor, onChange, onRemove }) {
  return (
    <div className={styles.sensorRow}>
      <input
        className={styles.sensorInput}
        placeholder="Parameter name"
        value={sensor.name}
        onChange={e => onChange({ ...sensor, name: e.target.value })}
      />
      <input
        className={styles.sensorInput}
        placeholder="Value"
        value={sensor.value}
        onChange={e => onChange({ ...sensor, value: e.target.value })}
      />
      <input
        className={styles.sensorInput}
        placeholder="Unit (e.g. °C)"
        value={sensor.unit}
        onChange={e => onChange({ ...sensor, unit: e.target.value })}
      />
      <input
        className={styles.sensorInput}
        placeholder="Normal range"
        value={sensor.normal}
        onChange={e => onChange({ ...sensor, normal: e.target.value })}
      />
      <button className={styles.removeBtn} onClick={onRemove}><Trash2 size={14} /></button>
    </div>
  )
}

function StatusBadge({ level }) {
  const map = {
    critical: { color: '#ef4444', label: 'CRITICAL', icon: '🔴' },
    warning: { color: '#eab308', label: 'WARNING', icon: '🟡' },
    healthy: { color: '#22c55e', label: 'HEALTHY', icon: '🟢' },
    unknown: { color: '#6b7280', label: 'UNKNOWN', icon: '⚪' },
  }
  const s = map[level] || map.unknown
  return (
    <span style={{ color: s.color, fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 700 }}>
      {s.icon} {s.label}
    </span>
  )
}

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`${styles.msg} ${isUser ? styles.msgUser : styles.msgBot}`}>
      <div className={styles.msgIcon}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>
      <div className={styles.msgBubble}>
        {msg.role === 'assistant' && msg.status && (
          <div className={styles.msgStatus}>
            <StatusBadge level={msg.status} />
            {msg.timestamp && (
              <span className={styles.timestamp}><Clock size={11} /> {msg.timestamp}</span>
            )}
          </div>
        )}
        <div className={styles.msgText} dangerouslySetInnerHTML={{ __html: formatResponse(msg.content) }} />
      </div>
    </div>
  )
}

function formatResponse(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^### (.*$)/gm, '<h4 style="color:var(--accent);margin:12px 0 6px;font-size:0.9rem">$1</h4>')
    .replace(/^## (.*$)/gm, '<h3 style="color:var(--accent2);margin:14px 0 6px;font-size:1rem">$1</h3>')
    .replace(/^- (.*$)/gm, '<div style="padding-left:12px;margin:3px 0">• $1</div>')
    .replace(/\n/g, '<br/>')
}

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('fd_api_key') || '')
  const [showKey, setShowKey] = useState(false)
  const [machineType, setMachineType] = useState('Electric Motor')
  const [machineId, setMachineId] = useState('UNIT-001')
  const [logText, setLogText] = useState('')
  const [sensors, setSensors] = useState([
    { id: 1, name: '', value: '', unit: '', normal: '' }
  ])
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `👋 Welcome to **FaultSense AI** — your industrial fault diagnosis assistant.\n\nI can analyze:\n- **Error logs** from machines and PLCs\n- **Sensor readings** (temperature, vibration, pressure, current, etc.)\n- **Fault codes** and system alerts\n\nTo get started:\n1. Enter your **Claude API key** above\n2. Select your **machine type**\n3. Paste **error logs** or fill in **sensor data**\n4. Hit **Diagnose** or ask me anything below!`,
    timestamp: new Date().toLocaleTimeString()
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('logs')
  const [history, setHistory] = useState([])
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const saveKey = (k) => {
    setApiKey(k)
    localStorage.setItem('fd_api_key', k)
  }

  const addSensor = () => setSensors(s => [...s, { id: Date.now(), name: '', value: '', unit: '', normal: '' }])
  const updateSensor = (id, data) => setSensors(s => s.map(r => r.id === id ? data : r))
  const removeSensor = (id) => setSensors(s => s.filter(r => r.id !== id))

  const loadExample = (idx) => {
    setLogText(EXAMPLE_LOGS[idx])
    setActiveTab('logs')
  }

  const loadExampleSensors = () => {
    setSensors(EXAMPLE_SENSORS.map((s, i) => ({
      id: i + 1, name: s.label, value: s.value, unit: '', normal: s.normal
    })))
    setActiveTab('sensors')
  }

  const buildContext = () => {
    let ctx = `Machine: ${machineType} (ID: ${machineId})\n`
    if (logText.trim()) ctx += `\n=== ERROR LOGS ===\n${logText.trim()}\n`
    const validSensors = sensors.filter(s => s.name && s.value)
    if (validSensors.length > 0) {
      ctx += `\n=== SENSOR READINGS ===\n`
      validSensors.forEach(s => {
        ctx += `${s.name}: ${s.value}${s.unit}${s.normal ? ` (normal: ${s.normal})` : ''}\n`
      })
    }
    return ctx
  }

  const extractStatus = (text) => {
    const lower = text.toLowerCase()
    if (lower.includes('critical') || lower.includes('immediate') || lower.includes('failure')) return 'critical'
    if (lower.includes('warning') || lower.includes('caution') || lower.includes('elevated')) return 'warning'
    if (lower.includes('normal') || lower.includes('no fault') || lower.includes('healthy')) return 'healthy'
    return 'unknown'
  }

  const callClaude = async (userMsg) => {
    if (!apiKey) {
      setMessages(m => [...m, {
        role: 'assistant',
        content: '⚠️ Please enter your **Claude API key** in the field above to use this system.',
        timestamp: new Date().toLocaleTimeString()
      }])
      return
    }

    const context = buildContext()
    const systemPrompt = `You are FaultSense AI, an expert industrial fault diagnosis system for ${machineType}. 
You analyze sensor data, error logs, and fault codes to:
1. Identify the root cause of faults
2. Assess severity (CRITICAL / WARNING / HEALTHY)
3. Suggest immediate corrective actions
4. Recommend preventive maintenance
5. Predict potential future failures

Format your response with clear sections using ## headers:
## Fault Assessment
## Root Cause Analysis  
## Immediate Actions
## Preventive Maintenance
## Risk Prediction

Always start with a severity level: **CRITICAL**, **WARNING**, or **HEALTHY**.
Be concise, technical, and actionable. Use industry terminology.
${context ? `\n\nCurrent machine context:\n${context}` : ''}`

    const newHistory = [...history, { role: 'user', content: userMsg }]

    setLoading(true)
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          system: systemPrompt,
          messages: newHistory
        })
      })

      const data = await res.json()
      if (data.error) throw new Error(data.error.message)

      const reply = data.content[0].text
      setHistory([...newHistory, { role: 'assistant', content: reply }])
      setMessages(m => [...m, {
        role: 'assistant',
        content: reply,
        status: extractStatus(reply),
        timestamp: new Date().toLocaleTimeString()
      }])
    } catch (err) {
      setMessages(m => [...m, {
        role: 'assistant',
        content: `❌ **Error:** ${err.message}\n\nPlease check your API key and try again.`,
        timestamp: new Date().toLocaleTimeString()
      }])
    }
    setLoading(false)
  }

  const handleDiagnose = () => {
    const ctx = buildContext()
    if (!ctx.trim() || (!logText.trim() && sensors.every(s => !s.name))) {
      setMessages(m => [...m, {
        role: 'user',
        content: 'Please diagnose the machine status.'
      }, {
        role: 'assistant',
        content: '⚠️ Please add some **error logs** or **sensor readings** before running a diagnosis.',
        timestamp: new Date().toLocaleTimeString()
      }])
      return
    }
    const msg = `Please analyze the following machine data and provide a complete fault diagnosis:\n\n${ctx}`
    setMessages(m => [...m, { role: 'user', content: `🔍 Running full diagnosis for ${machineType} (${machineId})...` }])
    callClaude(msg)
  }

  const handleSend = () => {
    if (!input.trim()) return
    const msg = input.trim()
    setInput('')
    setMessages(m => [...m, { role: 'user', content: msg }])
    callClaude(msg)
  }

  const exportChat = () => {
    const content = messages.map(m =>
      `[${m.role.toUpperCase()}] ${m.timestamp || ''}\n${m.content}\n`
    ).join('\n---\n\n')
    const blob = new Blob([`FaultSense AI — Diagnosis Report\nMachine: ${machineType} (${machineId})\nExported: ${new Date().toLocaleString()}\n\n` + content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `fault-report-${machineId}-${Date.now()}.txt`; a.click()
  }

  const clearAll = () => {
    setMessages([{
      role: 'assistant',
      content: 'Session cleared. Ready for new diagnosis.',
      timestamp: new Date().toLocaleTimeString()
    }])
    setHistory([])
    setLogText('')
    setSensors([{ id: 1, name: '', value: '', unit: '', normal: '' }])
  }

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.logo}>
            <Activity size={22} color="var(--accent)" />
            <span>FaultSense<strong>AI</strong></span>
          </div>
          <div className={styles.badge}>Smart Industrial Fault Diagnosis</div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.apiKeyWrap}>
            <span className={styles.keyLabel}><Zap size={12}/> API Key</span>
            <input
              type={showKey ? 'text' : 'password'}
              className={styles.apiKeyInput}
              placeholder="sk-ant-..."
              value={apiKey}
              onChange={e => saveKey(e.target.value)}
            />
            <button className={styles.toggleBtn} onClick={() => setShowKey(v => !v)}>
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
      </header>

      <div className={styles.layout}>
        {/* Left Panel */}
        <aside className={styles.sidebar}>
          <div className={styles.sideSection}>
            <label className={styles.label}><Cpu size={13}/> Machine Type</label>
            <select className={styles.select} value={machineType} onChange={e => setMachineType(e.target.value)}>
              {MACHINE_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div className={styles.sideSection}>
            <label className={styles.label}><Info size={13}/> Machine ID</label>
            <input
              className={styles.textInput}
              value={machineId}
              onChange={e => setMachineId(e.target.value)}
              placeholder="e.g. MOTOR-001"
            />
          </div>

          {/* Tabs */}
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${activeTab === 'logs' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('logs')}>
              <Terminal size={13}/> Error Logs
            </button>
            <button className={`${styles.tab} ${activeTab === 'sensors' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('sensors')}>
              <Gauge size={13}/> Sensors
            </button>
          </div>

          {activeTab === 'logs' && (
            <div className={styles.sideSection}>
              <div className={styles.labelRow}>
                <label className={styles.label}>Paste Error / System Logs</label>
                <div className={styles.exampleBtns}>
                  {[1, 2, 3].map(i => (
                    <button key={i} className={styles.exBtn} onClick={() => loadExample(i - 1)}>
                      Ex {i}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                className={styles.logArea}
                rows={12}
                placeholder={`[2024-01-15 08:23:11] WARN: Vibration sensor V3 reading 8.4mm/s\n[2024-01-15 08:23:45] ERROR: Temperature spike T2 = 94°C\n...`}
                value={logText}
                onChange={e => setLogText(e.target.value)}
              />
            </div>
          )}

          {activeTab === 'sensors' && (
            <div className={styles.sideSection}>
              <div className={styles.labelRow}>
                <label className={styles.label}>Sensor Readings</label>
                <button className={styles.exBtn} onClick={loadExampleSensors}>Load Example</button>
              </div>
              <div className={styles.sensorHeader}>
                <span>Parameter</span><span>Value</span><span>Unit</span><span>Normal Range</span><span></span>
              </div>
              {sensors.map(s => (
                <SensorRow key={s.id} sensor={s}
                  onChange={data => updateSensor(s.id, data)}
                  onRemove={() => removeSensor(s.id)} />
              ))}
              <button className={styles.addBtn} onClick={addSensor}>
                <Plus size={13}/> Add Parameter
              </button>
            </div>
          )}

          <div className={styles.actionRow}>
            <button className={styles.diagnoseBtn} onClick={handleDiagnose} disabled={loading}>
              {loading ? <Loader size={16} className={styles.spin}/> : <AlertTriangle size={16}/>}
              Run Diagnosis
            </button>
            <button className={styles.iconBtn} onClick={clearAll} title="Clear all"><RotateCcw size={16}/></button>
            <button className={styles.iconBtn} onClick={exportChat} title="Export report"><Download size={16}/></button>
          </div>
        </aside>

        {/* Chat Panel */}
        <main className={styles.chat}>
          <div className={styles.chatScroll}>
            {messages.map((msg, i) => <ChatMessage key={i} msg={msg} />)}
            {loading && (
              <div className={`${styles.msg} ${styles.msgBot}`}>
                <div className={styles.msgIcon}><Bot size={16}/></div>
                <div className={styles.msgBubble}>
                  <div className={styles.typing}>
                    <span/><span/><span/>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef}/>
          </div>

          <div className={styles.inputRow}>
            <input
              className={styles.chatInput}
              placeholder="Ask anything: 'What causes high vibration?', 'Predict next failure...'"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              disabled={loading}
            />
            <button className={styles.sendBtn} onClick={handleSend} disabled={loading || !input.trim()}>
              <Send size={16}/>
            </button>
          </div>
        </main>
      </div>
    </div>
  )
}
