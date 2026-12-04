import "./globals.css";
export const metadata = { title: "IELTS Listening Master", description: "Listen Better. Understand More. Achieve Your Target Band." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
