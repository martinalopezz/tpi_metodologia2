import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import PedidosPage from "./pages/PedidosPage.jsx";
import ReclamosPage from "./pages/ReclamosPage.jsx";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <span className="brand-icon">🎨</span>
            <span className="brand-name">Body<strong>Paint</strong></span>
          </div>
          <p className="sidebar-role">Panel del Vendedor</p>
          <nav className="sidebar-nav">
            <NavLink to="/" end className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
              <span className="nav-icon">📦</span> Pedidos
            </NavLink>
            <NavLink to="/reclamos" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
              <span className="nav-icon">📋</span> Reclamos
            </NavLink>
          </nav>
        </aside>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<PedidosPage />} />
            <Route path="/reclamos" element={<ReclamosPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
