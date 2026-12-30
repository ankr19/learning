"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { db } from "../Firebase/FirebaseConfig";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  notes: "",
};

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function Home() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const recordsRef = collection(db, "records");
    const unsubscribe = onSnapshot(
      recordsRef,
      (snapshot) => {
        const items = snapshot.docs
          .map((recordSnapshot) => ({
            id: recordSnapshot.id,
            ...recordSnapshot.data(),
          }))
          .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        setRecords(items);
        setLoading(false);
        setCount(count+1);
      },
      (error) => {
        setNotice({ type: "error", text: `Could not load records: ${error.message}` });
        setLoading(false);
      },
    );

    console.log(count, ' 60');

    return unsubscribe;
  }, [count]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setNotice(null);

    const timestamp = Date.now();
    const record = {
      ...form,
      updatedAt: timestamp,
      ...(editingId ? {} : { createdAt: timestamp }),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "records", editingId), record);
        setNotice({ type: "success", text: "Record updated successfully." });
      } else {
        await addDoc(collection(db, "records"), record);
        setNotice({ type: "success", text: "Record added successfully." });
      }
      resetForm();
    } catch (error) {
      setNotice({ type: "error", text: `Could not save record: ${error.message}` });
    } finally {
      setSaving(false);
    }
  }

  function startEditing(record) {
    setEditingId(record.id);
    setForm({
      name: record.name || "",
      email: record.email || "",
      phone: record.phone || "",
      notes: record.notes || "",
    });
    setNotice(null);
    document.getElementById("record-name")?.focus();
  }

  async function deleteRecord(record) {
    if (!window.confirm(`Delete the record for ${record.name}? This cannot be undone.`)) {
      return;
    }

    setNotice(null);
    try {
      await deleteDoc(doc(db, "records", record.id));
      if (editingId === record.id) resetForm();
      setNotice({ type: "success", text: "Record deleted successfully." });
    } catch (error) {
      setNotice({ type: "error", text: `Could not delete record: ${error.message}` });
    }
  }

  return (
    <main className="workspace">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Keepsake home">
          <span className="brand-mark" aria-hidden="true">K</span>
          <span>Keepsake</span>
        </Link>
        <div className="connection-status">
          <span className="status-dot" />
          Firebase connected
        </div>
      </header>

      <section className="page-heading">
        <div>
          <p className="eyebrow">YOUR WORKSPACE <span>/</span> CONTACTS</p>
          <h1>Keep everyone <span>in the loop.</span></h1>
          <p className="heading-copy">
            A simple place to keep your people and their details close at hand.
          </p>
        </div>
        <div className="heading-count">
          <span className="count-number">{records.length.toString().padStart(2, "0")}</span>
          <span className="count-label">saved contacts</span>
        </div>
      </section>

      <div className="content-grid">
        <section className="panel form-panel" aria-labelledby="form-heading">
          <div className="panel-heading">
            <div className="heading-icon" aria-hidden="true">
              {editingId ? "↻" : "+"}
            </div>
            <div>
              <p className="panel-kicker">{editingId ? "MAKE A CHANGE" : "NEW CONTACT"}</p>
              <h2 id="form-heading">{editingId ? "Edit contact" : "Add a contact"}</h2>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="record-name">Full name <span className="required">*</span></label>
            <input
              autoComplete="name"
              id="record-name"
              name="name"
              onChange={handleChange}
              placeholder="e.g. Alex Morgan"
              required
              value={form.name}
            />

            <label htmlFor="record-email">Email address <span className="required">*</span></label>
            <input
              autoComplete="email"
              id="record-email"
              name="email"
              onChange={handleChange}
              placeholder="alex@example.com"
              required
              type="email"
              value={form.email}
            />

            <label htmlFor="record-phone">Phone number</label>
            <input
              autoComplete="tel"
              id="record-phone"
              name="phone"
              onChange={handleChange}
              placeholder="+1 (555) 000-0000"
              type="tel"
              value={form.phone}
            />

            <label htmlFor="record-notes">A note <span className="optional">OPTIONAL</span></label>
            <textarea
              id="record-notes"
              name="notes"
              onChange={handleChange}
              placeholder="What would be helpful to remember?"
              rows={3}
              value={form.notes}
            />

            {notice && (
              <p className={`notice ${notice.type}`} role="status">
                {notice.text}
              </p>
            )}

            <div className="form-actions">
              {editingId && (
                <button className="button button-quiet" onClick={resetForm} type="button">
                  Cancel
                </button>
              )}
              <button className="button button-primary" disabled={saving} type="submit">
                {saving ? "Saving..." : editingId ? "Save changes" : "Add contact"}
                {!saving && <span aria-hidden="true">↗</span>}
              </button>
            </div>
          </form>

          <p className="form-footnote"><span aria-hidden="true">✦</span> Your details are saved securely in Firebase.</p>
        </section>

        <section className="panel records-panel" aria-labelledby="records-heading">
          <div className="records-heading">
            <div>
              <p className="panel-kicker">YOUR ADDRESS BOOK</p>
              <h2 id="records-heading">All contacts <span className="inline-count">{records.length}</span></h2>
            </div>
            <span className="live-label"><span className="status-dot" /> LIVE</span>
          </div>

          {loading ? (
            <div className="empty-state" aria-live="polite">
              <span className="loading-spinner" />
              <p>Loading your contacts...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">✳</div>
              <h3>A little room for someone new.</h3>
              <p>Your saved contacts will show up here. Add the first one to get started.</p>
            </div>
          ) : (
            <div className="record-list">
              {records.map((record) => (
                <article className="record-card" key={record.id}>
                  <div className="avatar" aria-hidden="true">{initials(record.name || "?")}</div>
                  <div className="record-details">
                    <h3>{record.name || "Unnamed contact"}</h3>
                    <a href={`mailto:${record.email}`}>{record.email}</a>
                    {record.phone && <p className="record-phone">{record.phone}</p>}
                    {record.notes && <p className="record-notes">{record.notes}</p>}
                  </div>
                  <div className="record-actions">
                    <button
                      aria-label={`Edit ${record.name}`}
                      className="icon-button"
                      onClick={() => startEditing(record)}
                      title="Edit contact"
                      type="button"
                    >
                      <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
                        <path d="m13.5 4.5 2 2M4 16l3.7-.8 8.6-8.6a1.4 1.4 0 0 0-2-2l-8.6 8.6L4 16Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                      </svg>
                    </button>
                    <button
                      aria-label={`Delete ${record.name}`}
                      className="icon-button delete-button"
                      onClick={() => deleteRecord(record)}
                      title="Delete contact"
                      type="button"
                    >
                      <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
                        <path d="M5.5 6.5h9l-.7 9h-7.6l-.7-9ZM8 6.5V4h4v2.5m-8 0h12M8.5 9v4m3-4v4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
                      </svg>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="list-footer">
            <span>Changes sync automatically</span>
            <span className="sync-indicator"><span className="status-dot" /> REALTIME SYNC</span>
          </div>
        </section>
      </div>

      <footer className="page-footer">
        <span>Made for keeping good people close.</span>
        <span>KEEPSAKE <span className="footer-sparkle">✳</span> CONTACTS</span>
      </footer>
    </main>
  );
}
