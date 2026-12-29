import Link from "next/link";

export const metadata = {
  title: "Admin | Keepsake",
  description: "Manage your store and product catalog.",
};

export default function AdminPage() {
  return (
    <main className="workspace admin-workspace">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Keepsake home">
          <span className="brand-mark" aria-hidden="true">K</span>
          <span>Keepsake</span>
        </Link>
        <span className="admin-badge">ADMIN</span>
      </header>

      <section className="page-heading">
        <div>
          <p className="eyebrow">STORE MANAGEMENT <span>/</span> ADMIN</p>
          <h1>Good things <span>start here.</span></h1>
          <p className="heading-copy">Manage your catalog and keep your store details up to date.</p>
        </div>
      </section>

      <section className="admin-card panel">
        <div className="admin-card-icon" aria-hidden="true">◇</div>
        <div className="admin-card-copy">
          <p className="panel-kicker">CATALOG</p>
          <h2>Products</h2>
          <p>Add a product, set its stock levels, and prepare its search listing.</p>
        </div>
        <Link className="button button-primary" href="/admin/product">
          Add a product <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <footer className="page-footer">
        <span>Store administration</span>
        <span>KEEPSAKE <span className="footer-sparkle">✳</span> ADMIN</span>
      </footer>
    </main>
  );
}
