import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { gerarToken } from "../../../../../utils/auth";

import bcrypt from "bcryptjs";

export async function POST(req) {
    const { email, senha } = await req.json();

    if (!email || !senha) {
        return NextResponse.json({ erro: "Email e senha são obrigatórios." }, { status: 400 });
    }
    console.log("*********************************************************");
    console.log("Tentativa de login para o email:", email);
    console.log("Tentativa de login para o senha:", senha);
    console.log("*********************************************************");


    // Buscar usuário no banco pelo email
    const usuario = await prisma.Blog_User.findUnique({
        where: { email: email },
    });
    //Debugando o Fluxo no Backend - Boa prática de desenvolvimento
    console.log("*********************************************************");
    console.log("Usuário Localizado com Sucesso :", usuario);
    console.log("*********************************************************");
    //Localizou o usuário?
    if (!usuario) {
        console.log("*********************************************************");
        console.log("Usuário não encontrado no BANCO DE DADOS para o email:", email);
        console.log("*********************************************************");
        return NextResponse.json({ erro: "Usuário não encontrado!" }, { status: 200 });
    }

    // Verificar senha usando bcrypt
    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
        return NextResponse.json({ erro: "Verifique a Senha!", mensagem: "Senha Errada" }, { status: 200 });
    }

    // Gerar token JWT
    const token = gerarToken({
        iduserId: usuario.userId,
        nome: usuario.nome,
        email: usuario.email,
        celular: usuario.celular,
    });
    console.log("*********************************************************");
    console.log("Login realizado com sucesso para o usuário:", usuario.email);
    console.log("Token Gerado:", token);
    console.log("*********************************************************");
    // Cria uma resposta HTTP no formato JSON com uma mensagem simples.
    // Essa resposta será enviada ao frontend informando que o usuário foi autenticado com sucesso.
    const response = NextResponse.json({ mensagem: "Autenticado" });

    // Define (cria) um cookie chamado "token" dentro da resposta.
    // Esse cookie vai armazenar o token JWT gerado na autenticação.
    response.cookies.set("token", token, {

        // Define que o cookie só pode ser acessado pelo servidor.
        // Isso impede que scripts do navegador (como document.cookie) consigam ler ou alterar o cookie.
        // Protege contra ataques de XSS (Cross-Site Scripting).
        httpOnly: true,

        // Define que o cookie só será enviado via HTTPS quando o ambiente for de produção.
        // Em ambiente de desenvolvimento (localhost), será enviado mesmo por HTTP.
        secure: process.env.NODE_ENV === "production",

        // Garante que o cookie só será enviado em requisições feitas do mesmo domínio.
        // Essa configuração ajuda a proteger contra ataques CSRF (Cross-Site Request Forgery).
        sameSite: "strict",

        // Define que o cookie será válido em todo o site (todas as rotas).
        // Se fosse, por exemplo, "/api", ele só seria enviado para rotas dentro de /api.
        path: "/"
    });

    // Retorna a resposta final para o navegador.
    // Nesse ponto, o cookie já está anexado e será armazenado automaticamente pelo navegador.
    // O cliente receberá o JSON { mensagem: "Autenticado" } e o cookie "token".
    return NextResponse.json({ 
        mensagem: "Autenticado", 
        token // <- enviar token aqui
      });

}
