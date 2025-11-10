import { NextResponse } from "next/server";
import { verificarToken } from "../../../../../utils/auth"; // ou "@/utils/verifyToken" se for esse

// Endpoint GET: verifica se o token é válido
export async function GET(req) {
  // Pega os cookies enviados pelo navegador
  const token = req.cookies.get("token")?.value;

  // Se não houver token, retorna erro
  if (!token) {
    return NextResponse.json(
      { erro: "Token não encontrado!" },
      { status: 401 }
    );
  }

  // Verifica se o token é válido
  const usuario = verificarToken(token);

  if (!usuario) {
    return NextResponse.json(
      { erro: "Token inválido ou expirado!" },
      { status: 401 }
    );
  }

  // Retorna os dados do usuário autenticado
  return NextResponse.json({
    mensagem: "Token válido",
    usuario,
  });
}
