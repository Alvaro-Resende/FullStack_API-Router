import { prisma } from "../../../../lib/prisma";

export const postsService = {
    //MÉTODO PARA PEGAR TODOS REGISTROS0
    getAll: async () => {
        return prisma.Blog_Posts.findMany({
            include: { User: true },
        });
    },
    
    create: async (data) => {
        return prisma.Blog_Posts.create({
            data: {
                descricao: data.descricao,
                dia: new Date(data.dia),
                hora: data.hora,
                status: data.status ?? false,
                tituloPost: data.tituloPost,
                urlImagem: data.urlImagem,
                categoria: data.categoria,
                userId: data.userId, // relação obrigatória
            },
        });
    },

    deleteById: async (id) => {
        try {
          console.log(`ID recebido: ${id}`);
          const postId = parseInt(id);
      
          if (isNaN(postId)) {
            throw new Error("ID inválido");
          }
      
          const deletedPost = await prisma.Blog_Posts.delete({
            where: { id: postId },
          });
      
          return deletedPost;
        } catch (error) {
          console.error("Erro ao deletar post:", error);
      
          if (error.code === "P2025") {
            return "Registro que você tentou deletar não existe.";
          }
      
          return "Erro inesperado ao deletar post.";
        } 
      },    
}