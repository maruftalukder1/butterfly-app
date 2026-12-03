// ============================================================================
// Butterfly Premium Billing Service (UI / Demo Stub)
// ----------------------------------------------------------------------------
// TODO(Payments): Wire real checkout provider (e.g. Stripe Checkout / RevenueCat) here:
//   - Create checkout session via backend endpoint /api/checkout
//   - Redirect or present payment sheet
//   - Listen for webhook / entitlement sync before granting premium status
// ============================================================================

export type BillingCycle = "monthly" | "yearly";

export interface CheckoutResult {
  status: "coming_soon";
  plan: BillingCycle;
  message: string;
}

export async function startDemoCheckout(
  plan: BillingCycle
): Promise<CheckoutResult> {
  // TODO(Payments): Replace with real Stripe/RevenueCat checkout flow
  await new Promise((resolve) => setTimeout(resolve, 250));
  return {
    status: "coming_soon",
    plan,
    message:
      "Checkout coming soon! Butterfly Premium payments are in demo preview right now — no charge was made.",
  };
}
