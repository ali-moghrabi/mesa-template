import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getConfig } from "@/config/loader";
import { TwoFactorPrompt } from "@/components/auth/TwoFactorPrompt";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { layout, features, brand } = getConfig();

  return (
    <div>
      <Navbar />
      <main>{children}</main>
      <TwoFactorPrompt brandName={brand.name} />
      <Footer
        footer={layout.footer}
        newsletter={features.newsletter}
        cookieSettings={features.cookieBanner}
      />
    </div>
  );
}
