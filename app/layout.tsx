import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KeepITtogheter - Tablero de Notas",
  description: "Aplicación de tablero visual para pegar notas y colaborar",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
