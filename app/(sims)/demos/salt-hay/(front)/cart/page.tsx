import { Checkout } from "../../_ui/Checkout";

export const metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="sh-wrap sh-page">
      <header className="sh-pagehead">
        <p className="sh-eyebrow">Cart and checkout</p>
        <h1>Your cart</h1>
        <p className="sh-lede">
          Pick a harvest day and a pickup window, or shore delivery. We pull your order at that morning&rsquo;s low tide.
        </p>
      </header>
      <Checkout />
    </div>
  );
}
