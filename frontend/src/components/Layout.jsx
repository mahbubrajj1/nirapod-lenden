import Header from "./Header";
import Footer from "./Footer";

export default function Layout({ children, hideFooter }) {
  return (
    <div className="flex min-h-screen flex-col bg-nl-bg">
      <Header />
      <main className="flex-1">{children}</main>
      {!hideFooter && <Footer />}
    </div>
  );
}
