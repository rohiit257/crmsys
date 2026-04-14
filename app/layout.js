import "./globals.css";

export const metadata = {
  title: "Call Centre CRM",
  description: "Simple gRPC based CRM demo"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
