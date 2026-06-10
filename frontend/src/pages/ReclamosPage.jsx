import { useState, useEffect, useCallback } from "react";
import { getTodosReclamos, actualizarEstadoReclamo, resolverReenvio, resolverReembolso } from "../services/api.js";

const estadoBadgeR = (e) => ({ PENDIENTE: "badge-pendiente", EN_ANALISIS: "badge-en_analisis", RESUELTO: "badge-resuelto", RECHAZADO: "badge-rechazado" }[e] || "");
const tipoBadge = (t) => t === "REENVIO" ? "badge-reenvio" : "badge-reembolso";

function ModalResolver({ reclamo, onClose, onEstado, onReenvio, onReembolso, loading }) {
  const [tab, setTab] = useState("estado");
  const [nuevoEstado, setNuevoEstado] = useState("EN_ANALISIS");
  const [resolucion, setResolucion] = useState("");
  const [descReenvio, setDescReenvio] = useState("");
  const cerrado = ["RESUELTO", "RECHAZADO"].includes(reclamo.estado);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Reclamo #{reclamo.id}</h2>
        <p className="modal-sub">
          Pedido #{reclamo.pedidoId} · {reclamo.clienteEmail} ·{" "}
          <span className={`badge ${tipoBadge(reclamo.tipo)}`}>{reclamo.tipo}</span>
        </p>
        {cerrado ? (
          <div className="alert alert-success">
            Cerrado con estado: <strong>{reclamo.estado}</strong>
            {reclamo.resolucion && <p style={{ marginTop: 6 }}>{reclamo.resolucion}</p>}
          </div>
        ) : (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {["estado", reclamo.tipo === "REENVIO" ? "reenvio" : "reembolso"].map((t) => (
                <button key={t} className={`filter-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                  {t === "estado" ? "Cambiar estado" : t === "reenvio" ? "Aprobar reenvío" : "Procesar reembolso"}
                </button>
              ))}
            </div>
            {tab === "estado" && (
              <>
                <div className="form-group">
                  <label className="form-label">Nuevo estado</label>
                  <select className="form-select" value={nuevoEstado} onChange={(e) => setNuevoEstado(e.target.value)}>
                    <option value="EN_ANALISIS">En análisis</option>
                    <option value="RESUELTO">Resuelto</option>
                    <option value="RECHAZADO">Rechazado</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Nota de resolución</label>
                  <textarea className="form-textarea" placeholder="Descripción..." value={resolucion} onChange={(e) => setResolucion(e.target.value)} />
                </div>
                <div className="btn-row">
                  <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
                  <button className="btn btn-primary" disabled={loading} onClick={() => onEstado(reclamo.id, nuevoEstado, resolucion)}>
                    {loading ? "Guardando..." : "Guardar estado"}
                  </button>
                </div>
              </>
            )}
            {tab === "reenvio" && (
              <>
                <div className="form-group">
                  <label className="form-label">Descripción del reenvío</label>
                  <textarea className="form-textarea" placeholder="Ej: Reenvío total / Reenvío parcial: pincel y esponja..." value={descReenvio} onChange={(e) => setDescReenvio(e.target.value)} />
                </div>
                <div className="btn-row">
                  <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
                  <button className="btn btn-info" disabled={!descReenvio.trim() || loading} onClick={() => onReenvio(reclamo.id, descReenvio)}>
                    {loading ? "Procesando..." : "Confirmar reenvío"}
                  </button>
                </div>
              </>
            )}
            {tab === "reembolso" && (
              <>
                <div className="alert alert-error" style={{ marginBottom: 16 }}>
                  ⚠️ Esta acción <strong>anulará el pedido #{reclamo.pedidoId}</strong>. No se puede deshacer.
                </div>
                <div className="btn-row">
                  <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
                  <button className="btn btn-danger" disabled={loading} onClick={() => onReembolso(reclamo.id)}>
                    {loading ? "Procesando..." : "Confirmar reembolso"}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ReclamoCard({ reclamo, onGestionar }) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-id">RECLAMO #{reclamo.id}</div>
          <div className="card-title">{reclamo.clienteEmail}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexDirection: "column", alignItems: "flex-end" }}>
          <span className={`badge ${estadoBadgeR(reclamo.estado)}`}>{reclamo.estado?.replace(/_/g, " ")}</span>
          <span className={`badge ${tipoBadge(reclamo.tipo)}`}>{reclamo.tipo}</span>
        </div>
      </div>
      <div className="card-meta">
        <span><strong>Pedido:</strong> #{reclamo.pedidoId}</span>
        <span><strong>Ingresó:</strong> {reclamo.fechaIngreso ? new Date(reclamo.fechaIngreso).toLocaleDateString("es-AR") : "—"}</span>
      </div>
      <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>{reclamo.descripcion}</p>
      {reclamo.resolucion && <p style={{ fontSize: 13, color: "#86efac" }}><strong>Resolución:</strong> {reclamo.resolucion}</p>}
      <div className="btn-row">
        <button className="btn btn-primary" onClick={() => onGestionar(reclamo)}>
          {["RESUELTO", "RECHAZADO"].includes(reclamo.estado) ? "Ver detalle" : "Gestionar"}
        </button>
      </div>
    </div>
  );
}

const FILTROS = ["TODOS", "PENDIENTE", "EN_ANALISIS", "RESUELTO", "RECHAZADO"];

export default function ReclamosPage() {
  const [reclamos, setReclamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filtro, setFiltro] = useState("TODOS");
  const [reclamoActivo, setReclamoActivo] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true); setError("");
    try { setReclamos(await getTodosReclamos()); }
    catch { setError("No se pudo conectar con el servidor. ¿Está corriendo el backend?"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const withFeedback = async (fn, msg) => {
    setProcesando(true); setError("");
    try { await fn(); setSuccess(msg); setReclamoActivo(null); cargar(); }
    catch (e) { setError(e.message); }
    finally { setProcesando(false); }
  };

  const reclamosFiltrados = filtro === "TODOS" ? reclamos : reclamos.filter((r) => r.estado === filtro);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reclamos</h1>
        <p className="page-subtitle">Gestioná reclamos: estado, reenvíos o reembolsos · {reclamos.length} reclamo(s)</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <div className="filter-bar">
        {FILTROS.map((f) => (
          <button key={f} className={`filter-btn ${filtro === f ? "active" : ""}`} onClick={() => setFiltro(f)}>
            {f.replace(/_/g, " ")}
          </button>
        ))}
      </div>
      {loading ? <div className="loading">Cargando reclamos...</div>
        : reclamosFiltrados.length === 0 ? <div className="empty">No hay reclamos con ese estado.</div>
        : reclamosFiltrados.map((r) => <ReclamoCard key={r.id} reclamo={r} onGestionar={setReclamoActivo} />)}
      {reclamoActivo && (
        <ModalResolver reclamo={reclamoActivo} onClose={() => setReclamoActivo(null)}
          onEstado={(id, e, r) => withFeedback(() => actualizarEstadoReclamo(id, e, r), "Estado actualizado.")}
          onReenvio={(id, d) => withFeedback(() => resolverReenvio(id, d), "Reenvío aprobado.")}
          onReembolso={(id) => withFeedback(() => resolverReembolso(id), "Reembolso procesado. Pedido anulado.")}
          loading={procesando} />
      )}
    </div>
  );
}
