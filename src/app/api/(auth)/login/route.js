import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { gerarToken } from "../../../../../utils/auth";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    // Lê o body de forma segura
    let body = {};
    try {
      body = await req.json();
    } catch (err) {
      return NextResponse.json(
        { erro: "Body vazio ou inválido" },
        { status: 400 }
      );
    }

    const { email, senha } = body;

    if (!email || !senha) {
      return NextResponse.json(
        { erro: "Email e senha são obrigatórios." },
        { status: 400 }
      );
    }

    console.log("Tentativa de login:", email);

    // Buscar usuário no banco pelo email
    const usuario = await prisma.Blog_User.findUnique({
      where: { email },
    });

    if (!usuario) {
      console.log("Usuário não encontrado no banco:", email);
      return NextResponse.json({ erro: "Usuário não encontrado!" }, { status: 200 });
    }

    // Verificar senha usando bcrypt
    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      return NextResponse.json(
        { erro: "Senha inválida" },
        { status: 200 }
      );
    }

    // Gerar token JWT
    const token = gerarToken({
      iduserId: usuario.userId,
      nome: usuario.nome,
      email: usuario.email,
      celular: usuario.celular,
    });

    console.log("Login realizado com sucesso:", usuario.email);

    // Cria a resposta JSON
    const response = NextResponse.json({ mensagem: "Autenticado", token });

    // Define o cookie do token JWT
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("Erro interno no login:", err);
    return NextResponse.json(
      { erro: "Erro interno no servidor" },
      { status: 500 }
    );
  }
}
