"use client"

import { useState, useEffect } from "react"
import apiService from "../../services/api"
import "../CSS/Quotes.css"

const Quotes = () => {
  const [quotes, setQuotes] = useState([])
  const [products, setProducts] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    produtoId: "",
    fornecedorId: "",
    preco: "",
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [quotesData, productsData, suppliersData] = await Promise.all([
        apiService.getAllQuotes(),
        apiService.getAllProducts(),
        apiService.getAllSuppliers(),
      ])

      setQuotes(quotesData || [])
      setProducts(productsData || [])
      setSuppliers(suppliersData || [])
    } catch (error) {
      setError("Erro ao carregar dados")
      console.error("Erro ao carregar dados:", error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      produtoId: "",
      fornecedorId: "",
      preco: "",
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setMessage("")

    try {
      await apiService.createQuote(formData.produtoId, formData.fornecedorId, Number.parseFloat(formData.preco))

      setMessage("Cotação criada com sucesso!")
      setIsModalOpen(false)
      resetForm()
      loadData()
    } catch (error) {
      setError("Erro ao criar cotação")
      console.error("Erro ao criar cotação:", error)
    } finally {
      setLoading(false)
    }
  }

  const getProductName = (produtoId) => {
    const product = products.find((p) => p.id === produtoId)
    return product ? product.nome : "Produto não encontrado"
  }

  const getSupplierName = (fornecedorId) => {
    const supplier = suppliers.find((s) => s.id === fornecedorId)
    return supplier ? supplier.nome : "Fornecedor não encontrado"
  }

  if (loading && quotes.length === 0) {
    return (
      <div className="quotes-container">
        <div className="loading">Carregando cotações...</div>
      </div>
    )
  }

  return (
    <div className="quotes-container">
      <div className="quotes-header">
        <div>
          <h1>Cotações</h1>
          <p>Gerencie cotações de preços</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            resetForm()
            setIsModalOpen(true)
          }}
        >
          + Nova Cotação
        </button>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="card">
          <div className="card-header">
            <h3>Total de Cotações</h3>
          </div>
          <div className="card-content">
            <div className="card-value">{quotes.length}</div>
            <p>Cotações registradas</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Produtos Cotados</h3>
          </div>
          <div className="card-content">
            <div className="card-value">{new Set(quotes.map((q) => q.produtoId)).size}</div>
            <p>Produtos únicos</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Fornecedores Ativos</h3>
          </div>
          <div className="card-content">
            <div className="card-value">{new Set(quotes.map((q) => q.fornecedorId)).size}</div>
            <p>Fornecedores com cotações</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Lista de Cotações</h3>
          <p>{quotes.length} cotação(ões) registrada(s)</p>
        </div>
        <div className="card-content">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Fornecedor</th>
                  <th>Preço</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {quotes.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="no-data">
                      Nenhuma cotação encontrada
                    </td>
                  </tr>
                ) : (
                  quotes.map((quote, index) => (
                    <tr key={index}>
                      <td>{getProductName(quote.produtoId)}</td>
                      <td>{getSupplierName(quote.fornecedorId)}</td>
                      <td className="price">R$ {quote.preco?.toFixed(2)}</td>
                      <td>{quote.data ? new Date(quote.data).toLocaleDateString("pt-BR") : "N/A"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nova Cotação</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="produto">Produto</label>
                <select
                  id="produto"
                  value={formData.produtoId}
                  onChange={(e) => setFormData({ ...formData, produtoId: e.target.value })}
                  required
                >
                  <option value="">Selecione um produto</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id.toString()}>
                      {product.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="fornecedor">Fornecedor</label>
                <select
                  id="fornecedor"
                  value={formData.fornecedorId}
                  onChange={(e) => setFormData({ ...formData, fornecedorId: e.target.value })}
                  required
                >
                  <option value="">Selecione um fornecedor</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id.toString()}>
                      {supplier.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="preco">Preço</label>
                <input
                  id="preco"
                  type="number"
                  step="0.01"
                  value={formData.preco}
                  onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading || !formData.produtoId || !formData.fornecedorId}
                >
                  {loading ? "Criando..." : "Criar Cotação"}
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

export default Quotes
