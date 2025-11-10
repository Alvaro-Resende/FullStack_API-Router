"use client";
import Cabecalho from "../_components/cabecalho";
import Cardz from "../_components/cardz";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isLogged } from "../../../utils/auth";

export default function Home() {
  const router = useRouter();
  const [checkedLogin, setCheckedLogin] = useState(false);

  useEffect(() => {
    if (!isLogged()) {
      router.push("/"); // redireciona se não estiver logado
    } else {
      setCheckedLogin(true); // só renderiza conteúdo depois da checagem
    }
  }, []);

  if (!checkedLogin) {
    // Enquanto não checou login, pode mostrar loader ou nada
    return null; // ou <div>Carregando...</div>
  }

  return (
    <div className="flex flex-col jusity-center items-center gap-5">
      <Cabecalho />
      <Cardz />
    </div>
  );
}
