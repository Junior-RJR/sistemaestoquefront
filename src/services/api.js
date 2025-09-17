const API_BASE_URL = "http://localhost:8080"

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // Handle 204 No Content responses
      if (response.status === 204) {
        return null
      }

      return await response.json()
    } catch (error) {
      console.error("API request failed:", error)
      throw error
    }
  }

  // Authentication routes
  async register(username, password) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    })
  }

  async login(username, password) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    })
  }

  async forgotPassword(email) {
    return this.request("/auth/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: email,
    })
  }

  async resetPassword(token, newPassword) {
    return this.request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword }),
    })
  }

  // Product management routes
  async getAllProducts() {
    return this.request("/produtos")
  }

  async getProductById(id) {
    return this.request(`/produtos/${id}`)
  }

  async createProduct(product) {
    return this.request("/produtos", {
      method: "POST",
      body: JSON.stringify(product),
    })
  }

  async updateProduct(id, product) {
    return this.request(`/produtos/${id}`, {
      method: "PUT",
      body: JSON.stringify(product),
    })
  }

  async deleteProduct(id) {
    return this.request(`/produtos/${id}`, {
      method: "DELETE",
    })
  }

  async searchProducts(termo) {
    return this.request(`/produtos/buscar?termo=${encodeURIComponent(termo)}`)
  }

  // Inventory control routes
  async addStock(produtoId, quantidade) {
    return this.request(`/api/estoque/entrada/${produtoId}`, {
      method: "POST",
      body: JSON.stringify({ quantidade }),
    })
  }

  async removeStock(produtoId, quantidade) {
    return this.request(`/api/estoque/saida/${produtoId}`, {
      method: "POST",
      body: JSON.stringify({ quantidade }),
    })
  }

  // Supplier management routes
  async getAllSuppliers() {
    return this.request("/api/fornecedores")
  }

  async getSupplierById(id) {
    return this.request(`/api/fornecedores/${id}`)
  }

  async createSupplier(supplier) {
    return this.request("/api/fornecedores", {
      method: "POST",
      body: JSON.stringify(supplier),
    })
  }

  async updateSupplier(id, supplier) {
    return this.request(`/api/fornecedores/${id}`, {
      method: "PUT",
      body: JSON.stringify(supplier),
    })
  }

  async deleteSupplier(id) {
    return this.request(`/api/fornecedores/${id}`, {
      method: "DELETE",
    })
  }

  // Quote management routes
  async getAllQuotes() {
    return this.request("/api/cotacoes")
  }

  async createQuote(produtoId, fornecedorId, preco) {
    return this.request(`/api/cotacoes?produtoId=${produtoId}&fornecedorId=${fornecedorId}&preco=${preco}`, {
      method: "POST",
    })
  }

  // Reports routes
  async getLowStockReport(estoqueMinimo) {
    return this.request(`/api/relatorios/baixo-estoque?estoqueMinimo=${estoqueMinimo}`)
  }

  async getMovementReport(dataInicio, dataFim) {
    return this.request(`/api/relatorios/movimentacoes?dataInicio=${dataInicio}&dataFim=${dataFim}`)
  }
}

export default new ApiService()
