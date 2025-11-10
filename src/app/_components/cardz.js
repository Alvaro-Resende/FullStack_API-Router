"use client";
import { useEffect, useState, useRef } from "react";
import axios from "axios";

export default function Cardz() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);

  const dominio = process.env.NEXT_PUBLIC_API_URL;
  const [open, setOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState(null);
  const [descricao, setDescricao] = useState("");
  const [dia, setDia] = useState("");
  const [hora, setHora] = useState("");
  const [categoria, setCategoria] = useState("");
  const [userId, setUserId] = useState("");
  const [urlPreview, setUrlPreview] = useState("");
  const fileFotoRef = useRef(null);
  const [urlFoto, setUrlFoto] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  //Deletar
  const deletePost = async (e) => {
    const id = e.target.dataset.id;

    if (!id) {
      alert("Favor fornecer um ID válido");
      return;
    }

    if (!confirm("Tem certeza que deseja excluir esta Atividade?")) return;
    setLoading(true);

    try {
      const endpoint = `/api/posts/${id}`;
      console.log("Deletando:", endpoint);

      const response = await axios.delete(endpoint);

      if (response.data.error) {
        alert(`Erro: ${response.data.error}`);
      } else {
        alert("Post deletado com sucesso!");
        setPosts((prevPosts) => prevPosts.filter((u) => u.id !== Number(id)));
      }
    } catch (err) {
      console.error("Erro ao deletar post", err);
      alert("Erro ao deletar post");
    } finally {
      setLoading(false);
    }
  };

  //Buscar Posts e usuários
  useEffect(() => {
    const fetchData = async () => {
      const [postsRes, usersRes] = await Promise.all([
        axios.get("/api/posts"),
        axios.get("/api/users"),
      ]);
      setPosts(postsRes.data);
      setUsers(usersRes.data);
    };
    fetchData();
  }, []);

  // Abrir modal e preencher com dados do post
  const handleEditPost = (post) => {
    setEditingPostId(post.id);
    setDescricao(post.descricao);
    setDia(post.dia?.split("T")[0] || "");
    setHora(post.hora || "");
    setCategoria(post.categoria || "");
    setUserId(post.userId || "");
    setUrlPreview(post.urlImagem || "");
    setUrlFoto(post.urlImagem || "");
    setOpen(true);
    setOpen(true);
  };

  //Update Post
  const handleUpdatePost = async () => {
    if (!descricao || !dia || !hora || !categoria || !userId) {
      return alert("Preencha todos os campos!");
    }

    try {
      let imagemUrlFinal = "";

      if (fileFotoRef.current?.files?.length > 0) {
        // Se trocou imagem, faz upload
        const arquivoFoto = fileFotoRef.current.files[0];
        const nomeArquivo = `post_${Date.now()}`;
        imagemUrlFinal = await uploadParaVercel(
          arquivoFoto,
          "posts",
          nomeArquivo
        );
        setUrlFoto(imagemUrlFinal);
      } else {
        // Se não trocou, mantém a imagem atual
        imagemUrlFinal = urlFoto;
      }

      const payload = {
        descricao,
        dia,
        hora,
        categoria,
        urlImagem: imagemUrlFinal,
        userId: parseInt(userId),
      };

      const response = await axios.put(
        `${dominio}/api/posts/${editingPostId}`,
        payload
      );

      // Pegar usuário atualizado pelo userId
      const userAtualizado = users.find((u) => u.userId === parseInt(userId));

      // Atualiza lista de posts sem refresh, incluindo o usuário
      setPosts((prev) =>
        prev.map((p) =>
          p.id === editingPostId
            ? { ...response.data, User: userAtualizado } // adiciona o User completo
            : p
        )
      );

      alert("Post atualizado com sucesso!");
      handleCloseModal();
    } catch (err) {
      console.error(
        "Erro ao atualizar post:",
        err.response?.data || err.message
      );
      alert("Erro ao atualizar post!");
    }
  };

  // Troca de imagem
  const FotoTrocada = (e) => {
    const file = e.target.files[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setUrlPreview(preview);
    }
  };

  //Upload Imagem Vercel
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

  // Fechar modal
  const handleCloseModal = () => {
    setOpen(false);
    setEditingPostId(null);
    setDescricao("");
    setDia("");
    setHora("");
    setCategoria("");
    setUserId("");
    setUrlPreview("");
  };

  return (
    <ul>
      {posts.map((post) => (
        <div
          key={post.id}
          className="w-[700px] mb-5 bg-white mt-5 gap-4 rounded border-2 p-4 border-orange-600 flex flex-col items-start"
        >
          <h1 className="text-2xl font-semibold text-orange-600">
            {post.descricao}
          </h1>
          <div className="flex gap-2">
            <div className="w-[250px] h-[150px] bg-black rounded overflow-hidden">
              {post.urlImagem ? (
                <img
                  src={post.urlImagem}
                  alt="Imagem do post"
                  className="w-full h-full transition-transform duration-300 hover:scale-105"
                />
              ) : (
                <></>
              )}
            </div>

            <div className="w-[400px] h-[150px] bg-gray-300 rounded flex flex-col items-start justify-start p-2">
              <div className="flex gap-2">
                <span className="font-semibold text-lg">Data:</span>
                <span className="text-lg">
                  {new Date(post.dia).toLocaleString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </span>
              </div>

              <div className="flex gap-2">
                <span className="font-semibold text-lg">Hora:</span>
                <span className="text-lg">{post.hora}</span>
              </div>

              <div className="flex gap-2">
                <span className="font-semibold text-lg">URL:</span>
                <a
                  href={post.urlImagem}
                  target="_blank"
                  className="text-blue-500 text-lg hover:text-bold hover:border-b cursor-pointer hover:border-blue-500 hover:scale-105"
                >
                  ver imagem
                </a>
              </div>
            </div>
          </div>

          <div className="flex w-full items-center justify-between">
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="flex gap-2">
                <span className="font-semibold text-lg">Categoria:</span>
                <span>{post.categoria}</span>
              </div>

              <div className="flex gap-2">
                <span className="font-semibold">Postado em:</span>
                <span>
                  {new Date(post.created_at).toLocaleString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <img
                  src={post.User?.urlImagem || "/default-avatar.png"}
                  alt={post.User?.nome || "Usuário"}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <span className="font-semibold">{post.User?.nome}</span>
              </div>
            </div>

            <div className="flex gap-2 mr-1">
              <button
                data-id={post.id}
                onClick={deletePost}
                className="w-[80px] h-[35px] flex items-center justify-center bg-red-600 text-white rounded transition hover:scale-115 sm:hover:scale-110"
              >
                Excluir
              </button>

              <button
                onClick={() => handleEditPost(post)}
                className="w-[80px] h-[35px] flex items-center justify-center bg-blue-600 text-white rounded transition hover:scale-115 sm:hover:scale-110"
              >
                Editar
              </button>
            </div>
          </div>

          {/* Modal simples */}
          {open && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/10">
              <div className="bg-[#121212] text-white p-6 rounded-lg border-2 border-white">
                <h2 className="text-2xl mb-4 text-orange-600">Editar Post</h2>

                {/* Formulário */}
                <div className="flex gap-4">
                  <div
                    onClick={() => fileFotoRef.current.click()}
                    className="w-[250px] h-[300px] bg-white border border-dashed flex items-center justify-center text-orange-500 text-center font-semibold cursor-pointer"
                  >
                    {urlPreview ? (
                      <img
                        src={urlPreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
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
                  <div className="flex flex-col gap-2 flex-1">
                    <input
                      placeholder="Descrição"
                      value={descricao}
                      onChange={(e) => setDescricao(e.target.value)}
                      className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                    />
                    <input
                      type="date"
                      value={dia}
                      onChange={(e) => setDia(e.target.value)}
                      className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                    />
                    <input
                      type="time"
                      value={hora}
                      onChange={(e) => setHora(e.target.value)}
                      className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                    />
                    <select
                      value={categoria}
                      onChange={(e) => setCategoria(e.target.value)}
                      className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
                    >
                      <option>Selecione a Categoria</option>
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
                        className="bg-blue-600 px-4 py-2 rounded ransition hover:scale-115"
                        onClick={handleUpdatePost}
                      >
                        Editar
                      </button>
                      <button
                        className="bg-red-600 px-4 py-2 rounded ransition hover:scale-115"
                        onClick={handleCloseModal}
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
      ))}
    </ul>
  );
}
