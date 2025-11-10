import { NextResponse } from "next/server";
import { userService } from "../usersService";
import { prisma } from "../../../../../lib/prisma";
import bcrypt from "bcryptjs";

//EDITAR
// EDITAR USUÁRIO
export async function PUT(req, { params }) {
  try {
    const { id } = params;

    // Agora inclui urlImagem
    const { nome, email, celular, senha, urlImagem } = await req.json();

    // Objeto inicial com campos padrão
    const dataUpdate = { nome, email, celular };

    // Atualizar senha se existir
    if (senha && senha.trim() !== "") {
      dataUpdate.senha = await bcrypt.hash(senha, 10);
    }

    // Atualizar imagem se veio no body
    if (typeof urlImagem !== "undefined") {
      dataUpdate.urlImagem = urlImagem;
    }

    const user = await prisma.Blog_User.update({
      where: { userId: Number(id) },
      data: dataUpdate,
    });

    return NextResponse.json(user);
  } catch (error) {
    console.log("Erro ao atualizar usuário:", error);
    return NextResponse.json(
      { erro: "Erro ao atualizar usuário" },
      { status: 500 }
    );
  }
}

//DELETAR
// DELETE /api/users/:id
export async function DELETE(req, { params }) {
  try {
    console.log("Params recebidos:", params);
    // aguarda o params
    const resolvedParams = await params;
    //pega o id a ser deletado
    const id = resolvedParams.id;

    if (!id) {
      return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 });
    }

    const userId = parseInt(id);
    if (isNaN(userId)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const deletedUser = await userService.deleteById(userId);

    if (!deletedUser) {
      return NextResponse.json(
        { message: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Usuário deletado com sucesso",
      data: deletedUser,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
