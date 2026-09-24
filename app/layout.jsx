import "bootstrap/dist/css/bootstrap.min.css";
import "react-toastify/dist/ReactToastify.css";
import "../src/styles/AdminPages.css";
import "../src/styles/PortalShell.css";

export const metadata = {
  title: "JMIS Student Portal",
  description: "Student portal for Jeshurun Montessori International School",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
