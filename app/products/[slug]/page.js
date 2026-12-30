import Link from "next/link";
import { notFound } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/Firebase/FirebaseConfig";

export const dynamic = "force-dynamic";

async function findProduct(slug) {
  const productsQuery = query(collection(db, "products"), where("slug", "==", slug));
  const snapshot = await getDocs(productsQuery);
  if (snapshot.empty) return null;
  const item = snapshot.docs[0];
  return { id: item.id, ...item.data() };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    const product = await findProduct(slug);
    if (!product || product.status !== "active") {
      return { title: "Product not found | Keepsake", robots: { index: false, follow: false } };
    }

    const title = product.seo?.title || product.name;
    const description = product.seo?.description || product.description || `Discover ${product.name} at Keepsake.`;
    const image = product.seo?.image || product.images?.[0] || product.imageUrl || undefined;

    return {
      title,
      description,
      alternates: { canonical: `/products/${product.slug}` },
      openGraph: {
        type: "website",
        title,
        description,
        url: `/products/${product.slug}`,
        ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
      },
      twitter: {
        card: image ? "summary_large_image" : "summary",
        title,
        description,
        ...(image ? { images: [image] } : {}),
      },
    };
  } catch {
    return { title: "Product | Keepsake", description: "Explore products from Keepsake." };
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value) || 0);
}

export default async function PublicProductPage({ params }) {
  const { slug } = await params;
  let product;

  try {
    product = await findProduct(slug);
  } catch {
    throw new Error("The product could not be loaded. Please try again later.");
  }

  if (!product || product.status !== "active") notFound();

  const tracked = product.inventory?.tracked !== false;
  const quantity = Number(product.inventory?.quantity || 0);
  const inStock = !tracked || quantity > 0;
  const description = product.description || "Thoughtfully made, ready to find its place in your home.";
  const primaryImage = product.images?.[0] || product.imageUrl || product.seo?.image;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description,
    ...(primaryImage ? { image: [primaryImage] } : {}),
    ...(product.sku ? { sku: product.sku } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: Number(product.price) || 0,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `/products/${product.slug}`,
    },
  };

  return (
    <main className="storefront-page">
      <header className="storefront-header">
        <Link className="storefront-brand" href="/">Keepsake<span aria-hidden="true">✳</span></Link>
        <Link className="storefront-back" href="/">Back to the store <span aria-hidden="true">↗</span></Link>
      </header>

      <nav className="storefront-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        {product.category && <><span>{product.category}</span><span aria-hidden="true">/</span></>}
        <span aria-current="page">{product.name}</span>
      </nav>

      <article className="storefront-product">
        <div className="storefront-image-wrap">
          {primaryImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="storefront-product-image" src={primaryImage} alt={product.name} />
          ) : (
            <div className="storefront-image-placeholder" aria-label="No product image available"><span aria-hidden="true">◇</span></div>
          )}
          {product.category && <span className="storefront-category">{product.category}</span>}
        </div>

        <div className="storefront-product-info">
          <p className="storefront-eyebrow">A KEEPSAKE FIND</p>
          <h1>{product.name}</h1>
          <div className="storefront-price-row">
            <span className="storefront-price">{formatPrice(product.price)}</span>
            {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && <span className="storefront-compare-price">{formatPrice(product.compareAtPrice)}</span>}
          </div>
          <p className="storefront-description">{description}</p>

          <div className={`storefront-stock ${inStock ? "available" : "unavailable"}`}>
            <span className="status-dot" />
            {inStock ? "In stock" : "Currently out of stock"}
            {tracked && inStock && quantity <= Number(product.inventory?.lowStockThreshold ?? 5) && <span className="storefront-low-stock">· Only {quantity} left</span>}
          </div>

          <div className="storefront-product-meta">
            {product.sku && <p><span>SKU</span><strong>{product.sku}</strong></p>}
            {product.category && <p><span>Category</span><strong>{product.category}</strong></p>}
          </div>

          <p className="storefront-note"><span aria-hidden="true">✳</span> Made to be kept, gifted, and enjoyed every day.</p>
        </div>
      </article>

      <footer className="storefront-footer"><span>Thoughtful things for everyday living.</span><span>KEEPSAKE <span aria-hidden="true">✳</span></span></footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    </main>
  );
}
