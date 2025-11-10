"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { logout } from "../../../utils/auth";
import axios from "axios";

export default function Cabecalho() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  // CAMPOS DO FORMULÁRIO
  const [descricao, setDescricao] = useState("");
  const [dia, setDia] = useState("");
  const [hora, setHora] = useState("");
  const [categoria, setCategoria] = useState("");
  const [userId, setUserId] = useState("");
  const [users, setUsers] = useState([]);

  // UPLOAD
  const dominio = process.env.NEXT_PUBLIC_API_URL;
  const [urlPreview, setUrlPreview] = useState("");
  const [urlFoto, setUrlFoto] = useState("");
  const fileFotoRef = useRef(null);

  // FUNÇÃO DE UPLOAD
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
      console.log("URL recebida da vercel: ", url);
      setUrlFoto(url);
      return url;
    } catch (error) {
      console.log("Erro no upload: ", error);
      return null;
    }
  }

  // FOTO TROCADA
  const FotoTrocada = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUrlPreview(URL.createObjectURL(file));
    console.log(`Foto escolhida foi: ${file.name}`);
  };

  // =====================================================
  // LISTAR USUÁRIOS QUANDO ABRIR O MODAL
  useEffect(() => {
    if (open) {
      axios
        .get(`${dominio}/api/users`)
        .then((res) => setUsers(res.data))
        .catch((err) => console.error("Erro ao buscar usuários", err));
    }
  }, [open, dominio]);

  // SALVAR POST (com upload de imagem)
  // =====================================================
  const handleAddPost = async () => {
    if (!descricao || !dia || !hora || !categoria || !userId) {
      alert("Preencha todos os campos!");
      return;
    }

    let imagemUrlFinal = ""; // variável temporária

    // Faz o upload da imagem antes de salvar o post
    if (fileFotoRef.current?.files?.length > 0) {
      const arquivoFoto = fileFotoRef.current.files[0];
      const nomeArquivo = `post_${Date.now()}`;
      imagemUrlFinal = await uploadParaVercel(
        arquivoFoto,
        "posts",
        nomeArquivo
      ); // 👈 pega o retorno direto
    }

    console.log("URL final enviada ao banco:", imagemUrlFinal);

    try {
      await axios.post(`${dominio}/api/posts`, {
        descricao,
        dia,
        hora,
        status: false,
        categoria,
        userId: parseInt(userId),
        urlImagem: imagemUrlFinal, // 👈 usa a variável direta, não o estado
      });

      alert("Post criado com sucesso!");
      setOpen(false);
      window.location.reload();
    } catch (err) {
      console.error("Erro ao criar post", err);
      alert("Erro ao criar post");
    }
  };

  // =====================================================
  // JSX
  // =====================================================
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
          onClick={() => setOpen(true)}
          className="w-[180px] h-[48px] flex items-center justify-center rounded bg-white text-orange-600 transform text-xl transition hover:scale-105 sm:hover:scale-110 hover:text-2xl"
        >
          <span className="flex justify-center items-center text-xl font-bold">
            Adicionar Post
          </span>
        </button>

        <button
          onClick={() => router.push("/usuarios")}
          className="w-[180px] h-[48px] flex items-center justify-center rounded bg-white text-orange-600 transform text-xl transition hover:scale-105 sm:hover:scale-110 hover:text-2xl"
        >
          <span className="flex justify-center items-center text-xl font-bold">
            Usuários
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
          <div className="bg-[#121212] text-white p-6 rounded-lg border-2 border-white">
            <h2 className="text-2xl mb-4 text-orange-600">Adicionar Post</h2>

            {/* Formulário */}
            <div className="flex gap-4">
              {/* Campo de imagem */}
              <div
                className="w-[250px] h-[300px] bg-white border border-dashed flex items-center justify-center text-orange-500 text-center font-semibold cursor-pointer"
                onClick={() => fileFotoRef.current.click()}
              >
                {urlPreview ? (
                  <img
                    src={urlPreview}
                    alt="Preview"
                    className="w-full h-full object-cover rounded"
                  />
                ) : (
                  "Clique aqui para adicionar imagem"
                )}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileFotoRef}
                  onChange={FotoTrocada}
                  className="hidden"
                />
              </div>

              {/* Campos de texto */}
              <div className="flex flex-col gap-2 flex-1">
                <input
                  type="text"
                  placeholder="Descrição"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                />
                <input
                  type="date"
                  value={dia}
                  onChange={(e) => setDia(e.target.value)}
                  className="p-2 rounded bg-white text-orange-600 outline-none"
                />
                <input
                  type="time"
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  className="p-2 rounded bg-white text-orange-600 outline-none"
                />
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="p-2 rounded bg-white text-orange-600 outline-none"
                >
                  <option value="">Selecione a Categoria</option>
                  <option>Trabalho</option>
                  <option>Estudos</option>
                  <option>Lazer</option>
                  <option>Pessoal</option>
                  <option>Outro</option>
                </select>

                <select
                  className="p-2 rounded bg-white text-orange-600 outline-none"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                >
                  <option value="">Selecione o Usuário</option>
                  {users.map((user) => (
                    <option key={user.userId} value={user.userId}>
                      {user.nome} (ID: {user.userId})
                    </option>
                  ))}
                </select>

                <div className="flex gap-4 justify-end mt-2">
                  <button
                    className="bg-green-600 px-4 py-2 rounded transition hover:scale-110"
                    onClick={handleAddPost}
                  >
                    Postar
                  </button>
                  <button
                    className="bg-red-600 px-4 py-2 rounded transition hover:scale-110"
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
