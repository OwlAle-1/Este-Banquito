import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./dashboard.css";

export default function Dashboard() {
  const [monto, setMonto] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Datos del usuario
  const [balance, setBalance] = useState(0);
  const [nombre, setNombre] = useState("");
  const [numeroId, setNumeroId] = useState("");
  const [ciudad, setCiudad] = useState("");

  const [loading, setLoading] = useState(true);

  // Transferencias
  const [usuarioDestino, setUsuarioDestino] = useState("");
  const [montoTransfer, setMontoTransfer] = useState("");

  const navigate = useNavigate();

  const usuarioIdString = localStorage.getItem("usuarioId");
  const usuarioId = usuarioIdString ? parseInt(usuarioIdString) : null;

  if (!usuarioId) {
    return (
      <div className="dashboard-container">
        <p>Usuario no válido. Por favor inicia sesión.</p>
      </div>
    );
  }

  // Obtener datos del usuario
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch(`http://localhost:3001/api/usuarios/${usuarioId}`);
        const data = await res.json();

        const user = Array.isArray(data) ? data[0] : data;

        setBalance(Number(user.balance || 0));
        setNombre(user.nombre || "");
        setNumeroId(user.numeroId || "");
        setCiudad(user.ciudad || "");
      } catch (error) {
        setMensaje("No se pudo obtener los datos del usuario.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [usuarioId]);

  // Solicitar o depositar
  const handleSolicitar = async (e) => {
    e.preventDefault();
    const montoNumber = parseFloat(monto);

    if (!montoNumber || montoNumber <= 0) {
      setMensaje("Por favor, ingresa un monto válido");
      return;
    }

    try {
      const res = await fetch("http://localhost:3001/api/prestamos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuarioId, monto: montoNumber }),
      });

      const data = await res.json();

      if (res.ok) {
        setMensaje(data.message);
        setBalance((b) => b + montoNumber);
        setMonto("");
      } else {
        setMensaje(data.message);
      }
    } catch (err) {
      setMensaje("Error al solicitar préstamo");
    }
  };

  // Transferencias
  const handleTransfer = async (e) => {
    e.preventDefault();

    const montoNum = parseFloat(montoTransfer);
    const destinoNum = parseInt(usuarioDestino);

    if (!montoNum || montoNum <= 0 || !destinoNum) {
      setMensaje("Ingresa datos válidos");
      return;
    }

    try {
      const res = await fetch("http://localhost:3001/api/transferencias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deUsuarioId: usuarioId,
          aUsuarioId: destinoNum,
          monto: montoNum,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMensaje(data.message);
        setBalance((prev) => prev - montoNum);
        setUsuarioDestino("");
        setMontoTransfer("");
      } else {
        setMensaje(data.message);
      }
    } catch (error) {
      setMensaje("Error en la transferencia");
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="dashboard-container">
        <p>Cargando datos...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Este-Banquito</h1>
        <p>Tu banca moderna y segura</p>
      </header>

      <div className="dashboard-content">
        {/* Tarjeta de información del usuario */}
        <div className="saldo-card">
          <h2>Información personal</h2>

          <p>{nombre}</p>
          <p><strong>CC.:</strong> {numeroId}</p>
          <p>{ciudad}</p>

          <h3 style={{ marginTop: "20px" }}>Saldo actual</h3>
          <p className="saldo-valor">${balance.toFixed(2)}</p>
        </div>

        {/* Préstamo / Depósito */}
        <div className="loan-card">
          <h2>Solicitar préstamo / Depositar</h2>
          <form onSubmit={handleSolicitar}>
            <input
              type="number"
              placeholder="Monto"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
            />
            <button type="submit">Enviar</button>
          </form>
        </div>

        {/* Transferencias */}
        <div className="transfer-card">
          <h2>Transferir saldo</h2>
          <form onSubmit={handleTransfer}>
            <input
              type="number"
              placeholder="ID receptor"
              value={usuarioDestino}
              onChange={(e) => setUsuarioDestino(e.target.value)}
            />
            <input
              type="number"
              placeholder="Monto"
              value={montoTransfer}
              onChange={(e) => setMontoTransfer(e.target.value)}
            />
            <button type="submit">Transferir</button>
          </form>
        </div>

        {/* Mensajes */}
        {mensaje && <p className="mensaje">{mensaje}</p>}
      </div>

      {/* Cerrar sesión */}
      <div style={{ width: "100%", textAlign: "center", marginTop: "40px" }}>
        <button
          onClick={() => navigate("/")}
          style={{
            backgroundColor: "#368cd6c9",
            color: "#fff",
            border: "none",
            padding: "10px 20px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
