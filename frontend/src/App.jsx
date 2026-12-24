import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const API = 'http://127.0.0.1:8000'
const initial = {
  temperature: 78,
  pressure: 8.5,
  vibration: 4.2,
  operating_hours: 4200,
  maintenance_days: 45
}

function App() {
  const [values, setValues] = useState(initial)
  const [result, setResult] = useState(null)
  const [metrics, setMetrics] = useState(null)
  const [features, setFeatures] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [apiOnline, setApiOnline] = useState(false)

  useEffect(() => {
    fetch(`${API}/health`)
      .then(r => r.json())
      .then(d => setApiOnline(d.status === 'ok' && d.model_ready))
      .catch(() => setApiOnline(false))
    fetch(`${API}/metrics`).then(r => r.ok ? r.json() : null).then(setMetrics).catch(() => {})
    fetch(`${API}/features`).then(r => r.ok ? r.json() : []).then(setFeatures).catch(() => {})
  }, [])

  const update = (key, value) => setValues(old => ({ ...old, [key]: Number(value) }))

  async function predict(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const response = await fetch(`${API}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Prediction failed')
      setResult(data)
    } catch (err) {
      setError(err.message || 'Could not connect to the API.')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    ['temperature', 'Temperature', '°C', 0, 150, 1],
    ['pressure', 'Pressure', 'bar', 0, 30, 0.1],
    ['vibration', 'Vibration', 'sensor units', 0, 20, 0.1],
    ['operating_hours', 'Operating hours', 'hours', 0, 200000, 10],
    ['maintenance_days', 'Days since maintenance', 'days', 0, 5000, 1]
  ]

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brandIcon">M</span><div><b>MaintainIQ</b><small>AI INDUSTRIAL INTELLIGENCE</small></div></div>
        <div className="nav active">◈ &nbsp; Overview</div>
        <div className="nav">▦ &nbsp; Machine health</div>
        <div className="nav">⌁ &nbsp; Predictions</div>
        <div className="nav">◷ &nbsp; Maintenance history</div>
        <div className="sideBottom"><span className={`dot ${apiOnline ? 'online' : ''}`}></span> API {apiOnline ? 'Connected' : 'Offline'}<small>Demonstration environment</small></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><span className="eyebrow">INDUSTRIAL AI / OVERVIEW</span><h1>Predictive Maintenance</h1><p>Monitor operating conditions and estimate machine failure risk.</p></div>
          <div className="avatar">AI</div>
        </header>

        <section className="stats">
          <div className="stat"><span>MODEL</span><b>Random Forest</b><small>Supervised classification</small></div>
          <div className="stat"><span>INPUT FEATURES</span><b>05</b><small>Machine operating parameters</small></div>
          <div className="stat"><span>TRAINING DATA</span><b>{metrics?.test_samples ? `${metrics.test_samples} test rows` : 'Demo dataset'}</b><small>Synthetic demonstration data</small></div>
          <div className="stat"><span>API STATUS</span><b className={apiOnline ? 'green' : 'muted'}>{apiOnline ? 'Online' : 'Offline'}</b><small>FastAPI service</small></div>
        </section>

        <section className="contentGrid">
          <div className="panel">
            <div className="panelHead"><div><span className="eyebrow">LIVE ANALYSIS</span><h2>Machine operating parameters</h2></div><span className="pill">MODEL INPUT</span></div>
            <form onSubmit={predict}>
              <div className="formGrid">
                {fields.map(([key, label, unit, min, max, step]) => (
                  <label className="field" key={key}>
                    <span>{label} <small>({unit})</small></span>
                    <input type="number" min={min} max={max} step={step} value={values[key]}
                      onChange={e => update(key, e.target.value)} required />
                  </label>
                ))}
              </div>
              <button disabled={loading || !apiOnline}>{loading ? 'Analysing...' : 'Run failure-risk analysis →'}</button>
              {error && <p className="error">{error}</p>}
            </form>
            {result && <div className={`result ${result.risk_probability >= 0.5 ? 'risk' : 'safe'}`}>
              <div><span className="eyebrow">MODEL OUTPUT</span><h3>{result.prediction}</h3>
                <p>Estimated probability: <b>{(result.risk_probability * 100).toFixed(1)}%</b></p>
                <small>{result.message}</small>
              </div>
              <div className="score">{(result.risk_probability * 100).toFixed(0)}<small>%</small></div>
            </div>}
          </div>

          <div className="panel">
            <div className="panelHead"><div><span className="eyebrow">MODEL INSIGHT</span><h2>Feature importance</h2></div></div>
            {features.length ? <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={features} layout="vertical" margin={{left: 12, right: 18}}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#253247"/>
                  <XAxis type="number" tick={{fill:'#91a0b7',fontSize:11}} />
                  <YAxis dataKey="feature" type="category" width={120} tick={{fill:'#cbd5e1',fontSize:11}} />
                  <Tooltip contentStyle={{background:'#101b2d',border:'1px solid #29384d',borderRadius:10}} />
                  <Bar dataKey="importance" fill="#56c7b5" radius={[0,5,5,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div> : <div className="empty">Train the model to view feature importance.</div>}
            <p className="note">Feature importance shows how the trained model uses inputs overall. It does not establish causation.</p>
          </div>
        </section>

        <section className="panel metricsPanel">
          <div className="panelHead"><div><span className="eyebrow">MODEL EVALUATION</span><h2>Demonstration model metrics</h2></div><span className="pill warning">SYNTHETIC DATA</span></div>
          {metrics ? <div className="metricGrid">
            {['accuracy','precision','recall','f1_score','roc_auc'].map(k => <div className="metric" key={k}><small>{k.replace('_',' ').toUpperCase()}</small><b>{(metrics[k] * 100).toFixed(1)}%</b></div>)}
          </div> : <p className="muted">Metrics appear after model training and API startup.</p>}
          <p className="note">{metrics?.warning || 'Train the model to load evaluation metrics.'}</p>
        </section>
        <footer>MaintainIQ AI · Research prototype · Not a certified safety or maintenance decision system</footer>
      </main>
    </div>
  )
}

export default App
