/**
 * LaunchKits Connect Framework
 * https://launchkits.dev
 * MIT License
 *
 * Stripe Connect integration: merchant onboarding, payment processing,
 * split payouts, refunds, and account management.
 */

import Stripe from 'stripe'

let _stripe: Stripe | null = null
function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not set')
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2026-04-22.dahlia' as never })
  }
  return _stripe
}
const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    return (getStripe() as unknown as Record<string | symbol, unknown>)[prop]
  },
})

// Merchant onboarding
export async function createConnectedAccount(email: string, businessType: 'individual' | 'company' = 'individual') {
  const account = await stripe.accounts.create({
    type: 'express',
    email,
    business_type: businessType,
    capabilities: {
      card_payments: { requested: true },
      transfers: { requested: true },
    },
  })
  return account
}

export async function createOnboardingLink(accountId: string, returnUrl: string, refreshUrl: string) {
  const link = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: refreshUrl,
    return_url: returnUrl,
    type: 'account_onboarding',
  })
  return link.url
}

export async function getAccountStatus(accountId: string) {
  const account = await stripe.accounts.retrieve(accountId)
  return {
    id: account.id,
    chargesEnabled: account.charges_enabled,
    payoutsEnabled: account.payouts_enabled,
    detailsSubmitted: account.details_submitted,
    requirements: account.requirements,
  }
}

// Payment processing
export async function createPaymentIntent(
  amountCents: number,
  currency: string = 'usd',
  connectedAccountId?: string,
  applicationFeeCents?: number,
  metadata?: Record<string, string>
) {
  const params: Stripe.PaymentIntentCreateParams = {
    amount: amountCents,
    currency,
    metadata: metadata || {},
  }
  if (connectedAccountId) {
    params.transfer_data = { destination: connectedAccountId }
    if (applicationFeeCents) params.application_fee_amount = applicationFeeCents
  }
  return stripe.paymentIntents.create(params)
}

export async function createCheckoutSession(
  lineItems: Array<{ name: string; amountCents: number; quantity: number }>,
  successUrl: string,
  cancelUrl: string,
  connectedAccountId?: string,
  applicationFeePct?: number,
  metadata?: Record<string, string>
) {
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: 'payment',
    success_url: successUrl,
    cancel_url: cancelUrl,
    line_items: lineItems.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.name },
        unit_amount: item.amountCents,
      },
      quantity: item.quantity,
    })),
    metadata: metadata || {},
  }
  if (connectedAccountId) {
    params.payment_intent_data = {
      transfer_data: { destination: connectedAccountId },
      ...(applicationFeePct ? { application_fee_amount: Math.round(lineItems.reduce((s, i) => s + i.amountCents * i.quantity, 0) * applicationFeePct / 100) } : {}),
    }
  }
  return stripe.checkout.sessions.create(params)
}

// Refunds
export async function createRefund(paymentIntentId: string, amountCents?: number, reason?: string) {
  return stripe.refunds.create({
    payment_intent: paymentIntentId,
    amount: amountCents,
    reason: reason as Stripe.RefundCreateParams.Reason || undefined,
  })
}

// Payouts
export async function getBalance(connectedAccountId?: string) {
  return stripe.balance.retrieve(undefined, connectedAccountId ? { stripeAccount: connectedAccountId } : undefined)
}

export async function listPayouts(connectedAccountId?: string, limit: number = 10) {
  return stripe.payouts.list({ limit }, connectedAccountId ? { stripeAccount: connectedAccountId } : undefined)
}

export { stripe }
