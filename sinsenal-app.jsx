import { useState, useEffect, useRef } from "react";

const INITIAL_EVENTS = [
  {
    id: 1,
    title: "Noche de Jazz Underground",
    date: "2026-05-10",
    time: "21:00",
    venue: "El Foro Secreto, CDMX",
    category: "Música",
    description: "Una noche íntima con los mejores músicos de jazz local. Ambiente exclusivo, aforo limitado.",
    price: 350,
    totalTickets: 80,
    soldTickets: 52,
    isOpen: true,
    image: "🎷",
    color: "#1a1a2e",
    accent: "#e94560",
  },
  {
    id: 2,
    title: "Feria de Arte Emergente",
    date: "2026-05-17",
    time: "12:00",
    venue: "Parque Lincoln, CDMX",
    category: "Arte",
    description: "Colectivo de 40 artistas emergentes. Instalaciones, pintura, escultura y arte digital.",
    price: 120,
    totalTickets: 200,
    soldTickets: 200,
    isOpen: false,
    image: "🎨",
    color: "#0f3460",
    accent: "#533483",
  },
  {
    id: 3,
    title: "Micro Teatro: Tres Historias",
    date: "2026-06-01",
    time: "20:00",
    venue: "Casa Azul Cultural, Coyoacán",
    category: "Teatro",
    description: "Tres obras de 20 minutos cada una. Experiencias íntimas en espacios pequeños.",
    price: 200,
    totalTickets: 45,
    soldTickets: 18,
    isOpen: true,
    image: "🎭",
    color: "#16213e",
    accent: "#0f3460",
  },
];

const CATEGORIES = ["Todos", "Música", "Arte", "Teatro", "Cine", "Gastronomía", "Deportes", "Tech"];

function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(val));
  }, [key, val]);
  return [val, setVal];
}

function formatDate(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function ProgressBar({ sold, total, accent }) {
  const pct = total === 0 ? 0 : Math.round((sold / total) * 100);
  const color = pct === 100 ? "#e94560" : pct > 70 ? "#f39c12" : "#2ecc71";
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4, color: "#aaa" }}>
        <span>{sold} vendidos</span>
        <span>{total - sold} disponibles</span>
      </div>
      <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 99, height: 6, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, background: color, height: "100%", borderRadius: 99, transition: "width 0.5s ease" }} />
      </div>
      <div style={{ textAlign: "right", fontSize: 11, marginTop: 3, color }}>
        {pct}% vendido
      </div>
    </div>
  );
}

function Badge({ children, color = "#e94560", bg = "rgba(233,69,96,0.15)" }) {
  return (
    <span style={{ background: bg, color, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 99, letterSpacing: "0.05em", textTransform: "uppercase" }}>
      {children}
    </span>
  );
}

function Modal({ isOpen, onClose, children }) {
  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);
  if (!isOpen) return null;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(4px)" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#1a1a2e", border: "1px solid rgba(233,69,96,0.3)", borderRadius: 20, padding: 32, maxWidth: 560, width: "100%", maxHeight: "90vh", overflowY: "auto", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#aaa", borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        {children}
      </div>
    </div>
  );
}

