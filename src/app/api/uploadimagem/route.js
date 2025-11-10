import { NextResponse } from "next/server";
import { uploadImage } from "./uploadService";

export const runtime = "nodejs"; // Necessário para a plataforma da Vercel

export const config = {
    api: {
      bodyParser: {
        sizeLimit: '10mb', // aumenta o limite para 10MB
      },
    },
  };
  
export async function POST(req) {
    try {
        const formData = await req.formData();
        //pegando o caminho (path) da imagem
        const file = formData.get("file");

        if (!file) {
            return NextResponse.json({ error: "Nenhum arquivo enviado" }, { status: 400 });
        }
        //guardando na memória do computador
        const buffer = Buffer.from(await file.arrayBuffer());
        //Fazendo o contato com o Service
        const result = await uploadImage(buffer, file.name);
        //Pegando o retorno 
        return NextResponse.json(result);

    } catch (error) {

        console.log("Erro no upload:", error);
        return NextResponse.json({ error: "Falha ao enviar imagem" }, { status: 500 });
    }
}
