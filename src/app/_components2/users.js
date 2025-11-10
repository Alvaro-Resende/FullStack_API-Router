"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import axios from "axios";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [celular, setCelular] = useState("");
  const [senha, setSenha] = useState("");
  const dominio = process.env.NEXT_PUBLIC_API_URL;
  const [urlPreview, setUrlPreview] = useState("");
  const [urlFoto, setUrlFoto] = useState("");
  const fileFotoRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        //Podemos usar relativo no next com API router
        const response = await axios.get("/api/users");
        console.log("Dados Recebidos:", response.data);
        setUsers(response.data);
      } catch (err) {
        console.error("Erro ao buscar usuários:", err);
        setError("Erro ao buscar usuários");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  //Deletar
  const handleDelete = async (e) => {
    const id = e.target.dataset.id;

    if (!id) {
      alert("Favor fornecer um ID válido");
      return;
    }

    if (!confirm("Tem certeza que deseja excluir este usuário?")) return;

    setLoading(true);

    try {
      const endpoint = `/api/users/${id}`;
      console.log("Deletando:", endpoint);

      const response = await axios.delete(endpoint);

      if (response.data.error) {
        alert(`Erro: ${response.data.error}`);
      } else {
        alert("Usuário deletado com sucesso!");
        setUsers((prevUsers) =>
          prevUsers.filter((u) => u.userId !== Number(id))
        );
      }
    } catch (err) {
      console.error("Erro ao deletar usuário:", err);
      alert("Erro ao deletar usuário");
    } finally {
      setLoading(false);
    }
  };

  //Abrir modal para edição
  const handleEditUser = (user) => {
    setEditingUserId(user.userId);
    setNome(user.nome);
    setEmail(user.email);
    setSenha("");
    setCelular(user.celular);
    setUrlPreview(user.urlImagem || "");
    setUrlFoto(user.urlImagem || "");
    setOpen(true);
  };

  //Fechar Modal
  const handleCloseModal = () => {
    setOpen(false);
    setEditingUserId(null);
    setNome("");
    setEmail("");
    setCelular("");
    setUrlPreview("");  
    setUrlFoto("");
  };

  //Atualizar Usuário
  const handleUpdate = async () => {
    if (!nome || !email || !celular)
      return alert("Preencha todos os campos obrigatórios!");

    try {
      let imagemFinal = urlFoto; // foto atual por padrão

      if (fileFotoRef.current?.files?.length > 0) {
        const arquivo = fileFotoRef.current.files[0];
        const nomeArquivo = `user_${Date.now()}`;
        imagemFinal = await uploadParaVercel(arquivo, "users", nomeArquivo);
      }

      const payload = { nome, email, celular, senha, urlImagem: imagemFinal };

      const response = await axios.put(`/api/users/${editingUserId}`, payload);

      setUsers((prev) =>
        prev.map((u) =>
          u.userId === editingUserId
            ? { ...u, ...response.data, urlImagem: imagemFinal }
            : u
        )
      );

      alert("Usuário atualizado com sucesso!");
      handleCloseModal();
    } catch (err) {
      console.error("Erro ao atualizar usuário:", err);
      alert("Erro ao atualizar usuário!");
    }
  };

  //Upload para a vercel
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
      console.log("Erro no upload: ", error);
      return null;
    }
  }

  const FotoTrocada = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setUrlPreview(preview);
  };

  return (
    <ul className="text-white text-xl w-[600px]">
      {users.map((user) => (
        <li
          key={user.userId}
          className="w-full flex items-center justify-between rounded text-white p-2 roundend mb-4 text-xl bg-gray-200 border-4  border-orange-600"
        >
          <span className="text-black font-bold text-2xl flex flex-col justify-center items-center ml-8">
            <div className="w-24 h-24 text-gray-600 bg-gray-800 rounded-full">
              <img
                src={user.urlImagem || "/default-avatar.png"}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            {user.nome}
          </span>
          <div className="flex w-1/2 flex-col items-start gap-2 p-2 mb-2 justify-start mr-8">
            <span className="text-black">
              <label className="font-bold">ID: </label>
              {user.userId}
            </span>
            <span className="text-black">
              <label className="font-bold">Email: </label>
              {user.email}
            </span>
            <span className="text-black">
              <label className="font-bold">Celular: </label>
              {user.celular}
            </span>
            <span className="text-gray-500 font-bold text-sm w-full italic">
              Usuário Criado em: ~ 
              {new Date(user.created_at).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <div className="flex gap-4 justify-end mt-2">
              <button
                onClick={() => handleEditUser(user)}
                className="bg-blue-600 px-4 py-2 rounded ransition hover:scale-115"
              >
                Editar
              </button>
              <button
                data-id={user.userId}
                onClick={handleDelete}
                className="bg-red-600 px-4 py-2 rounded ransition hover:scale-115"
              >
                Excluir
              </button>
            </div>
          </div>
        </li>
      ))}

      {/*Modal*/}
      {open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-gray-800 text-white p-6 rounded-lg border-2 border-white">
            <h1 className="text-3xl mb-4 text-orange-600">Editar Usuário</h1>
            <div className="flex flex-col  flex-1">
              <div className="w-full flex items-center justify-center">
                <div
                  onClick={() => fileFotoRef.current.click()}
                  className="w-28 h-28 bg-white border text-center border-dashed flex items-center justify-center text-orange-500 font-semibold cursor-pointer rounded-full overflow-hidden"
                >
                  {urlPreview ? (
                    <img
                      src={urlPreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    "Clique para trocar foto"
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    ref={fileFotoRef}
                    onChange={FotoTrocada}
                    className="hidden"
                  />
                </div>
              </div>

              <h2 className="mt-3">Nome:</h2>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
              />
              <h2 className="mt-3">E-Mail:</h2>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
              />
              <h2 className="mt-3">Senha:</h2>
              <input
                type="text"
                placeholder="Nova senha (opcional):"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
              />
              <h2 className="mt-3">Celular:</h2>
              <input
                type="text"
                value={celular}
                onChange={(e) => setCelular(e.target.value)}
                className="p-2 rounded bg-white text-orange-600 placeholder:text-orange-600 outline-none"
              />

              <div className="flex gap-4 justify-end mt-4">
                <button
                  className="bg-green-600 px-4 py-2 rounded ransition hover:scale-115"
                  onClick={handleUpdate}
                >
                  Salvar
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
      )}
    </ul>
  );
}
