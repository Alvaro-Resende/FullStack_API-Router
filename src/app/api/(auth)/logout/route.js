import { NextResponse } from "next/server";

// Endpoint POST: remove o cookie de autenticação
export async function POST() {
  // Cria resposta com mensagem de logout
  const response = NextResponse.json({ mensagem: "Logout realizado com sucesso!" });

  // Remove o cookie "token"
  response.cookies.set("token", "", {
    httpOnly: true,
    expires: new Date(0), // faz expirar imediatamente
    path: "/",
  });
  console.log("*********************************************************");
  console.log("Logout realizado, cookie removido.");
  console.log("Usuário desautenticado com sucesso.");
  console.log(response)
  console.log("*********************************************************");
  return response;
}