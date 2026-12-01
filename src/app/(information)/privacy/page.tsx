import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | VANTA",
};

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <h2>What VANTA saves in your browser</h2>
      <p>The Collection uses your browser’s local storage to remember two things when you reload or return:</p>
      <ul>
        <li><strong>Configurator preferences.</strong> Your selected helmet finish and size, so you can pick up where you left off.</li>
        <li><strong>Shopping bag.</strong> The finish, size and quantity of each configuration in your demo bag, so it stays available between visits.</li>
      </ul>
      <p>The configurator and bag keep these selections in your browser and do not send them to a server.</p>

      <h2>How to clear saved selections</h2>
      <p>Open your browser’s site data settings, find this site and clear its data. This resets your saved finish and size and empties the bag. You can also use Remove on each bag item to empty just the bag.</p>

      <h2>Cookies, analytics and hosting</h2>
      <p>The VANTA app uses local storage for these features and includes no cookie or analytics integration of its own. The hosting provider may keep logs of requests made to this site.</p>
    </>
  );
}
