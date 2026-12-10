import { OrderView } from "../../_ui/OrderView";

export const metadata = { title: "Your order" };

export default function OrderPage() {
  return (
    <div className="sh-wrap sh-page">
      <header className="sh-pagehead">
        <p className="sh-eyebrow">Order status</p>
        <h1>Your order</h1>
      </header>
      <OrderView />
    </div>
  );
}
