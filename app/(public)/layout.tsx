import './public.css';
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="pub">
        <noscript><style>{'.rv{opacity:1!important;transform:none!important}'}</style></noscript>
        {children}
      </body>
    </html>
  );
}
