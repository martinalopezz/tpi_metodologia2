const BASE_URL = "http://localhost:8080/api";

export const getTodosPedidos = async () => {
  const res = await fetch(`${BASE_URL}/pedidos`);
  if (!res.ok) throw new Error("Error al obtener pedidos");
  return res.json();
};

export const cancelarEntrega = async (id, motivo) => {
  const res = await fetch(`${BASE_URL}/pedidos/${id}/cancelar`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ motivoCancelacion: motivo }),
  });
  if (!res.ok) { const msg = await res.text(); throw new Error(msg || "Error al cancelar"); }
  return res.json();
};

export const getTodosReclamos = async () => {
  const res = await fetch(`${BASE_URL}/reclamos`);
  if (!res.ok) throw new Error("Error al obtener reclamos");
  return res.json();
};

export const actualizarEstadoReclamo = async (id, nuevoEstado, resolucion) => {
  const res = await fetch(`${BASE_URL}/reclamos/${id}/estado`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nuevoEstado, resolucion }),
  });
  if (!res.ok) { const msg = await res.text(); throw new Error(msg); }
  return res.json();
};

export const resolverReenvio = async (id, descripcion) => {
  const res = await fetch(
    `${BASE_URL}/reclamos/${id}/reenvio?descripcion=${encodeURIComponent(descripcion)}`,
    { method: "PATCH" }
  );
  if (!res.ok) { const msg = await res.text(); throw new Error(msg); }
  return res.json();
};

export const resolverReembolso = async (id) => {
  const res = await fetch(`${BASE_URL}/reclamos/${id}/reembolso`, { method: "PATCH" });
  if (!res.ok) { const msg = await res.text(); throw new Error(msg); }
  return res.json();
};
