import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PageEntrance } from "@/components/layout/page-entrance";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { Toast } from "@/components/ui/toast";
import { ShopProvider } from "@/features/shop/shop-provider";
import { CompareTray } from "@/features/compare/compare-tray";
import { getShopState } from "@/services/shop";
import { getSettings } from "@/services/settings";
import { Suspense } from "react";

export default async function SiteLayout({ children }) {
  // Not awaited: the shell renders immediately and visitor-specific bits stream in.
  const shopState = getShopState();
  // Cached with the settings tag, so this stays in the static shell.
  const settings = await getSettings();
  const announce = settings.showAnnouncement && Boolean(settings.announcement);
  return (
    <ShopProvider statePromise={shopState}>
      <div className={announce ? "has-announcement contents" : "contents"}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-control focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <SiteHeader />
      <div className="flex min-h-dvh flex-col">
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
      <Toast />
      {/* These read the pathname; Suspense keeps routes with request-time params renderable. */}
      <Suspense fallback={null}>
        <CompareTray />
      </Suspense>
      <Suspense fallback={null}>
        <SmoothScroll />
        <PageEntrance />
      </Suspense>
      </div>
    </ShopProvider>
  );
}
