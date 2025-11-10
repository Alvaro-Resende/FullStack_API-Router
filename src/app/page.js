"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const router = useRouter();

  async function handleLogin() {
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        localStorage.setItem("token", data.token); // SALVA TOKEN
        alert("Login efetuado com sucesso!");
        router.push("/posts"); // REDIRECIONA
      } else {
        alert(data.erro || "Erro ao fazer login");
      }
    } catch (e) {
      console.log("Erro no login", e);
      alert("Errro no login!");
    }
  }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <img
        src="https://images6.alphacoders.com/124/thumb-1920-1249107.jpg"
        alt="Imagem do post"
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      <div className="absolute inset-0 flex flex-col items-center justify-start z-10 w-[400px] h-[400px] ml-8 mt-8 rounded-4xl bg-black opacity-85 border border-white">
        <img
          src="https://logodownload.org/wp-content/uploads/2014/10/senac-logo-0.png"
          alt="Logo do site"
          className="h-[220px] w-[220px]  rounded"
        />

        <input
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-[250px] h-[40px] bg-white outline-none rounded-4xl p-5 text-talic"
        />
        <input
          type="password"
          placeholder="Senha:"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="w-[250px] h-[40px] bg-white outline-none rounded-4xl p-5 text-talic mt-2"
        />
        <button
          onClick={handleLogin}
          className="w-[150px] h-[38px] flex items-center justify-center rounded-4xl mt-5 opacity-100 bg-blue-800 text-white transform text-xl transition hover:scale-105 sm:hover:scale-110 hover:text-2xl"
        >
          <span className="flex justify-center items-center text-xl font-bold">
            Entrar
          </span>
        </button>
      </div>
    </div>
  );
}
