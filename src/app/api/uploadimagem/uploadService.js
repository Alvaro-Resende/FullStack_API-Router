import sharp from "sharp";
import { put } from "@vercel/blob";
import momentoAtual from "../../../../lib/momento";

export async function uploadImage(buffer, filename) {
  // redimensiona e converte para jpeg
  const processedBuffer = await sharp(buffer)
    .resize(300, 300)
    .jpeg({ quality: 80 })
    .toBuffer();

  const pasta = "avatar";
  const nomebase = "fotoperfil";
  const blobName = `${pasta}/${momentoAtual()}-${nomebase}.jpg`;

  const blob = await put(blobName, processedBuffer, {
    access: "public",
    contentType: "image/jpeg",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });

  console.log("Imagem salva em:", blob.url);
  return { url: blob.url };
}
