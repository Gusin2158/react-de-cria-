import { useState, useEffect, useCallback } from "react";
import "./App.css";

const FRANKFURTER = "https://api.frankfurter.dev/v1";

const MOEDA_NOMES = {
  USD: "Dólar Americano", EUR: "Euro", BRL: "Real Brasileiro",
  GBP: "Libra Esterlina", JPY: "Iene Japonês", CAD: "Dólar Canadense",
  AUD: "Dólar Australiano", CHF: "Franco Suíço", CNY: "Yuan Chinês",
  MXN: "Peso Mexicano", ARS: "Peso Argentino", CLP: "Peso Chileno",
  COP: "Peso Colombiano", PEN: "Sol Peruano", UYU: "Peso Uruguaio",
};

const NOTICIAS_MOCK = {
  USD: [
    { title: "Federal Reserve mantém juros e observa inflação americana", source: "Reuters", url: "https://reuters.com", date: "2026-06-07" },
    { title: "Dólar recua frente a moedas emergentes com dados de emprego", source: "Bloomberg", url: "https://bloomberg.com", date: "2026-06-06" },
    { title: "Trump firma acordo comercial e dólar reage positivamente", source: "WSJ", url: "https://wsj.com", date: "2026-06-05" },
  ],
  EUR: [
    { title: "BCE sinaliza novos cortes de juros para segundo semestre", source: "Financial Times", url: "https://ft.com", date: "2026-06-07" },
    { title: "Euro se fortalece com dados de crescimento da zona do euro", source: "Reuters", url: "https://reuters.com", date: "2026-06-06" },
    { title: "Inflação europeia desacelera pelo terceiro mês seguido", source: "Eurostat", url: "https://eurostat.ec.europa.eu", date: "2026-06-05" },
  ],
  BRL: [
    { title: "Banco Central do Brasil mantém Selic em reunião do Copom", source: "Valor Econômico", url: "https://valor.com.br", date: "2026-06-07" },
    { title: "Real se aprecia com entrada de capital estrangeiro na Bovespa", source: "Folha de S.Paulo", url: "https://folha.uol.com.br", date: "2026-06-06" },
    { title: "Governo anuncia medidas fiscais e real reage positivamente", source: "O Globo", url: "https://oglobo.com.br", date: "2026-06-05" },
  ],
  GBP: [
    { title: "Banco da Inglaterra mantém taxa base em meio a incertezas", source: "The Guardian", url: "https://theguardian.com", date: "2026-06-07" },
    { title: "Libra cai com dados fracos do mercado imobiliário britânico", source: "BBC", url: "https://bbc.com", date: "2026-06-06" },
    { title: "Reino Unido assina novo acordo comercial pós-Brexit", source: "Reuters", url: "https://reuters.com", date: "2026-06-05" },
  ],
  JPY: [
    { title: "Banco do Japão mantém política ultrafrouxa sob pressão", source: "Nikkei", url: "https://nikkei.com", date: "2026-06-07" },
    { title: "Iene toca mínima histórica frente ao dólar americano", source: "Reuters", url: "https://reuters.com", date: "2026-06-06" },
    { title: "Japão intervém no câmbio para conter desvalorização do iene", source: "Bloomberg", url: "https://bloomberg.com", date: "2026-06-05" },
  ],
};

function getNoticias(moeda) {
  return NOTICIAS_MOCK[moeda] || [
    { title: `Mercado de câmbio monitora movimentos do ${moeda}`, source: "Reuters", url: "https://reuters.com", date: "2026-06-07" },
    { title: `Analistas avaliam perspectivas para o ${moeda} no segundo semestre`, source: "Bloomberg", url: "https://bloomberg.com", date: "2026-06-06" },
    { title: `${moeda} registra volatilidade em semana de dados econômicos`, source: "Financial Times", url: "https://ft.com", date: "2026-06-05" },
  ];
}

