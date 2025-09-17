"use client"
import "../CSS/Sidebar.css"

const Sidebar = ({ activeSection, setActiveSection, onLogout, username }) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "🏠" },
    { id: "products", label: "Produtos", icon: "📦" },
    { id: "inventory", label: "Estoque", icon: "📊" },
    { id: "suppliers", label: "Fornecedores", icon: "👥" },
    { id: "quotes", label: "Cotações", icon: "📋" },
    { id: "reports", label: "Relatórios", icon: "📈" },
  ]

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>RJR Estoque</h1>
        <p>Olá, {username}</p>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeSection === item.id ? "active" : ""}`}
            onClick={() => setActiveSection(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={onLogout}>
          <span className="nav-icon">🚪</span>
          Sair
        </button>
      </div>
    </div>
  )
}

export default Sidebar