function EventCard({ event, onView, onToggle, onEdit, isAdmin }) {
  const pct = event.totalTickets === 0 ? 0 : Math.round((event.soldTickets / event.totalTickets) * 100);
  const isSoldOut = pct === 100;
  return (
    <div style={{ background: "linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)", border: `1px solid ${event.isOpen && !isSoldOut ? "rgba(233,69,96,0.3)" : "rgba(255,255,255,0.08)"}`, borderRadius: 20, overflow: "hidden", display: "flex", flexDirection: "column", transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.5)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
    >
      <div style={{ background: `linear-gradient(135deg, ${event.color}, ${event.accent})`, padding: "28px 24px 20px", position: "relative" }}>
        <div style={{ fontSize: 42, marginBottom: 8 }}>{event.image}</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Badge color="#fff" bg="rgba(255,255,255,0.15)">{event.category}</Badge>
          {isSoldOut ? <Badge color="#e94560" bg="rgba(233,69,96,0.2)">Agotado</Badge>
            : event.isOpen ? <Badge color="#2ecc71" bg="rgba(46,204,113,0.15)">Abierto</Badge>
            : <Badge color="#f39c12" bg="rgba(243,156,18,0.15)">Cerrado</Badge>}
        </div>
      </div>
      <div style={{ padding: "20px 24px", flex: 1, display: "flex", flexDirection: "column" }}>
        <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 700, margin: "0 0 8px", fontFamily: "'Playfair Display', Georgia, serif", lineHeight: 1.3 }}>{event.title}</h3>
        <div style={{ color: "#888", fontSize: 13, marginBottom: 4 }}>📅 {formatDate(event.date)} · {event.time}</div>
        <div style={{ color: "#888", fontSize: 13, marginBottom: 12 }}>📍 {event.venue}</div>
        <p style={{ color: "#aaa", fontSize: 13, lineHeight: 1.6, margin: "0 0 16px", flex: 1 }}>{event.description}</p>
        <ProgressBar sold={event.soldTickets} total={event.totalTickets} accent={event.accent} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 16, gap: 8, flexWrap: "wrap" }}>
          <span style={{ color: "#e94560", fontSize: 20, fontWeight: 700 }}>$MXN {event.price.toLocaleString("es-MX")}</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => onView(event)} style={{ background: "rgba(233,69,96,0.15)", border: "1px solid rgba(233,69,96,0.4)", color: "#e94560", padding: "8px 16px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Ver evento</button>
            {isAdmin && (
              <>
                <button onClick={() => onEdit(event)} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#ccc", padding: "8px 12px", borderRadius: 10, cursor: "pointer", fontSize: 13 }}>✏️</button>
                <button onClick={() => onToggle(event.id)} style={{ background: isSoldOut ? "rgba(100,100,100,0.1)" : event.isOpen ? "rgba(243,156,18,0.1)" : "rgba(46,204,113,0.1)", border: `1px solid ${isSoldOut ? "rgba(100,100,100,0.3)" : event.isOpen ? "rgba(243,156,18,0.3)" : "rgba(46,204,113,0.3)"}`, color: isSoldOut ? "#666" : event.isOpen ? "#f39c12" : "#2ecc71", padding: "8px 12px", borderRadius: 10, cursor: isSoldOut ? "not-allowed" : "pointer", fontSize: 13, opacity: isSoldOut ? 0.5 : 1 }} disabled={isSoldOut}>
                  {event.isOpen ? "🔒" : "🔓"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EventForm({ initial, onSave, onCancel }) {
  const empty = { title: "", date: "", time: "20:00", venue: "", category: "Música", description: "", price: 200, totalTickets: 100, soldTickets: 0, isOpen: true, image: "🎵", color: "#1a1a2e", accent: "#e94560" };
  const [form, setForm] = useState(initial || empty);
  const EMOJIS = ["🎵", "🎷", "🎸", "🎭", "🎨", "🎬", "🍕", "⚽", "💻", "🎪", "🎉", "🌙"];
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div>
      <h2 style={{ color: "#fff", fontFamily: "'Playfair Display', Georgia, serif", marginBottom: 24 }}>{initial ? "Editar evento" : "Nuevo evento"}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {[["Nombre del evento", "title", "text", 2], ["Descripción", "description", "textarea", 2], ["Fecha", "date", "date", 1], ["Hora", "time", "time", 1], ["Lugar", "venue", "text", 2], ["Precio MXN", "price", "number", 1], ["Total de tickets", "totalTickets", "number", 1]].map(([label, key, type, span]) => (
          <div key={key} style={{ gridColumn: `span ${span}` }}>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
            {type === "textarea" ? (
              <textarea value={form[key]} onChange={e => set(key, e.target.value)} rows={3} style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 14, resize: "vertical", boxSizing: "border-box" }} />
            ) : (
              <input type={type} value={form[key]} onChange={e => set(key, type === "number" ? Number(e.target.value) : e.target.value)} style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 14, boxSizing: "border-box" }} />
            )}
          </div>
        ))}
        <div>
          <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Categoría</label>
          <select value={form.category} onChange={e => set("category", e.target.value)} style={{ width: "100%", background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 14 }}>
            {CATEGORIES.filter(c => c !== "Todos").map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Ícono</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {EMOJIS.map(e => (
              <button key={e} onClick={() => set("image", e)} style={{ background: form.image === e ? "rgba(233,69,96,0.2)" : "rgba(255,255,255,0.05)", border: `1px solid ${form.image === e ? "rgba(233,69,96,0.5)" : "rgba(255,255,255,0.1)"}`, borderRadius: 8, width: 36, height: 36, cursor: "pointer", fontSize: 18 }}>{e}</button>
            ))}
          </div>
        </div>
        {initial && (
          <div style={{ gridColumn: "span 2" }}>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Tickets vendidos (actualización manual)</label>
            <input type="number" min={0} max={form.totalTickets} value={form.soldTickets} onChange={e => set("soldTickets", Math.min(Number(e.target.value), form.totalTickets))} style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 14, boxSizing: "border-box" }} />
          </div>
        )}
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 24, justifyContent: "flex-end" }}>
        <button onClick={onCancel} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#aaa", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontSize: 14 }}>Cancelar</button>
        <button onClick={() => onSave(form)} style={{ background: "#e94560", border: "none", color: "#fff", padding: "10px 28px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>
          {initial ? "Guardar cambios" : "Crear evento"}
        </button>
      </div>
    </div>
  );
}

