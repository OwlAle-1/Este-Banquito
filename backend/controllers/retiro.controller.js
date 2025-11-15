import { getConnection } from "../database.js";

export const RetirarSaldo = async (req, res) => {
  let connection;

  try {
    const { UsuarioId, monto } = req.body;

    if (!UsuarioId || !monto || monto <= 0) {
      return res.status(400).json({ message: "Datos inválidos" });
    }

    connection = await getConnection();
    await connection.query("START TRANSACTION");

    // Verificar saldo
    const [rows] = await connection.query(
      "SELECT balance FROM usuarios WHERE numeroId = ? FOR UPDATE",
      [UsuarioId]
    );

    if (!rows.length) {
      await connection.query("ROLLBACK");
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    if (rows[0].balance < monto) {
      await connection.query("ROLLBACK");
      return res.status(400).json({ message: "Saldo insuficiente" });
    }

    // Descontar
    await connection.query(
      "UPDATE usuarios SET balance = balance - ? WHERE numeroId = ?",
      [monto, UsuarioId]
    );

    await connection.query("COMMIT");
    res.json({ message: `Retiro de $${monto} exitoso` });
  } catch (error) {
    console.error("Error al realizar retiro:", error);

    if (connection) {
      await connection.query("ROLLBACK"); // ← ahora sí la MISMA conexión
    }

    res.status(500).json({ message: "Error al procesar el retiro" });
  }
};
