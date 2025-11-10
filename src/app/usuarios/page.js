"use client"; // <- ESSENCIAL
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isLogged } from "../../../utils/auth";
import Cabecalho2 from "../_components2/cabecalho2";
import Users from "../_components2/users";

export default function Home() {
  const router = useRouter();
  const [checkedLogin, setCheckedLogin] = useState(false);

  useEffect(() => {
    if (!isLogged()) {
      router.push("/"); // redireciona se não estiver logado
    } else {
      setCheckedLogin(true); // ✅ só renderiza conteúdo depois da checagem
    }
  }, []);

  if (!checkedLogin) {
    // Enquanto não checou login, pode mostrar loader ou nada
    return null; // ou <div>Carregando...</div>
  }

  return (
    <div className="flex flex-col justify-center items-center gap-5">
      <Cabecalho2 />
      <Users />
    </div>
  );
}
