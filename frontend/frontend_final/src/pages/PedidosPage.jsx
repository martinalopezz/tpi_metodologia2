import { useState, useEffect, useCallback } from "react";
import { getTodosPedidos, cancelarEntrega } from "../services/api.js";

const estadoBadge = (estado) => ({
  PENDIENTE_ENTREGA: "badge-pendiente", EN_CAMINO: "badge-en_analisis",
  ENTREGADO: "badge-entregado", CANCELADO: "badge-cancelado",
  FINALIZADO: "badge-finalizado", ANULADO: "badge-anulado",
}[estado] || "badge-pendiente");

const estadoLabel = (e) => e?.replace(/_/g, " ") ?? e;

function ModalCancelar({ pedido, onClose, onConfirm, loading }) {
  const [motivo, setMotivo] = useState("");
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Cancelar entrega</h2>
        <p className="modal-sub">Pedido #{pedido.id} · {pedido.clienteNombre}</p>
        <div className="form-group">
          <label className="form-label">Motivo de cancelación *</label>
          <textarea className="form-textarea" placeholder="Ej: Stock incorrecto, producto dañado..."
            value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        </div>
        <div className="btn-row">
          <button className="btn btn-ghost" onClick={onClose}>Cerrar</button>
          <button className="btn btn-danger" disabled={!motivo.trim() || loading}
            onClick={() => onConfirm(pedido.id, motivo)}>
            {loading ? "Procesando..." : "Confirmar cancelación"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PedidoCard({ pedido, onCancelar }) {
  const cancelable = !["CANCELADO", "FINALIZADO", "ANULADO"].includes(pedido.estado);
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-id">PEDIDO #{pedido.id}</div>
          <div className="card-title">{pedido.clienteNombre}</div>
        </div>
        <span className={`badge ${estadoBadge(pedido.estado)}`}>{estadoLabel(pedido.estado)}</span>
      </div>
      <div className="card-meta">
        <span><strong>Email:</strong> {pedido.clienteEmail}</span>
        <span><strong>Total:</strong> ${pedido.montoTotal?.toFixed(2)}</span>
        <span><strong>Fecha:</strong> {pedido.fechaCreacion ? new Date(pedido.fechaCreacion).toLocaleDateString("es-AR") : "—"}</span>
      </div>
      {pedido.motivoCancelacion && (
        <p style={{ fontSize: 13, color: "#fca5a5", marginBottom: 8 }}>
          <strong>Motivo:</strong> {pedido.motivoCancelacion}
        </p>
      )}
      {cancelable && (
        <div className="btn-row">
          <button className="btn btn-danger" onClick={() => onCancelar(pedido)}>Cancelar entrega</button>
        </div>
      )}
    </div>
  );
}

const FILTROS = ["TODOS", "PENDIENTE_ENTREGA", "ENTREGADO", "CANCELADO", "ANULADO"];

export default function PedidosPage() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filtro, setFiltro] = useState("TODOS");
  const [pedidoACancelar, setPedidoACancelar] = useState(null);
  const [cancelando, setCancelando] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true); setError("");
    try { setPedidos(await getTodosPedidos()); }
    catch { setError("No se pudo conectar con el servidor. ¿Está corriendo el backend?"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const handleCancelar = async (id, motivo) => {
    setCancelando(true);
    try {
      await cancelarEntrega(id, motivo);
      setSuccess("Entrega cancelada. Se notificó al cliente.");
      setPedidoACancelar(null); cargar();
    } catch (e) { setError(e.message); }
    finally { setCancelando(false); }
  };

  const pedidosFiltrados = filtro === "TODOS" ? pedidos : pedidos.filter((p) => p.estado === filtro);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Pedidos</h1>
        <p className="page-subtitle">Gestioná y cancelá entregas · {pedidos.length} pedido(s)</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <div className="filter-bar">
        {FILTROS.map((f) => (
          <button key={f} className={`filter-btn ${filtro === f ? "active" : ""}`} onClick={() => setFiltro(f)}>
            {estadoLabel(f)}
          </button>
        ))}
      </div>
      {loading ? <div className="loading">Cargando pedidos...</div>
        : pedidosFiltrados.length === 0 ? <div className="empty">No hay pedidos con ese estado.</div>
        : pedidosFiltrados.map((p) => <PedidoCard key={p.id} pedido={p} onCancelar={setPedidoACancelar} />)}
      {pedidoACancelar && (
        <ModalCancelar pedido={pedidoACancelar} onClose={() => setPedidoACancelar(null)}
          onConfirm={handleCancelar} loading={cancelando} />
      )}
    </div>
  );
}
