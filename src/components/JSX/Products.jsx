"use client"

import { useState, useEffect } from "react"
import "../CSS/Products.css"
import apiService from "../../services/api"

const Products = () => {
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    nome: "",
    categoria: "",
    preco: "",
    estoque: "",
    descricao: "",
  })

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

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setFilteredProducts(products)
      return
    }

    try {
      const results = await apiService.searchProducts(searchTerm)
      setFilteredProducts(results || [])
    } catch (error) {
      console.error("Erro na busca:", error)
      // Fallback para busca local
      const filtered = products.filter(
        (product) =>
          product.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.categoria?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredProducts(filtered)
    }
  }

  const resetForm = () => {
    setFormData({
      nome: "",
      categoria: "",
      preco: "",
      estoque: "",
      descricao: "",
    })
    setEditingProduct(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setMessage("")

    try {
      const productData = {
        ...formData,
        preco: Number.parseFloat(formData.preco),
        estoque: Number.parseInt(formData.estoque),
      }

      if (editingProduct) {
        await apiService.updateProduct(editingProduct.id, productData)
        setMessage("Produto atualizado com sucesso!")
      } else {
        await apiService.createProduct(productData)
        setMessage("Produto criado com sucesso!")
      }

      setIsModalOpen(false)
      resetForm()
      loadProducts()
    } catch (error) {
      setError("Erro ao salvar produto")
      console.error("Erro ao salvar produto:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (product) => {
    try {
      setLoading(true)
      // Busca os dados atualizados do produto na API
      const updatedProduct = await apiService.getProductById(product.id)

      setEditingProduct(updatedProduct)
      setFormData({
        nome: updatedProduct.nome || "",
        categoria: updatedProduct.categoria || "",
        preco: updatedProduct.preco?.toString() || "",
        estoque: updatedProduct.estoque?.toString() || "",
        descricao: updatedProduct.descricao || "",
      })
      setIsModalOpen(true)
    } catch (error) {
      setError("Erro ao carregar dados do produto")
      console.error("Erro ao carregar produto:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este produto?")) return

    try {
      await apiService.deleteProduct(id)
      setMessage("Produto excluído com sucesso!")
      loadProducts()
    } catch (error) {
      setError("Erro ao excluir produto")
      console.error("Erro ao excluir produto:", error)
    }
  }

  const getStockStatus = (estoque) => {
    if (estoque <= 0) return { label: "Sem estoque", className: "badge-danger" }
    if (estoque <= 5) return { label: "Estoque baixo", className: "badge-warning" }
    return { label: "Em estoque", className: "badge-success" }
  }

  if (loading && products.length === 0) {
    return (
      <div className="products-container">
        <div className="loading-skeleton">
          <div className="skeleton-header"></div>
          <div className="skeleton-search"></div>
          <div className="skeleton-table"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="products-container">
      <div className="products-header">
        <div className="header-content">
          <h1>Produtos</h1>
          <p>Gerencie seu catálogo de produtos</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm()
            setIsModalOpen(true)
          }}
        >
          <span className="icon">+</span>
          Novo Produto
        </button>
      </div>

      <div className="products-card">
        <div className="card-header">
          <h2>
            <span className="icon">📦</span>
            Lista de Produtos
          </h2>
          <p>{filteredProducts.length} produto(s) encontrado(s)</p>
        </div>

        <div className="card-content">
          <div className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder="Buscar produtos por nome ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            />
            <button className="btn btn-outline" onClick={handleSearch}>
              <span className="icon">🔍</span>
            </button>
          </div>

          <div className="table-container">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Categoria</th>
                  <th>Preço</th>
                  <th>Estoque</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      Nenhum produto encontrado
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const stockStatus = getStockStatus(product.estoque)
                    return (
                      <tr key={product.id}>
                        <td className="product-name">{product.nome}</td>
                        <td>{product.categoria}</td>
                        <td>R$ {product.preco?.toFixed(2)}</td>
                        <td>{product.estoque}</td>
                        <td>
                          <span className={`badge ${stockStatus.className}`}>{stockStatus.label}</span>
                        </td>
                        <td>
                          <div className="actions">
                            <button className="btn btn-sm btn-outline" onClick={() => handleEdit(product)}>
                              ✏️
                            </button>
                            <button
                              className="btn btn-sm btn-outline btn-danger"
                              onClick={() => handleDelete(product.id)}
                            >
                              🗑️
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

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingProduct ? "Editar Produto" : "Novo Produto"}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="nome">Nome</label>
                <input
                  id="nome"
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="categoria">Categoria</label>
                <input
                  id="categoria"
                  type="text"
                  value={formData.categoria}
                  onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="preco">Preço</label>
                  <input
                    id="preco"
                    type="number"
                    step="0.01"
                    value={formData.preco}
                    onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="estoque">Estoque</label>
                  <input
                    id="estoque"
                    type="number"
                    min="0"
                    value={formData.estoque}
                    onChange={(e) => setFormData({ ...formData, estoque: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="descricao">Descrição</label>
                <input
                  id="descricao"
                  type="text"
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Salvando..." : editingProduct ? "Atualizar" : "Criar"}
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

export default Products
