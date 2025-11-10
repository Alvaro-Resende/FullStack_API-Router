"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { logout } from "../../../utils/auth";

export default function Cabecalho2() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [celular, setCelular] = useState("");
  const [senha, setSenha] = useState("");
  const [open, setOpen] = useState(false);
  const [urlPreview, setUrlPreview] = useState("");
  const [urlFoto, setUrlFoto] = useState("");
  const fileFotoRef = useRef(null);

  const dominio = process.env.NEXT_PUBLIC_API_URL;

  const router = useRouter();

  async function uploadParaVercel(arquivo, pasta, nome) {
    const formData = new FormData();
    formData.append("file", arquivo);
    formData.append("pasta", pasta);
    formData.append("nomeArquivo", nome);

    try {
      const resposta = await fetch(`${dominio}/api/uploadimagem`, {
        method: "POST",
        body: formData,
      });

      const { url } = await resposta.json();
      setUrlFoto(url);
      return url;
    } catch (error) {
      console.log("Erro no upload:", error);
      return null;
    }
  }

  const FotoTrocada = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUrlPreview(URL.createObjectURL(file));
  };

  async function handleAddUser() {
    try {
      let imagemFinal = "";

      if (fileFotoRef.current?.files?.length > 0) {
        const arquivo = fileFotoRef.current.files[0];
        const nomeArquivo = `user_${Date.now()}`;
        imagemFinal = await uploadParaVercel(arquivo, "users", nomeArquivo);
      }

      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome,
          email,
          celular,
          senha,
          urlImagem: imagemFinal,
        }),
      });

      if (!response.ok) throw new Error("Erro ao adicionar usuário");

      alert("Usuário adicionado com sucesso!");
      window.location.reload();
    } catch (error) {
      console.error("Erro:", error);
      alert("Erro ao adicionar usuário");
    }
  }

  return (
    <div className="bg-blue-700 w-full flex justify-between items-center gap-5 p-2 border-b-2 border-orange-600">
      <div className="flex items-center gap-5">
        <div className="flex justify-center items-center gap-3 ">
          <img
            src="https://logodownload.org/wp-content/uploads/2014/10/senac-logo-0.png"
            alt="Logo do site"
            className="h-[70px] w-[80px] bg-white rounded"
          />
        </div>

        <button
          onClick={() => router.push("/posts")}
          className="w-[180px] h-[48px] flex items-center justify-center rounded bg-white text-orange-600 transform text-xl transition hover:scale-105 sm:hover:scale-110 hover:text-2xl"
        >
          <span className="flex justify-center items-center text-xl font-bold">
            Início
          </span>
        </button>

        <button
          onClick={() => setOpen(true)}
          className="w-[180px] h-[48px] flex items-center justify-center rounded bg-white text-orange-600 transform text-xl transition hover:scale-105 sm:hover:scale-110 hover:text-2xl"
        >
          <span className="flex justify-center items-center text-xl font-bold">
            Adicionar Usuário
          </span>
        </button>
      </div>

      <button
        onClick={() => logout(router)}
        className="w-[60px] h-[48px] flex items-center justify-center rounded font-semibold bg-red-600 italic text-white transform transition hover:scale-105 sm:hover:scale-110"
      >
        Sair
      </button>

      {open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-gray-800 text-white p-6 rounded-lg border-2 border-white">
            <h2 className="text-2xl mb-4 text-orange-600">Adicionar Usuário</h2>

            {/* IMAGEM */}
            <div className="flex items-center justify-center w-full mb-5">
              <div
                className="w-28 h-28 bg-white rounded-full text-center border border-dashed flex items-center justify-center text-orange-500 cursor-pointer"
                onClick={() => fileFotoRef.current.click()}
              >
                {urlPreview ? (
                  <img
                    src={urlPreview}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  "Clique para adicionar foto"
                )}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  ref={fileFotoRef}
                  onChange={FotoTrocada}
                />
              </div>
            </div>
            {/* Formulário */}
            <div className="flex gap-4">
              <div className="flex flex-col gap-2 flex-1">
                <input
                  type="text"
                  placeholder="Nome:"
                  onChange={(e) => setNome(e.target.value)}
                  className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                />
                <input
                  type="text"
                  placeholder="E-mail:"
                  onChange={(e) => setEmail(e.target.value)}
                  className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                />
                <input
                  type="text"
                  placeholder="Senha:"
                  onChange={(e) => setSenha(e.target.value)}
                  className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                />
                <input
                  type="text"
                  placeholder="Celular:"
                  onChange={(e) => setCelular(e.target.value)}
                  className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                />

                <div className="flex gap-4 justify-end mt-2">
                  <button
                    className="bg-green-600 px-4 py-2 rounded ransition hover:scale-115"
                    onClick={handleAddUser}
                  >
                    Adicionar
                  </button>
                  <button
                    className="bg-red-600 px-4 py-2 rounded ransition hover:scale-115"
                    onClick={() => setOpen(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
