"use client"

import { useState } from "react"
import Login from "./components/JSX/Login"
import Sidebar from "./components/JSX/Sidebar"
import Dashboard from "./components/JSX/Dashboard"
import Products from "./components/JSX/Products"
import Inventory from "./components/JSX/Inventory"
import Suppliers from "./components/JSX/Suppliers"
import Quotes from "./components/JSX/Quotes"
import Reports from "./components/JSX/Reports"
import "./App.css"

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState("")
  const [activeSection, setActiveSection] = useState("dashboard")

  const handleLogin = (user) => {
    setUsername(user)
    setIsLoggedIn(true)
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setUsername("")
    setActiveSection("dashboard")
  }

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard />
      case "products":
        return <Products />
      case "inventory":
        return <Inventory />
      case "suppliers":
        return <Suppliers />
      case "quotes":
        return <Quotes />
      case "reports":
        return <Reports />
      default:
        return <Dashboard />
    }
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="app">
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        onLogout={handleLogout}
        username={username}
      />
      <main className="main-content">{renderContent()}</main>
    </div>
  )
}

export default App
