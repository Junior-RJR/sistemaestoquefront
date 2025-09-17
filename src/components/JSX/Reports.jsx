"use client"

import { useState, useEffect } from "react"
import apiService from "../../services/api"
import "../CSS/Reports.css"

const Reports = () => {
  const [lowStockProducts, setLowStockProducts] = useState([])
  const [movements, setMovements] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [activeTab, setActiveTab] = useState("low-stock")

  // Low stock report filters
  const [minStockLevel, setMinStockLevel] = useState("10")

  // Movement report filters
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  useEffect(() => {
    // Set default dates (last 30 days)
    const today = new Date()
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

    setEndDate(today.toISOString().split("T")[0])
    setStartDate(thirtyDaysAgo.toISOString().split("T")[0])
  }, [])

  const loadLowStockReport = async () => {
    setLoading(true)
    setError("")

    try {
      const data = await apiService.getLowStockReport(Number.parseInt(minStockLevel))
      setLowStockProducts(data || [])
      setMessage(`Relatório de estoque baixo gerado com sucesso! ${data?.length || 0} produtos encontrados.`)
    } catch (error) {
      setError("Erro ao gerar relatório de estoque baixo")
      console.error("Erro ao gerar relatório:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadMovementReport = async () => {
    if (!startDate || !endDate) {
      setError("Por favor, selecione as datas de início e fim")
      return
    }

    setLoading(true)
    setError("")

    try {
      // Format dates to the required format: yyyy-MM-dd'T'HH:mm:ss
      const formattedStartDate = `${startDate}T00:00:00`
      const formattedEndDate = `${endDate}T23:59:59`

      const data = await apiService.getMovementReport(formattedStartDate, formattedEndDate)
      setMovements(data || [])
      setMessage(`Relatório de movimentações gerado com sucesso! ${data?.length || 0} movimentações encontradas.`)
    } catch (error) {
      setError("Erro ao gerar relatório de movimentações")
      console.error("Erro ao gerar relatório:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStockStatus = (estoque, estoqueMinimo) => {
    if (estoque <= 0) return { label: "Sem estoque", className: "badge-danger" }
    if (estoque <= estoqueMinimo) return { label: "Estoque baixo", className: "badge-warning" }
    return { label: "Em estoque", className: "badge-success" }
  }

  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) {
      setError("Não há dados para exportar")
      return
    }

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(","),
      ...data.map((row) => headers.map((header) => row[header] || "").join(",")),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `${filename}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h1>Relatórios</h1>
        <p>Análises e relatórios do estoque</p>
      </div>

      <div className="tabs-container">
        <div className="tabs-list">
          <button
            className={`tab-trigger ${activeTab === "low-stock" ? "active" : ""}`}
            onClick={() => setActiveTab("low-stock")}
          >
            Estoque Baixo
          </button>
          <button
            className={`tab-trigger ${activeTab === "movements" ? "active" : ""}`}
            onClick={() => setActiveTab("movements")}
          >
            Movimentações
          </button>
        </div>

        {activeTab === "low-stock" && (
          <div className="tab-content">
            <div className="card">
              <div className="card-header">
                <h2>⚠️ Relatório de Estoque Baixo</h2>
                <p>Produtos que estão com estoque abaixo do nível mínimo especificado</p>
              </div>
              <div className="card-content">
                <div className="filters-row">
                  <div className="form-group">
                    <label htmlFor="minStock">Estoque Mínimo</label>
                    <input
                      id="minStock"
                      type="number"
                      value={minStockLevel}
                      onChange={(e) => setMinStockLevel(e.target.value)}
                      placeholder="10"
                      className="input-small"
                    />
                  </div>
                  <button className="btn btn-primary" onClick={loadLowStockReport} disabled={loading}>
                    {loading ? "Gerando..." : "Gerar Relatório"}
                  </button>
                  {lowStockProducts.length > 0 && (
                    <button className="btn btn-outline" onClick={() => exportToCSV(lowStockProducts, "estoque-baixo")}>
                      📥 Exportar CSV
                    </button>
                  )}
                </div>

                {lowStockProducts.length > 0 && (
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Produto</th>
                          <th>Categoria</th>
                          <th>Estoque Atual</th>
                          <th>Estoque Mínimo</th>
                          <th>Status</th>
                          <th>Diferença</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lowStockProducts.map((product) => {
                          const stockStatus = getStockStatus(product.estoque, product.estoqueMinimo)
                          const difference = product.estoqueMinimo - product.estoque

                          return (
                            <tr key={product.id}>
                              <td className="font-medium">{product.nome}</td>
                              <td>{product.categoria}</td>
                              <td className="text-danger font-bold">{product.estoque}</td>
                              <td>{product.estoqueMinimo}</td>
                              <td>
                                <span className={`badge ${stockStatus.className}`}>{stockStatus.label}</span>
                              </td>
                              <td className="text-danger font-bold">-{difference}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {lowStockProducts.length === 0 && !loading && (
                  <div className="empty-state">
                    <div className="empty-icon">⚠️</div>
                    <p>Nenhum produto com estoque baixo encontrado</p>
                    <p className="text-small">Clique em "Gerar Relatório" para buscar produtos</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "movements" && (
          <div className="tab-content">
            <div className="card">
              <div className="card-header">
                <h2>📊 Relatório de Movimentações</h2>
                <p>Histórico de entradas e saídas do estoque por período</p>
              </div>
              <div className="card-content">
                <div className="filters-row">
                  <div className="form-group">
                    <label htmlFor="startDate">Data Início</label>
                    <input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="endDate">Data Fim</label>
                    <input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" onClick={loadMovementReport} disabled={loading}>
                    {loading ? "Gerando..." : "Gerar Relatório"}
                  </button>
                  {movements.length > 0 && (
                    <button className="btn btn-outline" onClick={() => exportToCSV(movements, "movimentacoes")}>
                      📥 Exportar CSV
                    </button>
                  )}
                </div>

                {movements.length > 0 && (
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Data</th>
                          <th>Produto</th>
                          <th>Tipo</th>
                          <th>Quantidade</th>
                          <th>Estoque Anterior</th>
                          <th>Estoque Atual</th>
                        </tr>
                      </thead>
                      <tbody>
                        {movements.map((movement, index) => (
                          <tr key={index}>
                            <td>{movement.data ? new Date(movement.data).toLocaleDateString("pt-BR") : "N/A"}</td>
                            <td className="font-medium">{movement.produto || "N/A"}</td>
                            <td>
                              <span
                                className={`badge ${movement.tipo === "entrada" ? "badge-success" : "badge-warning"}`}
                              >
                                {movement.tipo === "entrada" ? "Entrada" : "Saída"}
                              </span>
                            </td>
                            <td className={movement.tipo === "entrada" ? "text-success" : "text-danger"}>
                              {movement.tipo === "entrada" ? "+" : "-"}
                              {movement.quantidade}
                            </td>
                            <td>{movement.estoqueAnterior || "N/A"}</td>
                            <td className="font-bold">{movement.estoqueAtual || "N/A"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {movements.length === 0 && !loading && (
                  <div className="empty-state">
                    <div className="empty-icon">📅</div>
                    <p>Nenhuma movimentação encontrada no período</p>
                    <p className="text-small">Selecione um período e clique em "Gerar Relatório"</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-title">Produtos com Estoque Baixo</span>
            <span className="summary-icon text-danger">📉</span>
          </div>
          <div className="summary-value text-danger">{lowStockProducts.length}</div>
          <p className="summary-description">Produtos encontrados</p>
        </div>

        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-title">Movimentações</span>
            <span className="summary-icon text-primary">📊</span>
          </div>
          <div className="summary-value text-primary">{movements.length}</div>
          <p className="summary-description">No período selecionado</p>
        </div>

        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-title">Relatórios Gerados</span>
            <span className="summary-icon text-success">📄</span>
          </div>
          <div className="summary-value text-success">
            {(lowStockProducts.length > 0 ? 1 : 0) + (movements.length > 0 ? 1 : 0)}
          </div>
          <p className="summary-description">Relatórios disponíveis</p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      {error && <div className="alert alert-danger">{error}</div>}
    </div>
  )
}

export default Reports