function LoadingSpinner({ size = 20 }) {
  return (
    <div className="spinner-container">
      <div className={`spinner ${size === 20 ? 'spinner-small' : size === 40 ? 'spinner-large' : ''}`} style={{ width: size, height: size }} />
      <p className="spinner-text">Carregando...</p>
    </div>
  );
}

function ErrorMsg({ msg }) {
  return (
    <div className="error-message">
      <span className="error-icon">⚠</span>
      <span className="error-text">{msg}</span>
    </div>
  );
}

function SeletorMoeda({ valor, onChange, moedas, label }) {
  return (
    <div className="selector-wrapper">
      <label className="selector-label">{label}</label>
      <select className="selector-select" value={valor} onChange={e => onChange(e.target.value)}>
        {moedas.map(c => (
          <option key={c} value={c}>{c} — {MOEDA_NOMES[c] || c}</option>
        ))}
      </select>
    </div>
  );
}

// Componente de gráfico SVG puro
function SimpleLineChart({ data, width = 600, height = 280 }) {
  const [tooltip, setTooltip] = useState(null);
  const svgRef = useState(null)[0];

  if (!data || data.length === 0) {
    return <div className="chart-empty">Sem dados históricos disponíveis.</div>;
  }

  const valores = data.map(d => d.taxa);
  const minValor = Math.min(...valores);
  const maxValor = Math.max(...valores);
  const padding = (maxValor - minValor) * 0.1;
  const yMin = minValor - padding;
  const yMax = maxValor + padding;
  
  const xStep = width / (data.length - 1);
  
  const getY = (value) => {
    return height - ((value - yMin) / (yMax - yMin)) * height;
  };
  
  const points = data.map((d, i) => ({
    x: i * xStep,
    y: getY(d.taxa),
    originalValue: d.taxa,
    date: d.data
  }));
  
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const closest = points.reduce((prev, curr) => {
      return Math.abs(curr.x - mouseX) < Math.abs(prev.x - mouseX) ? curr : prev;
    });
    setTooltip(closest);
  };
  
  const handleMouseLeave = () => {
    setTooltip(null);
  };
  
  return (
    <div className="chart-wrapper">
      <div className="chart-container-svg" style={{ position: 'relative' }}>
        <svg
          ref={svgRef}
          width="100%"
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ cursor: 'crosshair' }}
        >
          {/* Grid lines */}
          {Array.from({ length: 5 }).map((_, i) => {
            const y = (height / 4) * i;
            const value = yMax - (yMax - yMin) * (i / 4);
            return (
              <g key={`grid-${i}`}>
                <line
                  x1={0}
                  y1={y}
                  x2={width}
                  y2={y}
                  stroke="var(--color-border-tertiary)"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={-5}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fontSize="10"
                  fill="var(--color-text-tertiary)"
                >
                  {value.toFixed(4)}
                </text>
              </g>
            );
          })}
          
          {/* Area under the line */}
          <polygon
            points={`${points[0].x},${height} ${points.map(p => `${p.x},${p.y}`).join(' ')} ${points[points.length - 1].x},${height}`}
            fill="rgba(59, 109, 17, 0.1)"
          />
          
          {/* Line */}
          <polyline
            points={points.map(p => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="#3B6D11"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* Data points */}
          {points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="3"
              fill="#3B6D11"
              stroke="white"
              strokeWidth="2"
              style={{ cursor: 'pointer' }}
            />
          ))}
          
          {/* X-axis labels */}
          {points.map((p, i) => {
            if (i % Math.ceil(data.length / 6) === 0 || i === data.length - 1) {
              return (
                <text
                  key={`label-${i}`}
                  x={p.x}
                  y={height + 15}
                  textAnchor="middle"
                  fontSize="9"
                  fill="var(--color-text-tertiary)"
                >
                  {p.date}
                </text>
              );
            }
            return null;
          })}
        </svg>
        
        {/* Tooltip */}
        {tooltip && (
          <div
            className="chart-tooltip-svg"
            style={{
              position: 'absolute',
              left: tooltip.x,
              top: tooltip.y - 40,
              transform: 'translateX(-50%)',
              pointerEvents: 'none',
            }}
          >
            <div className="tooltip-date-svg">{tooltip.date}</div>
            <div className="tooltip-value-svg">{tooltip.originalValue.toFixed(4)}</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [moedas, setMoedas] = useState([]);
  const [origem, setOrigem] = useState("USD");
  const [destino, setDestino] = useState("BRL");
  const [valor, setValor] = useState("1");
  const [convertido, setConvertido] = useState(null);
  const [taxa, setTaxa] = useState(null);
  const [grafico, setGrafico] = useState([]);
  const [noticias, setNoticias] = useState([]);

  const [loadingMoedas, setLoadingMoedas] = useState(true);
  const [loadingConversao, setLoadingConversao] = useState(false);
  const [loadingGrafico, setLoadingGrafico] = useState(false);

  const [erroConversao, setErroConversao] = useState("");
  const [erroGrafico, setErroGrafico] = useState("");

  useEffect(() => {
    fetch(`${FRANKFURTER}/currencies`)
      .then(r => r.json())
      .then(data => {
        setMoedas(Object.keys(data).sort());
        setLoadingMoedas(false);
      })
      .catch(() => {
        setMoedas(Object.keys(MOEDA_NOMES));
        setLoadingMoedas(false);
      });
  }, []);

  const buscarConversao = useCallback(() => {
    if (!origem || !destino || origem === destino) return;
    setLoadingConversao(true);
    setErroConversao("");
    fetch(`${FRANKFURTER}/latest?base=${origem}&symbols=${destino}`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => {
        const t = data.rates[destino];
        setTaxa(t);
        setConvertido((parseFloat(valor) || 0) * t);
        setLoadingConversao(false);
      })
      .catch(() => {
        setErroConversao("Falha ao buscar cotação. Verifique sua conexão.");
        setLoadingConversao(false);
      });
  }, [origem, destino, valor]);

  const buscarGrafico = useCallback(() => {
    if (!origem || !destino || origem === destino) return;
    setLoadingGrafico(true);
    setErroGrafico("");
    const fim = new Date();
    const inicio = new Date();
    inicio.setDate(fim.getDate() - 29);
    const fmt = d => d.toISOString().split("T")[0];
    fetch(`${FRANKFURTER}/${fmt(inicio)}..${fmt(fim)}?base=${origem}&symbols=${destino}`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => {
        const pts = Object.entries(data.rates).map(([date, rates]) => ({
          data: date.slice(5),
          taxa: rates[destino],
        }));
        setGrafico(pts);
        setLoadingGrafico(false);
      })
      .catch(() => {
        setErroGrafico("Não foi possível carregar o histórico de cotações.");
        setLoadingGrafico(false);
      });
  }, [origem, destino]);

  useEffect(() => { buscarConversao(); }, [buscarConversao]);
  useEffect(() => { buscarGrafico(); }, [buscarGrafico]);
  useEffect(() => { setNoticias(getNoticias(destino)); }, [destino]);

  useEffect(() => {
    if (taxa !== null) setConvertido((parseFloat(valor) || 0) * taxa);
  }, [valor, taxa]);

  const inverter = () => {
    setOrigem(destino);
    setDestino(origem);
  };

  const getChartStats = () => {
    if (grafico.length === 0) return null;
    const valores = grafico.map(d => d.taxa);
    const min = Math.min(...valores);
    const max = Math.max(...valores);
    const primeiro = valores[0];
    const ultimo = valores[valores.length - 1];
    const variacao = ((ultimo - primeiro) / primeiro) * 100;
    return { min, max, variacao };
  };

  const stats = getChartStats();

  return (
    <div className="app-container">
      <h2 className="sr-only">Conversor de moedas com histórico e notícias</h2>

      <div className="app-header">
        <p className="section-title">Conversor de moedas</p>
        <h1>Câmbio em tempo real</h1>
        <p className="app-subtitle">Converta moedas com taxas atualizadas</p>
      </div>

      {/* Card principal - Conversor */}
      <div className="card">
        {loadingMoedas ? <LoadingSpinner /> : (
          <>
            <div className="selector-group">
              <SeletorMoeda valor={origem} onChange={setOrigem} moedas={moedas} label="De" />
              <button className="swap-button" onClick={inverter} title="Inverter moedas" aria-label="Inverter moedas">
                ⇄
              </button>
              <SeletorMoeda valor={destino} onChange={setDestino} moedas={moedas} label="Para" />
            </div>

            <div className="amount-wrapper">
              <label className="amount-label">Valor</label>
              <input
                type="number"
                value={valor}
                min="0"
                step="any"
                onChange={e => setValor(e.target.value)}
                className="amount-input"
                aria-label="Valor a converter"
              />
            </div>

            {erroConversao && <ErrorMsg msg={erroConversao} />}

            {loadingConversao ? (
              <LoadingSpinner size={28} />
            ) : convertido !== null && !erroConversao && (
              <div className="result-card">
                <div className="result-value">
                  <p className="result-label">Resultado</p>
                  <p className="result-amount">
                    {convertido.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                    <span className="result-currency">{destino}</span>
                  </p>
                </div>
                {taxa && (
                  <div className="result-rate">
                    <p className="rate-label">Taxa</p>
                    <p className="rate-value">1 {origem} = {taxa.toFixed(4)} {destino}</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Card - Gráfico */}
      <div className="card">
        <div className="chart-header">
          <p className="section-title">Histórico — últimos 30 dias</p>
          <p className="chart-subtitle">{origem} / {destino}</p>
        </div>

        {erroGrafico && <ErrorMsg msg={erroGrafico} />}
        {loadingGrafico && <LoadingSpinner size={28} />}
        {!loadingGrafico && !erroGrafico && grafico.length > 0 && (
          <>
            <SimpleLineChart data={grafico} width={600} height={280} />
            
            {stats && (
              <div className="chart-stats">
                <div className="stat-item">
                  <p className="stat-label">Mínimo (30d)</p>
                  <p className="stat-value text-mono">{stats.min.toFixed(4)}</p>
                </div>
                <div className="stat-item">
                  <p className="stat-label">Máximo (30d)</p>
                  <p className="stat-value text-mono">{stats.max.toFixed(4)}</p>
                </div>
                <div className="stat-item">
                  <p className="stat-label">Variação (30d)</p>
                  <p className={`stat-value text-mono ${stats.variacao >= 0 ? 'stat-positive' : 'stat-negative'}`}>
                    {stats.variacao >= 0 ? '▲' : '▼'} {Math.abs(stats.variacao).toFixed(2)}%
                  </p>
                </div>
              </div>
            )}
          </>
        )}
        {!loadingGrafico && !erroGrafico && grafico.length === 0 && (
          <p className="chart-empty">Sem dados históricos disponíveis.</p>
        )}
      </div>

      {/* Card - Notícias */}
      <div className="card">
        <div className="chart-header">
          <p className="section-title">Notícias relacionadas</p>
          <p className="chart-subtitle">{MOEDA_NOMES[destino] || destino}</p>
        </div>

        <div className="news-list">
          {noticias.map((n, i) => (
            <a
              key={i}
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className="news-item"
            >
              <p className="news-title">{n.title}</p>
              <div className="news-meta">
                <span className="news-source">{n.source}</span>
                <span className="news-date">{n.date}</span>
              </div>
            </a>
          ))}
        </div>
        <p className="news-footer-note">
          📰 Notícias ilustrativas. Integre sua chave GNews ou NewsAPI para notícias em tempo real.
        </p>
      </div>
    </div>
  );
}