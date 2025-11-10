import { NextResponse } from "next/server";
import { postsService } from "../postsService";
import { prisma } from "../../../../../lib/prisma";

export async function DELETE(req, { params }) {
  try {
    console.log("Params recebidos:", params);

    const id = params.id;

    if (!id) {
      return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 });
    }

    const postId = parseInt(id);
    if (isNaN(postId)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const deletedPost = await postsService.deleteById(postId);

    if (!deletedPost || deletedPost === "Registro que você tentou deletar não existe.") {
      return NextResponse.json({ message: "Post não encontrado" }, { status: 404 });
    }

    return NextResponse.json({ message: "Post deletado com sucesso", data: deletedPost });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const id = parseInt(params.id);
    const data = await req.json();

    const post = await prisma.Blog_Posts.update({
      where: { id },
      data: {
        descricao: data.descricao,
        dia: new Date(data.dia),
        hora: data.hora,
        categoria: data.categoria,
        urlImagem: data.urlImagem,
        userId: data.userId,
        edited_at: new Date(),
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error("Erro no PUT:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}