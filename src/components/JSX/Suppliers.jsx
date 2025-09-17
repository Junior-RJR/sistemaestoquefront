"use client"

import { useState, useEffect } from "react"
import apiService from "../../services/api"
import "../CSS/Suppliers.css"

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([])
  const [filteredSuppliers, setFilteredSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    endereco: "",
    cnpj: "",
    contato: "",
  })

  useEffect(() => {
    loadSuppliers()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = suppliers.filter(
        (supplier) =>
          supplier.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          supplier.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          supplier.cnpj?.includes(searchTerm),
      )
      setFilteredSuppliers(filtered)
    } else {
      setFilteredSuppliers(suppliers)
    }
  }, [searchTerm, suppliers])

  const loadSuppliers = async () => {
    try {
      const data = await apiService.getAllSuppliers()
      setSuppliers(data || [])
      setFilteredSuppliers(data || [])
    } catch (error) {
      setError("Erro ao carregar fornecedores")
      console.error("Erro ao carregar fornecedores:", error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      nome: "",
      email: "",
      telefone: "",
      endereco: "",
      cnpj: "",
      contato: "",
    })
    setEditingSupplier(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setMessage("")

    try {
      if (editingSupplier) {
        await apiService.updateSupplier(editingSupplier.id, formData)
        setMessage("Fornecedor atualizado com sucesso!")
      } else {
        await apiService.createSupplier(formData)
        setMessage("Fornecedor criado com sucesso!")
      }

      setIsModalOpen(false)
      resetForm()
      loadSuppliers()
    } catch (error) {
      setError("Erro ao salvar fornecedor")
      console.error("Erro ao salvar fornecedor:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier)
    setFormData({
      nome: supplier.nome || "",
      email: supplier.email || "",
      telefone: supplier.telefone || "",
      endereco: supplier.endereco || "",
      cnpj: supplier.cnpj || "",
      contato: supplier.contato || "",
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este fornecedor?")) return

    try {
      await apiService.deleteSupplier(id)
      setMessage("Fornecedor excluído com sucesso!")
      loadSuppliers()
    } catch (error) {
      setError("Erro ao excluir fornecedor")
      console.error("Erro ao excluir fornecedor:", error)
    }
  }

  const formatCNPJ = (cnpj) => {
    if (!cnpj) return ""
    return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5")
  }

  const formatPhone = (phone) => {
    if (!phone) return ""
    return phone.replace(/(\d{2})(\d{4,5})(\d{4})/, "($1) $2-$3")
  }

  if (loading && suppliers.length === 0) {
    return (
      <div className="suppliers-loading">
        <div className="loading-spinner">Carregando fornecedores...</div>
      </div>
    )
  }

  return (
    <div className="suppliers-container">
      <div className="suppliers-header">
        <div>
          <h1>Fornecedores</h1>
          <p>Gerencie seus fornecedores</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm()
            setIsModalOpen(true)
          }}
        >
          + Novo Fornecedor
        </button>
      </div>

      <div className="suppliers-card">
        <div className="card-header">
          <h2>Lista de Fornecedores</h2>
          <p>{filteredSuppliers.length} fornecedor(es) encontrado(s)</p>
        </div>

        <div className="card-content">
          <div className="search-container">
            <input
              type="text"
              placeholder="Buscar fornecedores por nome, e-mail ou CNPJ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button className="btn btn-outline">🔍</button>
          </div>

          <div className="table-container">
            <table className="suppliers-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CNPJ</th>
                  <th>Contato</th>
                  <th>E-mail</th>
                  <th>Telefone</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="no-data">
                      Nenhum fornecedor encontrado
                    </td>
                  </tr>
                ) : (
                  filteredSuppliers.map((supplier) => (
                    <tr key={supplier.id}>
                      <td className="font-medium">{supplier.nome}</td>
                      <td>{formatCNPJ(supplier.cnpj)}</td>
                      <td>{supplier.contato}</td>
                      <td>{supplier.email}</td>
                      <td>{formatPhone(supplier.telefone)}</td>
                      <td>
                        <div className="actions">
                          <button className="btn btn-sm btn-outline" onClick={() => handleEdit(supplier)}>
                            ✏️
                          </button>
                          <button
                            className="btn btn-sm btn-outline btn-danger"
                            onClick={() => handleDelete(supplier.id)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Supplier Cards Grid */}
      {filteredSuppliers.length > 0 && (
        <div className="suppliers-grid">
          {filteredSuppliers.slice(0, 6).map((supplier) => (
            <div key={supplier.id} className="supplier-card">
              <div className="supplier-card-header">
                <h3>{supplier.nome}</h3>
                {supplier.cnpj && <p>{formatCNPJ(supplier.cnpj)}</p>}
              </div>
              <div className="supplier-card-content">
                {supplier.contato && (
                  <div className="supplier-info">
                    <span>👤 {supplier.contato}</span>
                  </div>
                )}
                {supplier.email && (
                  <div className="supplier-info">
                    <span>📧 {supplier.email}</span>
                  </div>
                )}
                {supplier.telefone && (
                  <div className="supplier-info">
                    <span>📞 {formatPhone(supplier.telefone)}</span>
                  </div>
                )}
                {supplier.endereco && (
                  <div className="supplier-info">
                    <span>📍 {supplier.endereco}</span>
                  </div>
                )}
                <div className="supplier-actions">
                  <button className="btn btn-sm btn-outline" onClick={() => handleEdit(supplier)}>
                    ✏️
                  </button>
                  <button className="btn btn-sm btn-outline btn-danger" onClick={() => handleDelete(supplier.id)}>
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingSupplier ? "Editar Fornecedor" : "Novo Fornecedor"}</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="nome">Nome da Empresa</label>
                <input
                  id="nome"
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="cnpj">CNPJ</label>
                <input
                  id="cnpj"
                  type="text"
                  value={formData.cnpj}
                  onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                  placeholder="00.000.000/0000-00"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">E-mail</label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="telefone">Telefone</label>
                <input
                  id="telefone"
                  type="text"
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contato">Pessoa de Contato</label>
                <input
                  id="contato"
                  type="text"
                  value={formData.contato}
                  onChange={(e) => setFormData({ ...formData, contato: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="endereco">Endereço</label>
                <input
                  id="endereco"
                  type="text"
                  value={formData.endereco}
                  onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Salvando..." : editingSupplier ? "Atualizar" : "Criar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Messages */}
      {message && <div className="alert alert-success">{message}</div>}

      {error && <div className="alert alert-error">{error}</div>}
    </div>
  )
}

export default Suppliers
