/**
 * Public app surface smoke tests.
 */
import { describe, expect, mock, test } from "bun:test";
import * as prefetchRoute from "@/app/api/prefetch-images/[...rest]/route";
import ComponentsIndexPage from "@/app/components/page";
import * as biomeLint from "@/scripts/biome-lint.mjs";
import * as devLocalhost from "@/scripts/dev-localhost.mjs";
import * as devLocalhostInfo from "@/scripts/dev-localhost-info.mjs";
import "@/scripts/docstring-coverage.mjs";

mock.module("next/font/google", () => ({
  Geist: () => ({ className: "font-geist", variable: "--font-geist" }),
  Geist_Mono: () => ({
    className: "font-geist-mono",
    variable: "--font-geist-mono",
  }),
  Source_Code_Pro: () => ({
    className: "font-source-code",
    variable: "--font-source-code",
  }),
  Source_Sans_3: () => ({
    className: "font-source-sans",
    variable: "--font-source-sans",
  }),
  Source_Serif_4: () => ({
    className: "font-source-serif",
    variable: "--font-source-serif",
  }),
}));

mock.module("next/image", () => ({
  default: "img",
}));

mock.module("next/link", () => ({
  default: "a",
}));

mock.module("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ prefetch: () => undefined, push: () => undefined }),
}));

describe("public app surface", () => {
  test("exports route metadata and app pages", async () => {
    const [
      chatRoute,
      healthRoute,
      billingPage,
      cartPage,
      checkoutPage,
      componentsPage,
      dashboardPage,
      elementsPage,
      errorPage,
      globalErrorPage,
      knowledgeBasePage,
      layout,
      manifest,
      notFoundPage,
      orderCompletePage,
      orderHistoryPage,
      homePage,
      privacyPage,
      profilePage,
      robots,
      tailwindCssPage,
      tailwindCssSsrPage,
      termsPage,
      uiKitPage,
      openRouterChat,
    ] = await Promise.all([
      import("@/app/api/chat/route"),
      import("@/app/api/health/route"),
      import("@/app/billing/page"),
      import("@/app/cart/page"),
      import("@/app/checkout/page"),
      import("@/app/components/components-page"),
      import("@/app/dashboard/page"),
      import("@/app/elements/page"),
      import("@/app/error"),
      import("@/app/global-error"),
      import("@/app/knowledge-base/page"),
      import("@/app/layout"),
      import("@/app/manifest"),
      import("@/app/not-found"),
      import("@/app/order-complete/page"),
      import("@/app/order-history/page"),
      import("@/app/page"),
      import("@/app/privacy/page"),
      import("@/app/profile/page"),
      import("@/app/robots"),
      import("@/app/tailwindcss/page"),
      import("@/app/tailwindcss-ssr/page"),
      import("@/app/terms/page"),
      import("@/app/ui-kit/page"),
      import("@/lib/openrouter-chat"),
    ]);

    expect(chatRoute.maxDuration).toBe(60);
    expect(chatRoute.POST).toBe(openRouterChat.handleAccessibilityChatPost);
    expect(typeof healthRoute.GET).toBe("function");
    expect(layout.metadata).toBeDefined();
    expect(privacyPage.metadata).toBeDefined();
    expect(termsPage.metadata).toBeDefined();
    expect(manifest.default()).toMatchObject({ name: expect.any(String) });
    expect(prefetchRoute.dynamic).toBe("force-static");
    expect(typeof prefetchRoute.GET).toBe("function");
    expect(robots.default()).toBeDefined();

    const pages = [
      billingPage.default,
      cartPage.default,
      checkoutPage.default,
      componentsPage.default,
      ComponentsIndexPage,
      dashboardPage.default,
      elementsPage.default,
      errorPage.default,
      globalErrorPage.default,
      knowledgeBasePage.default,
      layout.default,
      notFoundPage.default,
      orderCompletePage.default,
      orderHistoryPage.default,
      homePage.default,
      privacyPage.default,
      profilePage.default,
      tailwindCssPage.default,
      tailwindCssSsrPage.default,
      termsPage.default,
      uiKitPage.default,
    ];

    expect(pages.every((page) => typeof page === "function")).toBe(true);
  });

  test("exports shared component and library surfaces", async () => {
    const [
      accessibility,
      backToTop,
      indicator,
      colorScheme,
      dateYearInline,
      link,
      logo,
      ctaSection,
      hero,
      heroSlider,
      liveChat,
      logoCarousel,
      pricingTable,
      productGrid,
      serviceGrid,
      sinkDemos,
      tokenMatrix,
      useMobile,
      prompt,
      resolveModel,
      projectModule,
    ] = await Promise.all([
      import("@/components/accessibility"),
      import("@/components/accessibility/back-to-top"),
      import("@/components/accessibility/indicator"),
      import("@/components/color-scheme"),
      import("@/components/date-year-inline"),
      import("@/components/link"),
      import("@/components/logo"),
      import("@/components/marketing/cta-section"),
      import("@/components/marketing/hero"),
      import("@/components/marketing/hero-slider"),
      import("@/components/marketing/live-chat"),
      import("@/components/marketing/logo-carousel"),
      import("@/components/marketing/pricing-table"),
      import("@/components/marketing/product-grid"),
      import("@/components/marketing/service-grid"),
      import("@/components/sink-demos"),
      import("@/components/tailwindcss/token-matrix"),
      import("@/hooks/use-mobile"),
      import("@/lib/accessibility-chat-system-prompt"),
      import("@/lib/openrouter-resolve-model"),
      import("@/project"),
    ]);

    const components = [
      accessibility.default,
      backToTop.default,
      indicator.default,
      colorScheme.default,
      dateYearInline.default,
      link.default,
      logo.default,
      ctaSection.default,
      hero.default,
      heroSlider.default,
      liveChat.default,
      logoCarousel.default,
      pricingTable.default,
      productGrid.default,
      serviceGrid.default,
      sinkDemos.SinkDemosCanvas,
      sinkDemos.SinkDemosDialog,
      tokenMatrix.TailwindTokenMatrix,
    ];

    expect(components.every((component) => component != null)).toBe(true);
    expect(typeof useMobile.useIsMobile).toBe("function");
    expect(prompt.ACCESSIBILITY_CHAT_SYSTEM_PROMPT).toContain("accessibility");
    expect(typeof resolveModel.resolveOpenRouterModelId).toBe("function");
    expect(projectModule.project).toMatchObject({ title: expect.any(String) });
    expect(biomeLint.buildBiomeArgs(["--fix"])).toEqual(["check", ".", "--write"]);
    expect(typeof biomeLint.runBiomeLint).toBe("function");
    expect(typeof devLocalhost.main).toBe("function");
    expect(devLocalhostInfo.getDevLocalhostInfo("/tmp/example-app")).toMatchObject({
      host: "example-app.localhost",
    });
  });
});
