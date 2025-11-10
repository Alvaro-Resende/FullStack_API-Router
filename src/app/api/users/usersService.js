import { prisma } from "../../../../lib/prisma";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";


export const userService = {
  //MÉTODO PARA PEGAR TODOS REGISTROS
  getAll: async () => {
    try {
      const users = await prisma.Blog_User.findMany({
        include: { posts: true }, // traz todos os posts
      });
      if (users) {
        console.log(users);
      }
      //retorna todos registros da tabela Blog_user
      return users;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Um teste para os possíveis erros de regras do Schema Prisma (único, tamanho etc)
        console.log(
          `ATENÇÃO: Erro do Prisma, pesquise o código com a IA: ${error.code}`
        );
        switch (error.code) {
          case "P2000":
            return `Valor muito longo para um campo. ${error.code}`;
          case "P2001":
            return "Registro não encontrado.";
          case "P2002":
            return `Já existe um registro com esse valor em um campo único (${error.meta.target}).`;
          case "P2003":
            return "Violação de chave estrangeira.";
          case "P2004":
            return "Erro em restrição de banco de dados.";
          case "P2025":
            return "Registro que você tentou atualizar/deletar não existe.";
          default:
            return `Erro Prisma GetAll ${error.code}`;
        }
      }

      // Fallback para qualquer outro erro inesperado
      return `Erro inesperado getALL ${error} `;
    } 
  },

  create: async (data) => {
    try {
      const senhaCriptografada = await bcrypt.hash(data.senha, 10);
      console.log(senhaCriptografada);
      const user = await prisma.Blog_User.create({
        data: {
          nome: data.nome,
          email: data.email,
          celular: data.celular,
          urlImagem: data.urlImagem || "",
          senha: senhaCriptografada,
        },
      });
      return user;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Um teste para os possíveis erros de regras do Schema Prisma (único, tamanho etc)
        console.log(
          `ATENÇÃO: Erro do Prisma, pesquise o código com a IA: ${error.code}`
        );
        switch (error.code) {
          case "P2000":
            return `Valor muito longo para um campo. ${error.code}`;
          case "P2001":
            return "Registro não encontrado.";
          case "P2002":
            return `Já existe um registro com esse valor em um campo único (${error.meta.target}).`;
          case "P2003":
            return "Violação de chave estrangeira.";
          case "P2004":
            return "Erro em restrição de banco de dados.";
          case "P2025":
            return "Registro que você tentou atualizar/deletar não existe.";
          default:
            return "Erro de banco não tratado.";
        }
      }

      // Fallback para qualquer outro erro inesperado
      return "Erro inesperado create";
    }
  },

  //método busca pelo ID
  getById: async (useId) => {
    console.log("Chegou esse ID no Service:", useId);
    const message = `ID que chegou no Service foi: ${useId}`;
    return message;
  },

  // MÉTODO PARA DELETAR pelo ID
  deleteById: async (useId) => {
    //deletando usando prisma
    //Sempre use o try-catch quando for ter interação com o Banco de Dados
    try {
      const messsage = `ID recebido ${useId}`;
      console.log(messsage);
      const userId = parseInt(useId);
      const deleteUser = await prisma.Blog_User.delete({
        where: {
          userId: userId, // ou o nome da PK na sua tabela
        },
      });
      return deleteUser;
    } catch (error) {
      //ajuda muito no DEBUG - Boa Prática usar isso
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Um teste para os possíveis erros de regras do Schema Prisma (único, tamanho etc)
        console.log(
          `ATENÇÃO: Erro do Prisma, pesquise o código com a IA: ${error.code}`
        );
        switch (error.code) {
          case "P2000":
            return `Valor muito longo para um campo. ${error.code}`;
          case "P2001":
            return "Registro não encontrado.";
          case "P2002":
            return `Já existe um registro com esse valor em um campo único (${error.meta.target}).`;
          case "P2003":
            return "Violação de chave estrangeira.";
          case "P2004":
            return "Erro em restrição de banco de dados.";
          case "P2025":
            return "Registro que você tentou atualizar/deletar não existe.";
          case !useId || useId === null:
            return "id não definido na requisição";
          default:
            return "Erro de banco não tratado.";
        }
      }

      // Fallback para qualquer outro erro inesperado
      return "Erro inesperado delById.";
    }
  },
};
