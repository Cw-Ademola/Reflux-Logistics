"use client";

import { useEffect, useState } from "react";
import { RiderLoader } from "@/components/rider-loader";

export function Splash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let timer: number;
    // Wait for the page to load, then give the rider time to cross.
    const finish = () => { timer = window.setTimeout(() => setVisible(false), 1800); };

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });

    return () => {
      window.removeEventListener("load", finish);
      window.clearTimeout(timer);
    };
  }, []);

  return visible ? <div className="fixed inset-0 z-50"><RiderLoader /></div> : null;
}