function SellTicketModal({ event, onSell, onClose }) {
  const [qty, setQty] = useState(1);
  const max = event.totalTickets - event.soldTickets;
  const total = qty * event.price;
  return (
    <div>
      <div style={{ fontSize: 36, marginBottom: 8 }}>{event.image}</div>
      <h2 style={{ color: "#fff", fontFamily: "'Playfair Display', Georgia, serif", marginBottom: 4 }}>{event.title}</h2>
      <p style={{ color: "#888", fontSize: 14, marginBottom: 24 }}>{formatDate(event.date)} · {event.time}</p>
      {max === 0 ? (
        <div style={{ background: "rgba(233,69,96,0.1)", border: "1px solid rgba(233,69,96,0.3)", borderRadius: 12, padding: 20, textAlign: "center", color: "#e94560" }}>No hay tickets disponibles</div>
      ) : (
        <>
          <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 14, padding: 20, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ color: "#888", fontSize: 13 }}>Disponibles</span>
              <span style={{ color: "#2ecc71", fontWeight: 600 }}>{max}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ color: "#888", fontSize: 13 }}>Precio unitario</span>
              <span style={{ color: "#fff" }}>${event.price.toLocaleString("es-MX")} MXN</span>
            </div>
            <div style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 12 }}>
              <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Cantidad de tickets</label>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", width: 36, height: 36, borderRadius: 8, cursor: "pointer", fontSize: 18 }}>−</button>
                <span style={{ color: "#fff", fontSize: 24, fontWeight: 700, minWidth: 40, textAlign: "center" }}>{qty}</span>
                <button onClick={() => setQty(Math.min(max, qty + 1))} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", width: 36, height: 36, borderRadius: 8, cursor: "pointer", fontSize: 18 }}>+</button>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <span style={{ color: "#888" }}>Total</span>
            <span style={{ color: "#e94560", fontSize: 24, fontWeight: 700 }}>${total.toLocaleString("es-MX")} MXN</span>
          </div>
          <button onClick={() => { onSell(event.id, qty); onClose(); }} style={{ background: "#e94560", border: "none", color: "#fff", padding: "14px", borderRadius: 12, cursor: "pointer", fontSize: 15, fontWeight: 600, width: "100%" }}>
            Registrar venta de {qty} ticket{qty > 1 ? "s" : ""}
          </button>
        </>
      )}
    </div>
  );
}

