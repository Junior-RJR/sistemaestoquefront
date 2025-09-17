"use client"

import { useState, useEffect } from "react"
import apiService from "../../services/api"
import "../CSS/Dashboard.css"

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockProducts: 0,
    totalSuppliers: 0,
    recentMovements: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [products, suppliers, lowStock] = await Promise.all([
        apiService.getAllProducts(),
        apiService.getAllSuppliers(),
        apiService.getLowStockReport(10),
      ])

      setStats({
        totalProducts: products?.length || 0,
        totalSuppliers: suppliers?.length || 0,
        lowStockProducts: lowStock?.length || 0,
        recentMovements: 0,
      })
    } catch (error) {
      console.error("Erro ao carregar dados do dashboard:", error)
    } finally {
      setLoading(false)
    }
  }

  const dashboardCards = [
    {
      title: "Total de Produtos",
      value: stats.totalProducts,
      description: "Produtos cadastrados",
      icon: "📦",
      color: "blue",
    },
    {
      title: "Estoque Baixo",
      value: stats.lowStockProducts,
      description: "Produtos com estoque baixo",
      icon: "⚠️",
      color: "red",
    },
    {
      title: "Fornecedores",
      value: stats.totalSuppliers,
      description: "Fornecedores cadastrados",
      icon: "👥",
      color: "green",
    },
    {
      title: "Movimentações",
      value: stats.recentMovements,
      description: "Movimentações hoje",
      icon: "📈",
      color: "purple",
    },
  ]

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="dashboard-card loading">
              <div className="card-header">
                <div className="loading-bar"></div>
              </div>
              <div className="card-content">
                <div className="loading-bar large"></div>
                <div className="loading-bar small"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Visão geral do seu estoque</p>
      </div>

      <div className="dashboard-grid">
        {dashboardCards.map((card, index) => (
          <div key={index} className={`dashboard-card ${card.color}`}>
            <div className="card-header">
              <h3>{card.title}</h3>
              <span className="card-icon">{card.icon}</span>
            </div>
            <div className="card-content">
              <div className="card-value">{card.value}</div>
              <p className="card-description">{card.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-details">
        <div className="detail-card">
          <div className="card-header">
            <h3>Produtos com Estoque Baixo</h3>
            <p>Produtos que precisam de reposição</p>
          </div>
          <div className="card-content">
            {stats.lowStockProducts > 0 ? (
              <p>{stats.lowStockProducts} produtos com estoque baixo</p>
            ) : (
              <p>Todos os produtos estão com estoque adequado</p>
            )}
          </div>
        </div>

        <div className="detail-card">
          <div className="card-header">
            <h3>Atividade Recente</h3>
            <p>Últimas movimentações do estoque</p>
          </div>
          <div className="card-content">
            <p>Nenhuma movimentação recente</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
