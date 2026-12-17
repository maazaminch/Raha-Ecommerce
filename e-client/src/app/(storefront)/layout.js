import StorefrontHeader from "@/components/storefront/storefront-header";
import StorefrontFooter from "@/components/storefront/storefront-footer";
import AiChatWidget from "@/features/ai/components/ai-chat-widget";

export const metadata = {
  title: "Raha | راحة",
  description: "We bring raha to our customers",
};

export default function StorefrontLayout({ children }) {
  return (
    <>
      <StorefrontHeader />
      {children}
      <StorefrontFooter />
      <AiChatWidget />
    </>
  );
}
