import './admin.css';
export const metadata = { title: 'Panel · LENA GOLD', robots: { index: false, follow: false } };
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600&family=Jost:wght@400;500;600&display=swap" /></head>
      <body className="adm">{children}</body>
    </html>
  );
}