export default function App() {
  const [events, setEvents] = useLocalStorage("sinsenal_events", INITIAL_EVENTS);
  const [isAdmin, setIsAdmin] = useState(false);
  const [view, setView] = useState("events");
  const [filterCat, setFilterCat] = useState("Todos");
  const [filterStatus, setFilterStatus] = useState("Todos");
  const [search, setSearch] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [notification, setNotification] = useState(null);
  const [adminPass, setAdminPass] = useState("");
  const [showPassInput, setShowPassInput] = useState(false);
  const nextId = useRef(Math.max(...events.map(e => e.id), 0) + 1);

  const notify = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleToggle = (id) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, isOpen: !e.isOpen } : e));
    notify("Estado del evento actualizado");
  };

  const handleSell = (id, qty) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, soldTickets: Math.min(e.soldTickets + qty, e.totalTickets) } : e));
    notify(`${qty} ticket${qty > 1 ? "s" : ""} registrado${qty > 1 ? "s" : ""} correctamente`);
  };

  const handleSave = (form) => {
    if (editingEvent) {
      setEvents(prev => prev.map(e => e.id === editingEvent.id ? { ...form, id: editingEvent.id } : e));
      notify("Evento actualizado");
    } else {
      setEvents(prev => [...prev, { ...form, id: nextId.current++, soldTickets: 0 }]);
      notify("Evento creado exitosamente");
    }
    setModalType(null);
    setEditingEvent(null);
  };

  const handleDelete = (id) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    setModalType(null);
    setSelectedEvent(null);
    notify("Evento eliminado");
  };

  const filtered = events.filter(e => {
    const matchCat = filterCat === "Todos" || e.category === filterCat;
    const matchStatus = filterStatus === "Todos" || (filterStatus === "Abiertos" && e.isOpen && e.soldTickets < e.totalTickets) || (filterStatus === "Cerrados" && !e.isOpen) || (filterStatus === "Agotados" && e.soldTickets === e.totalTickets);
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) || e.venue.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchStatus && matchSearch;
  });

  const stats = {
    total: events.length,
    open: events.filter(e => e.isOpen && e.soldTickets < e.totalTickets).length,
    soldOut: events.filter(e => e.soldTickets === e.totalTickets).length,
    totalTickets: events.reduce((a, e) => a + e.totalTickets, 0),
    soldTickets: events.reduce((a, e) => a + e.soldTickets, 0),
    revenue: events.reduce((a, e) => a + e.soldTickets * e.price, 0),
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d1a", fontFamily: "'DM Sans', system-ui, sans-serif", color: "#fff" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />

      {notification && (
        <div style={{ position: "fixed", top: 24, right: 24, zIndex: 9999, background: notification.type === "success" ? "rgba(46,204,113,0.15)" : "rgba(233,69,96,0.15)", border: `1px solid ${notification.type === "success" ? "rgba(46,204,113,0.4)" : "rgba(233,69,96,0.4)"}`, color: notification.type === "success" ? "#2ecc71" : "#e94560", padding: "12px 20px", borderRadius: 12, fontSize: 14, fontWeight: 500, backdropFilter: "blur(10px)", animation: "slideIn 0.3s ease" }}>
          {notification.msg}
        </div>
      )}

      <style>{`
        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        * { box-sizing: border-box; }
        input, textarea, select { outline: none; font-family: inherit; }
        input::placeholder { color: #555; }
        ::-webkit-scrollbar { width: 6px; } 
        ::-webkit-scrollbar-track { background: #0d0d1a; }
        ::-webkit-scrollbar-thumb { background: rgba(233,69,96,0.3); border-radius: 3px; }
      `}</style>

      {/* Header */}
      <header style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "0 24px", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(20px)", background: "rgba(13,13,26,0.9)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #e94560, #9b59b6)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📡</div>
            <div>
              <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 20, letterSpacing: "0.02em" }}>SinSeñal</span>
              <span style={{ color: "#555", fontSize: 12, marginLeft: 8 }}>eventos locales</span>
            </div>
          </div>
          <nav style={{ display: "flex", gap: 4 }}>
            {["events", ...(isAdmin ? ["admin"] : [])].map(v => (
              <button key={v} onClick={() => setView(v)} style={{ background: view === v ? "rgba(233,69,96,0.15)" : "transparent", border: view === v ? "1px solid rgba(233,69,96,0.3)" : "1px solid transparent", color: view === v ? "#e94560" : "#888", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 500, textTransform: "capitalize" }}>
                {v === "events" ? "Eventos" : "Administración"}
              </button>
            ))}
          </nav>
          <div>
            {isAdmin ? (
              <button onClick={() => { setIsAdmin(false); setView("events"); notify("Sesión cerrada", "error"); }} style={{ background: "rgba(233,69,96,0.1)", border: "1px solid rgba(233,69,96,0.3)", color: "#e94560", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>Salir</button>
            ) : (
              <button onClick={() => setShowPassInput(true)} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#aaa", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>Admin</button>
            )}
          </div>
        </div>
      </header>

      {/* Admin Login Modal */}
      <Modal isOpen={showPassInput} onClose={() => { setShowPassInput(false); setAdminPass(""); }}>
        <h2 style={{ color: "#fff", fontFamily: "'Playfair Display', Georgia, serif", marginBottom: 8 }}>Acceso administrativo</h2>
        <p style={{ color: "#888", fontSize: 14, marginBottom: 24 }}>Ingresa la contraseña para acceder al panel de administración.</p>
        <input type="password" placeholder="Contraseña" value={adminPass} onChange={e => setAdminPass(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { if (adminPass === "sinsenal2026") { setIsAdmin(true); setView("admin"); setShowPassInput(false); setAdminPass(""); notify("Bienvenido al panel admin"); } else notify("Contraseña incorrecta", "error"); }}} style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "12px 16px", color: "#fff", fontSize: 14, marginBottom: 16 }} autoFocus />
        <p style={{ color: "#555", fontSize: 12, marginBottom: 16 }}>Demo: usa <code style={{ color: "#e94560" }}>sinsenal2026</code></p>
        <button onClick={() => { if (adminPass === "sinsenal2026") { setIsAdmin(true); setView("admin"); setShowPassInput(false); setAdminPass(""); notify("Bienvenido al panel admin"); } else notify("Contraseña incorrecta", "error"); }} style={{ background: "#e94560", border: "none", color: "#fff", padding: "12px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600, width: "100%" }}>Ingresar</button>
      </Modal>

      {/* Event Detail Modal */}
      <Modal isOpen={modalType === "detail"} onClose={() => setModalType(null)}>
        {selectedEvent && (
          <div>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{selectedEvent.image}</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              <Badge>{selectedEvent.category}</Badge>
              {selectedEvent.soldTickets === selectedEvent.totalTickets ? <Badge color="#e94560">Agotado</Badge>
                : selectedEvent.isOpen ? <Badge color="#2ecc71" bg="rgba(46,204,113,0.15)">Abierto</Badge>
                : <Badge color="#f39c12" bg="rgba(243,156,18,0.15)">Cerrado</Badge>}
            </div>
            <h2 style={{ color: "#fff", fontFamily: "'Playfair Display', Georgia, serif", fontSize: 24, marginBottom: 8 }}>{selectedEvent.title}</h2>
            <p style={{ color: "#888", fontSize: 14, marginBottom: 4 }}>📅 {formatDate(selectedEvent.date)} · {selectedEvent.time}</p>
            <p style={{ color: "#888", fontSize: 14, marginBottom: 16 }}>📍 {selectedEvent.venue}</p>
            <p style={{ color: "#bbb", fontSize: 15, lineHeight: 1.7, marginBottom: 20 }}>{selectedEvent.description}</p>
            <ProgressBar sold={selectedEvent.soldTickets} total={selectedEvent.totalTickets} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
              <span style={{ color: "#e94560", fontSize: 22, fontWeight: 700 }}>${selectedEvent.price.toLocaleString("es-MX")} MXN</span>
              {isAdmin && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => { setEditingEvent(selectedEvent); setModalType("form"); }} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#ccc", padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>Editar</button>
                  <button onClick={() => { setModalType("sell"); }} style={{ background: "#e94560", border: "none", color: "#fff", padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Vender tickets</button>
                  <button onClick={() => handleDelete(selectedEvent.id)} style={{ background: "rgba(233,69,96,0.1)", border: "1px solid rgba(233,69,96,0.3)", color: "#e94560", padding: "8px 10px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>🗑</button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={modalType === "form"} onClose={() => { setModalType(null); setEditingEvent(null); }}>
        <EventForm initial={editingEvent} onSave={handleSave} onCancel={() => { setModalType(null); setEditingEvent(null); }} />
      </Modal>

      <Modal isOpen={modalType === "sell"} onClose={() => setModalType("detail")}>
        {selectedEvent && <SellTicketModal event={selectedEvent} onSell={handleSell} onClose={() => { setEvents(prev => { const e = prev.find(x => x.id === selectedEvent.id); setSelectedEvent(e); return prev; }); setModalType("detail"); }} />}
      </Modal>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {/* Stats Banner */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 32 }}>
          {[
            { label: "Eventos", value: stats.total, color: "#e94560" },
            { label: "Abiertos", value: stats.open, color: "#2ecc71" },
            { label: "Agotados", value: stats.soldOut, color: "#f39c12" },
            { label: "Tickets vendidos", value: `${stats.soldTickets}/${stats.totalTickets}`, color: "#9b59b6" },
            { label: "Ingresos estimados", value: `$${Math.round(stats.revenue / 1000)}K MXN`, color: "#e94560" },
          ].map(s => (
            <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "16px 20px" }}>
              <div style={{ color: "#666", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>{s.label}</div>
              <div style={{ color: s.color, fontSize: 22, fontWeight: 700 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
          <input type="text" placeholder="Buscar evento o lugar…" value={search} onChange={e => setSearch(e.target.value)} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "10px 16px", color: "#fff", fontSize: 14, flex: 1, minWidth: 200 }} />
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "10px 16px", color: "#fff", fontSize: 14 }}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "10px 16px", color: "#fff", fontSize: 14 }}>
            {["Todos", "Abiertos", "Cerrados", "Agotados"].map(s => <option key={s}>{s}</option>)}
          </select>
          {isAdmin && (
            <button onClick={() => { setEditingEvent(null); setModalType("form"); }} style={{ background: "#e94560", border: "none", color: "#fff", padding: "10px 20px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600, whiteSpace: "nowrap" }}>+ Nuevo evento</button>
          )}
        </div>

        {/* Admin panel view */}
        {view === "admin" && isAdmin && (
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ color: "#fff", fontFamily: "'Playfair Display', Georgia, serif", marginBottom: 16, fontSize: 22 }}>Panel de administración</h2>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    {["Evento", "Fecha", "Tickets", "Disponibles", "Ingresos", "Estado", "Acciones"].map(h => (
                      <th key={h} style={{ padding: "14px 16px", textAlign: "left", color: "#555", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {events.map(e => {
                    const avail = e.totalTickets - e.soldTickets;
                    const isSO = avail === 0;
                    return (
                      <tr key={e.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ fontSize: 20 }}>{e.image}</span>
                            <div>
                              <div style={{ color: "#fff", fontSize: 14, fontWeight: 500 }}>{e.title}</div>
                              <div style={{ color: "#666", fontSize: 12 }}>{e.category}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px", color: "#aaa", fontSize: 13 }}>{new Date(e.date + "T12:00:00").toLocaleDateString("es-MX")}</td>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ color: "#fff", fontSize: 13 }}>{e.soldTickets}/{e.totalTickets}</div>
                          <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 99, height: 4, marginTop: 4, overflow: "hidden", width: 80 }}>
                            <div style={{ width: `${Math.round(e.soldTickets / e.totalTickets * 100)}%`, background: isSO ? "#e94560" : "#2ecc71", height: "100%" }} />
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px", color: isSO ? "#e94560" : "#2ecc71", fontSize: 14, fontWeight: 600 }}>{avail}</td>
                        <td style={{ padding: "14px 16px", color: "#fff", fontSize: 13 }}>${(e.soldTickets * e.price).toLocaleString("es-MX")}</td>
                        <td style={{ padding: "14px 16px" }}>
                          {isSO ? <Badge color="#e94560">Agotado</Badge>
                            : e.isOpen ? <Badge color="#2ecc71" bg="rgba(46,204,113,0.15)">Abierto</Badge>
                            : <Badge color="#f39c12" bg="rgba(243,156,18,0.15)">Cerrado</Badge>}
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button onClick={() => { setSelectedEvent(e); setModalType("sell"); }} disabled={isSO || !e.isOpen} style={{ background: "rgba(233,69,96,0.1)", border: "1px solid rgba(233,69,96,0.3)", color: "#e94560", padding: "6px 12px", borderRadius: 6, cursor: isSO || !e.isOpen ? "not-allowed" : "pointer", fontSize: 12, opacity: isSO || !e.isOpen ? 0.4 : 1 }}>Vender</button>
                            <button onClick={() => handleToggle(e.id)} disabled={isSO} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#aaa", padding: "6px 10px", borderRadius: 6, cursor: isSO ? "not-allowed" : "pointer", fontSize: 12, opacity: isSO ? 0.4 : 1 }}>{e.isOpen ? "🔒" : "🔓"}</button>
                            <button onClick={() => { setEditingEvent(e); setModalType("form"); }} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#aaa", padding: "6px 10px", borderRadius: 6, cursor: "pointer", fontSize: 12 }}>✏️</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Events Grid */}
        <div>
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#555" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <p>No se encontraron eventos con ese filtro.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
              {filtered.map(event => (
                <EventCard key={event.id} event={event} isAdmin={isAdmin}
                  onView={e => { setSelectedEvent(e); setModalType("detail"); }}
                  onToggle={handleToggle}
                  onEdit={e => { setEditingEvent(e); setModalType("form"); }} />
              ))}
            </div>
          )}
        </div>
      </main>

      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "24px", textAlign: "center", color: "#444", fontSize: 13, marginTop: 40 }}>
        SinSeñal © 2026 · Plataforma de eventos locales
      </footer>
    </div>
  );
}
