import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Daniel Martín · Automatización con IA y Claude Code",
  description:
    "Construyo software con IA y sé lo que cuesta conseguir un cliente. Trabajo con Claude Code en la terminal y pruebo lo que genera antes de publicarlo: TimeTuck y Set2Sweat están en producción.",
  openGraph: {
    title: "Daniel Martín · Automatización con IA y Claude Code",
    description:
      "Construyo software con IA. Y sé lo que cuesta conseguir un cliente. TimeTuck y Set2Sweat en producción; antes capté y atendí clientes en mis propios proyectos.",
    type: "website",
    locale: "es_ES",
  },
};

/**
 * Tema sin parpadeo ni error de hidratación: el servidor siempre emite `data-theme="dark"`
 * y este script síncrono, que el navegador ejecuta al analizar <head> (antes del primer
 * pintado y antes de que React hidrate), lo cambia si la visita guardó otra preferencia.
 * `suppressHydrationWarning` en <html> le dice a React que respete ese atributo.
 * La clave y los valores deben coincidir con los de `ThemeToggle.tsx`.
 */
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-theme="dark"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-night text-fg selection:bg-sky-400/30 selection:text-fg">
        {children}
      </body>
    </html>
  );
}
