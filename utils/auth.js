import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "segredo123"; // nunca use o padrão em produção

// Função para gerar um token JWT com dados do usuário
export function gerarToken(dadosUsuario) {
    return jwt.sign(dadosUsuario, SECRET, { expiresIn: "1h" }); // expira em 1 hora
}

// Função para verificar e decodificar um token
export function verificarToken(token) {
    try {
        return jwt.verify(token, SECRET); // retorna os dados se o token for válido
    } catch (err) {
        return null; // retorna null se o token for inválido ou expirado
    }
}

export function isLogged() {
    return !!localStorage.getItem("token"); // true se tiver token
  }
  
  export function logout(router) {
    localStorage.removeItem("token");
    router.push("/");
  }