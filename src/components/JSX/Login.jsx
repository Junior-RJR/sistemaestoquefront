"use client"

import { useState } from "react"
import apiService from "../../services/api"
import "../CSS/Login.css"

const Login = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState("login")
  const [loginData, setLoginData] = useState({ username: "", password: "" })
  const [registerData, setRegisterData] = useState({ username: "", password: "" })
  const [forgotEmail, setForgotEmail] = useState("")
  const [resetData, setResetData] = useState({ token: "", newPassword: "" })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setMessage("")

    try {
      await apiService.login(loginData.username, loginData.password)
      setMessage("Login realizado com sucesso!")
      onLogin(loginData.username)
    } catch (err) {
      setError("Erro ao fazer login. Verifique suas credenciais.")
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setMessage("")

    try {
      await apiService.register(registerData.username, registerData.password)
      setMessage("Usuário criado com sucesso! Faça login para continuar.")
      setRegisterData({ username: "", password: "" })
    } catch (err) {
      setError("Erro ao criar usuário. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setMessage("")

    try {
      await apiService.forgotPassword(forgotEmail)
      setMessage("E-mail de recuperação enviado!")
      setForgotEmail("")
    } catch (err) {
      setError("Erro ao enviar e-mail de recuperação.")
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setMessage("")

    try {
      await apiService.resetPassword(resetData.token, resetData.newPassword)
      setMessage("Senha redefinida com sucesso!")
      setResetData({ token: "", newPassword: "" })
    } catch (err) {
      setError("Token inválido ou expirado.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>RJR Estoque</h1>
          <p>Sistema de Gestão de Estoque</p>
        </div>

        <div className="tabs">
          <button className={`tab ${activeTab === "login" ? "active" : ""}`} onClick={() => setActiveTab("login")}>
            Login
          </button>
          <button
            className={`tab ${activeTab === "register" ? "active" : ""}`}
            onClick={() => setActiveTab("register")}
          >
            Cadastro
          </button>
        </div>

        {activeTab === "login" && (
          <div className="tab-content">
            <form onSubmit={handleLogin} className="form">
              <div className="form-group">
                <label htmlFor="username">Usuário</label>
                <input
                  id="username"
                  type="text"
                  value={loginData.username}
                  onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Senha</label>
                <input
                  id="password"
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </form>

            <div className="forgot-password-section">
              <h3>Esqueceu a senha?</h3>
              <form onSubmit={handleForgotPassword} className="form">
                <input
                  type="email"
                  placeholder="Digite seu e-mail"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-outline" disabled={loading}>
                  Enviar e-mail de recuperação
                </button>
              </form>

              <form onSubmit={handleResetPassword} className="form">
                <input
                  type="text"
                  placeholder="Token de recuperação"
                  value={resetData.token}
                  onChange={(e) => setResetData({ ...resetData, token: e.target.value })}
                />
                <input
                  type="password"
                  placeholder="Nova senha"
                  value={resetData.newPassword}
                  onChange={(e) => setResetData({ ...resetData, newPassword: e.target.value })}
                />
                <button type="submit" className="btn btn-outline" disabled={loading}>
                  Redefinir senha
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === "register" && (
          <div className="tab-content">
            <form onSubmit={handleRegister} className="form">
              <div className="form-group">
                <label htmlFor="reg-username">Usuário</label>
                <input
                  id="reg-username"
                  type="text"
                  value={registerData.username}
                  onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="reg-password">Senha</label>
                <input
                  id="reg-password"
                  type="password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Criando..." : "Criar Conta"}
              </button>
            </form>
          </div>
        )}

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}
      </div>
    </div>
  )
}

export default Login
