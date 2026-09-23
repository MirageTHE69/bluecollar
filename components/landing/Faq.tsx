"use client";

import { useState } from "react";
import { FAQS } from "@/lib/landing-data";

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <div className="faq-list">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={`faq-item${isOpen ? " is-open" : ""}`}>
            <button className="faq-q" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
              {f.q}
              <span aria-hidden="true" className="faq-icon">+</span>
            </button>
            <div className="faq-a">
              <div>
                <p>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
