export default function momentoAtual () {
    const now = new Date()
    const pad = (n) => n.toString().padStart(2, "0");

    const dd = pad(now.getDate());
    const MM = pad(now.getMonth() + 1);
    const yyyy = now.getFullYear();
    const HH = pad(now.getHours());
    const mm = pad(now.getSeconds());
    const ss = pad(now.getSeconds());

    return `${dd}${MM}${yyyy}${HH}${mm}${ss}`;
}