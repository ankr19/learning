"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "@/Firebase/FirebaseConfig";

const initialForm = {
  name: "",
  slug: "",
  description: "",
  category: "",
  sku: "",
  price: "",
  compareAtPrice: "",
  imageUrl: "",
  trackInventory: true,
  quantity: "0",
  lowStockThreshold: "5",
  status: "draft",
  metaTitle: "",
  metaDescription: "",
  seoImage: "",
};

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function ProductPage() {
  const [form, setForm] = useState(initialForm);
  const [slugEdited, setSlugEdited] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProducts(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
          .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
        setProductsLoading(false);
      },
      (error) => {
        setNotice({ type: "error", text: `Could not load products: ${error.message}` });
        setProductsLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  const previewTitle = form.metaTitle || form.name || "Your product title";
  const previewDescription = form.metaDescription || form.description || "Add a description to help customers discover this product.";
  const stockLabel = useMemo(() => {
    if (!form.trackInventory) return "Inventory not tracked";
    const quantity = Number(form.quantity) || 0;
    return quantity === 0 ? "Out of stock" : quantity <= (Number(form.lowStockThreshold) || 0) ? "Low stock" : "In stock";
  }, [form.trackInventory, form.quantity, form.lowStockThreshold]);

  function update(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "name" && !slugEdited ? { slug: slugify(value) } : {}),
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    const timestamp = Date.now();
    const product = {
      name: form.name.trim(),
      slug: slugify(form.slug || form.name),
      description: form.description.trim(),
      category: form.category.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      imageUrl: form.imageUrl.trim(),
      images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
      inventory: {
        tracked: form.trackInventory,
        quantity: form.trackInventory ? Number(form.quantity) : null,
        lowStockThreshold: form.trackInventory ? Number(form.lowStockThreshold) : null,
      },
      status: form.status,
      seo: {
        title: (form.metaTitle || form.name).trim(),
        description: (form.metaDescription || form.description).trim(),
        image: (form.seoImage || form.imageUrl).trim(),
      },
      updatedAt: timestamp,
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "products", editingId), product);
        setNotice({ type: "success", text: "Product updated in your catalog." });
      } else {
        await addDoc(collection(db, "products"), { ...product, createdAt: timestamp });
        setNotice({ type: "success", text: "Product saved to your catalog." });
      }
      setForm(initialForm);
      setSlugEdited(false);
      setEditingId(null);
    } catch (error) {
      setNotice({ type: "error", text: `Could not save product: ${error.message}` });
    } finally {
      setSaving(false);
    }
  }

  function editProduct(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      slug: product.slug || "",
      description: product.description || "",
      category: product.category || "",
      sku: product.sku || "",
      price: product.price ?? "",
      compareAtPrice: product.compareAtPrice ?? "",
      imageUrl: product.images?.[0] || product.imageUrl || product.seo?.image || "",
      trackInventory: product.inventory?.tracked ?? true,
      quantity: String(product.inventory?.quantity ?? 0),
      lowStockThreshold: String(product.inventory?.lowStockThreshold ?? 5),
      status: product.status || "draft",
      metaTitle: product.seo?.title || "",
      metaDescription: product.seo?.description || "",
      seoImage: product.seo?.image || product.images?.[0] || product.imageUrl || "",
    });
    setSlugEdited(true);
    setNotice(null);
    document.getElementById("product-name")?.focus();
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(initialForm);
    setSlugEdited(false);
    setNotice(null);
  }

  async function removeProduct(product) {
    const confirmed = window.confirm(`Delete “${product.name || "this product"}”? This cannot be undone.`);
    if (!confirmed) return;

    setNotice(null);
    try {
      await deleteDoc(doc(db, "products", product.id));
      if (editingId === product.id) cancelEdit();
      setNotice({ type: "success", text: "Product deleted from your catalog." });
    } catch (error) {
      setNotice({ type: "error", text: `Could not delete product: ${error.message}` });
    }
  }

  return (
    <main className="workspace admin-workspace">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Keepsake home">
          <span className="brand-mark" aria-hidden="true">K</span><span>Keepsake</span>
        </Link>
        <nav className="admin-breadcrumb" aria-label="Breadcrumb"><Link href="/admin">Admin</Link><span>/</span><span>New product</span></nav>
      </header>

      <section className="page-heading product-heading">
        <div>
          <p className="eyebrow"><Link href="/admin">ADMIN</Link> <span>/</span> PRODUCTS</p>
          <h1>{editingId ? <>Update a product <span>with care.</span></> : <>Bring a product <span>to life.</span></>}</h1>
          <p className="heading-copy">Add the details, stock, and search preview for your products.</p>
        </div>
        <span className={`product-status-pill ${form.status}`}>{form.status}</span>
      </section>

      <form className="product-layout" onSubmit={submit}>
        <div className="product-main-column">
          <section className="panel product-section">
            <div className="product-section-heading"><span className="section-number">01</span><div><p className="panel-kicker">THE BASICS</p><h2>Product details</h2></div></div>
            <div className="product-fields">
              <div className="field-full"><label htmlFor="product-name">Product name <span className="required">*</span></label><input autoComplete="off" id="product-name" name="name" onChange={update} placeholder="e.g. Everyday ceramic mug" required value={form.name} /></div>
              <div className="field-full"><label htmlFor="product-slug">URL handle <span className="optional">USED IN THE URL</span></label><div className="slug-input"><span>yourstore.com/products/</span><input id="product-slug" name="slug" onChange={(event) => { setSlugEdited(true); update(event); }} placeholder="product-name" value={form.slug} /></div></div>
              <div className="field-full"><label htmlFor="product-description">Description</label><textarea id="product-description" name="description" onChange={update} placeholder="Tell customers what makes this product special..." rows={5} value={form.description} /></div>
              <div><label htmlFor="product-category">Category</label><input id="product-category" name="category" onChange={update} placeholder="e.g. Home & living" value={form.category} /></div>
              <div><label htmlFor="product-image">Image URL <span className="optional">OPTIONAL</span></label><input id="product-image" name="imageUrl" onChange={update} placeholder="https://example.com/image.jpg" type="url" value={form.imageUrl} /></div>
            </div>
          </section>

          <section className="panel product-section">
            <div className="product-section-heading"><span className="section-number">02</span><div><p className="panel-kicker">PRICING & STOCK</p><h2>Inventory</h2></div></div>
            <div className="product-fields">
              <div><label htmlFor="product-price">Price <span className="required">*</span></label><div className="input-prefix"><span>$</span><input id="product-price" min="0" name="price" onChange={update} placeholder="0.00" required step="0.01" type="number" value={form.price} /></div></div>
              <div><label htmlFor="product-compare">Compare-at price <span className="optional">OPTIONAL</span></label><div className="input-prefix"><span>$</span><input id="product-compare" min="0" name="compareAtPrice" onChange={update} placeholder="0.00" step="0.01" type="number" value={form.compareAtPrice} /></div></div>
              <div><label htmlFor="product-sku">SKU</label><input id="product-sku" name="sku" onChange={update} placeholder="e.g. MUG-SAGE-01" value={form.sku} /></div>
              <div className="inventory-status"><span className={`status-dot ${stockLabel === "Out of stock" ? "stock-empty" : stockLabel === "Low stock" ? "stock-low" : ""}`} /><span>{stockLabel}</span></div>
              <label className="toggle-row field-full"><input checked={form.trackInventory} name="trackInventory" onChange={update} type="checkbox" /><span className="toggle-copy"><strong>Track inventory</strong><small>Keep track of available units for this product.</small></span></label>
              {form.trackInventory && <><div><label htmlFor="product-quantity">Available quantity <span className="required">*</span></label><input id="product-quantity" min="0" name="quantity" onChange={update} required type="number" value={form.quantity} /></div><div><label htmlFor="product-threshold">Low stock alert at</label><input id="product-threshold" min="0" name="lowStockThreshold" onChange={update} type="number" value={form.lowStockThreshold} /></div></>}
            </div>
          </section>

          <section className="panel product-section">
            <div className="product-section-heading"><span className="section-number">03</span><div><p className="panel-kicker">BE FOUND</p><h2>Search engine listing</h2></div></div>
            <p className="seo-help">Preview how your product may appear in search results. Leave fields blank to use the product details.</p>
            <div className="seo-preview"><p className="seo-url">yourstore.com/products/{slugify(form.slug || form.name) || "product-name"}</p><h3>{previewTitle}</h3><p>{previewDescription}</p></div>
            <div className="product-fields seo-fields"><div className="field-full"><label htmlFor="meta-title">SEO title <span className="optional">OPTIONAL · 60 CHARACTERS</span></label><input id="meta-title" maxLength={60} name="metaTitle" onChange={update} placeholder="Product name" value={form.metaTitle} /></div><div className="field-full"><label htmlFor="meta-description">Meta description <span className="optional">OPTIONAL · 160 CHARACTERS</span></label><textarea id="meta-description" maxLength={160} name="metaDescription" onChange={update} placeholder="A short summary for search results..." rows={3} value={form.metaDescription} /></div></div>
            <div className="seo-image-editor">
              <label htmlFor="seo-image">SEO and social image <span className="optional">DEFAULTS TO FIRST PRODUCT IMAGE</span></label>
              <input id="seo-image" name="seoImage" onChange={update} placeholder="Uses the first product image" type="url" value={form.seoImage || form.imageUrl} />
              <div className="seo-image-row"><span className="seo-image-thumb">{(form.seoImage || form.imageUrl) ? <img src={form.seoImage || form.imageUrl} alt="SEO image preview" /> : <span aria-hidden="true">◇</span>}</span><span><strong>Search and social preview image</strong><small>{form.seoImage ? "Using your custom SEO image." : form.imageUrl ? "Using the first product image. You can replace it above." : "Add a product image above or paste an image URL here."}</small></span></div>
            </div>
          </section>
        </div>

        <aside className="product-side-column">
          <section className="panel publish-panel"><p className="panel-kicker">PUBLISHING</p><h2>Product status</h2><label className="sr-only" htmlFor="product-status">Product status</label><select id="product-status" name="status" onChange={update} value={form.status}><option value="draft">Draft</option><option value="active">Active</option></select><p className="publish-hint">Draft products stay hidden until you’re ready to publish.</p>{notice && <p className={`notice ${notice.type}`} role="status">{notice.text}</p>}<div className="publish-actions">{editingId && <button className="button button-quiet" onClick={cancelEdit} type="button">Cancel edit</button>}<Link className="button button-quiet" href="/admin">Back</Link><button className="button button-primary" disabled={saving} type="submit">{saving ? "Saving..." : editingId ? "Update product" : "Save product"}<span aria-hidden="true">↗</span></button></div></section>
          <section className="panel side-tip"><span aria-hidden="true">✳</span><div><strong>A quick tip</strong><p>Clear titles and useful descriptions make products easier for customers to find.</p></div></section>
        </aside>
      </form>

      <section className="panel products-table-panel" aria-labelledby="products-table-heading">
        <div className="products-table-heading">
          <div><p className="panel-kicker">YOUR CATALOG</p><h2 id="products-table-heading">All products <span className="inline-count">{products.length}</span></h2></div>
          <span className="live-label"><span className="status-dot" /> LIVE</span>
        </div>
        {productsLoading ? (
          <div className="products-table-empty"><span className="loading-spinner" /><p>Loading products...</p></div>
        ) : products.length === 0 ? (
          <div className="products-table-empty"><span className="products-empty-icon" aria-hidden="true">◇</span><h3>Your catalog is ready.</h3><p>Save a product above and it will appear here.</p></div>
        ) : (
          <div className="products-table-scroll"><table className="products-table"><thead><tr><th scope="col">Product</th><th scope="col">SKU</th><th scope="col">Price</th><th scope="col">Inventory</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead><tbody>{products.map((product) => {
            const tracked = product.inventory?.tracked !== false;
            const quantity = product.inventory?.quantity;
            const stock = !tracked ? "Not tracked" : Number(quantity) === 0 ? "Out of stock" : Number(quantity) <= Number(product.inventory?.lowStockThreshold ?? 5) ? `${quantity} · Low` : `${quantity} in stock`;
            return <tr key={product.id}>
              <td><div className="table-product-cell">{(product.images?.[0] || product.imageUrl || product.seo?.image) ? <img src={product.images?.[0] || product.imageUrl || product.seo?.image} alt="" /> : <span className="table-product-placeholder" aria-hidden="true">◇</span>}<div>{product.status === "active" && product.slug ? <Link className="table-product-link" href={`/products/${product.slug}`}>{product.name || "Unnamed product"}</Link> : <strong>{product.name || "Unnamed product"}</strong>}<small>{product.category || product.slug || "No category"}</small></div></div></td>
              <td>{product.sku || <span className="table-muted">—</span>}</td>
              <td>${Number(product.price || 0).toFixed(2)}</td>
              <td><span className={`table-stock ${tracked && Number(quantity) === 0 ? "out" : tracked && Number(quantity) <= Number(product.inventory?.lowStockThreshold ?? 5) ? "low" : ""}`}>{stock}</span></td>
              <td><span className={`table-status ${product.status || "draft"}`}>{product.status || "draft"}</span></td>
              <td><div className="table-actions">{product.status === "active" && product.slug && <Link className="table-action" href={`/products/${product.slug}`}>View</Link>}<button className="table-action" onClick={() => editProduct(product)} type="button">Edit</button><button className="table-action delete" onClick={() => removeProduct(product)} type="button">Delete</button></div></td>
            </tr>;
          })}</tbody></table></div>
        )}
      </section>

      <footer className="page-footer"><span>Product details are saved to your catalog.</span><span>KEEPSAKE <span className="footer-sparkle">✳</span> ADMIN</span></footer>
    </main>
  );
}
