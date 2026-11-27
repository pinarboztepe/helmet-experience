import { useEffect, useState } from "react";

export function HelmetLoader() {
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowStatus(true), 300);
    return () => window.clearTimeout(timer);
  }, []);

  return showStatus ? (
    <p className="helmet-load-status editorial-label" role="status">Loading 3D helmet</p>
  ) : null;
}
