"use client"

import { useState, useEffect } from "react"
import apiService from "../../services/api"
import "../CSS/Inventory.css"

const Inventory = () => {
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [movementType, setMovementType] = useState("entrada")
  const [quantity, setQuantity] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    loadProducts()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = products.filter(
        (product) =>
          product.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.categoria?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredProducts(filtered)
    } else {
      setFilteredProducts(products)
    }
  }, [searchTerm, products])

  const loadProducts = async () => {
    try {
      const data = await apiService.getAllProducts()
      setProducts(data || [])
      setFilteredProducts(data || [])
    } catch (error) {
      setError("Erro ao carregar produtos")
      console.error("Erro ao carregar produtos:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleMovement = async (e) => {
    e.preventDefault()
    if (!selectedProduct || !quantity) return

    setLoading(true)
    setError("")
    setMessage("")

    try {
      const quantityNum = Number.parseInt(quantity)

      if (movementType === "entrada") {
        await apiService.addStock(selectedProduct.id, quantityNum)
        setMessage(`Entrada de ${quantityNum} unidades registrada com sucesso!`)
      } else {
        await apiService.removeStock(selectedProduct.id, quantityNum)
        setMessage(`Saída de ${quantityNum} unidades registrada com sucesso!`)
      }

      setIsDialogOpen(false)
      setSelectedProduct(null)
      setQuantity("")
      loadProducts()
    } catch (error) {
      if (error.message.includes("400")) {
        setError("Quantidade insuficiente em estoque para esta saída")
      } else {
        setError("Erro ao registrar movimentação")
      }
      console.error("Erro ao registrar movimentação:", error)
    } finally {
      setLoading(false)
    }
  }

  const openMovementDialog = (product, type) => {
    setSelectedProduct(product)
    setMovementType(type)
    setQuantity("")
    setIsDialogOpen(true)
  }

  const getStockStatus = (estoque, estoqueMinimo) => {
    if (estoque <= 0) return { label: "Sem estoque", className: "status-out", color: "red" }
    if (estoque <= estoqueMinimo) return { label: "Estoque baixo", className: "status-low", color: "yellow" }
    return { label: "Em estoque", className: "status-ok", color: "green" }
  }

  if (loading && products.length === 0) {
    return (
      <div className="inventory-container">
        <div className="loading-state">
          <div className="loading-bar"></div>
          <div className="loading-bar"></div>
          <div className="loading-bar large"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="inventory-container">
      <div className="inventory-header">
        <h1>Controle de Estoque</h1>
        <p>Gerencie entradas e saídas do estoque</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="card-header">
            <h3>Total de Produtos</h3>
            <span className="card-icon">📦</span>
          </div>
          <div className="card-content">
            <div className="card-value">{products.length}</div>
            <p>Produtos cadastrados</p>
          </div>
        </div>

        <div className="summary-card">
          <div className="card-header">
            <h3>Estoque Baixo</h3>
            <span className="card-icon">📉</span>
          </div>
          <div className="card-content">
            <div className="card-value red">{products.filter((p) => p.estoque <= p.estoqueMinimo).length}</div>
            <p>Produtos com estoque baixo</p>
          </div>
        </div>

        <div className="summary-card">
          <div className="card-header">
            <h3>Sem Estoque</h3>
            <span className="card-icon">❌</span>
          </div>
          <div className="card-content">
            <div className="card-value red">{products.filter((p) => p.estoque <= 0).length}</div>
            <p>Produtos sem estoque</p>
          </div>
        </div>
      </div>

      <div className="inventory-card">
        <div className="card-header">
          <h2>📊 Movimentação de Estoque</h2>
          <p>Registre entradas e saídas de produtos</p>
        </div>
        <div className="card-content">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button className="search-button">🔍</button>
          </div>

          <div className="table-container">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Estoque Atual</th>
                  <th>Estoque Mínimo</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="no-data">
                      Nenhum produto encontrado
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const stockStatus = getStockStatus(product.estoque, product.estoqueMinimo)
                    return (
                      <tr key={product.id}>
                        <td className="product-name">{product.nome}</td>
                        <td>{product.categoria}</td>
                        <td className={`stock-${stockStatus.color}`}>
                          <strong>{product.estoque}</strong>
                        </td>
                        <td>{product.estoqueMinimo}</td>
                        <td>
                          <span className={`status-badge ${stockStatus.className}`}>{stockStatus.label}</span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn btn-entrada" onClick={() => openMovementDialog(product, "entrada")}>
                              📈 Entrada
                            </button>
                            <button
                              className="btn btn-saida"
                              onClick={() => openMovementDialog(product, "saida")}
                              disabled={product.estoque <= 0}
                            >
                              📉 Saída
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Movement Dialog */}
      {isDialogOpen && (
        <div className="dialog-overlay" onClick={() => setIsDialogOpen(false)}>
          <div className="dialog-content" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>{movementType === "entrada" ? "Registrar Entrada" : "Registrar Saída"}</h3>
              <button className="dialog-close" onClick={() => setIsDialogOpen(false)}>
                ✕
              </button>
            </div>
            {selectedProduct && (
              <div className="dialog-info">
                <p>
                  <strong>Produto:</strong> {selectedProduct.nome}
                </p>
                <p>
                  <strong>Estoque atual:</strong> {selectedProduct.estoque} unidades
                </p>
              </div>
            )}
            <form onSubmit={handleMovement} className="dialog-form">
              <div className="form-group">
                <label htmlFor="movementType">Tipo de Movimentação</label>
                <select value={movementType} onChange={(e) => setMovementType(e.target.value)} className="form-select">
                  <option value="entrada">Entrada</option>
                  <option value="saida">Saída</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="quantity">Quantidade</label>
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Digite a quantidade"
                  className="form-input"
                  required
                />
              </div>
              <div className="dialog-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading || !quantity}>
                  {loading ? "Registrando..." : "Registrar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {message && <div className="alert alert-success">{message}</div>}

      {error && <div className="alert alert-error">{error}</div>}
    </div>
  )
}

export default Inventory
