import { useState } from "react";
import { getAddresses } from "../../api/addressApi";
import { useList } from "../../hooks/useList";
import { useCart } from "../../context/CartContext";
import AddressCard from "../Address/AddressCard";
import AddressForm from "../Address/AddressForm";

export default function CheckoutForm() {
  const { shippingAddress, setShippingAddress } = useCart();
  const { items: addresses, reload, loading } = useList(getAddresses);
  const [showForm, setShowForm] = useState(false);

  function selectNewAddress(address) {
    setShippingAddress(address);
    setShowForm(false);
    reload();
  }

  if (loading) return <p>Loading addresses…</p>;

  return (
    <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-lg">
      <h2 className="text-2xl font-bold text-slate-900">Delivery Address</h2>
      {addresses.map((address) => {
        const selected = address._id === shippingAddress?._id;
        return (
          <AddressCard key={address._id} address={address}>
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => setShippingAddress(address)}
              className="mt-4 block rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white aria-pressed:bg-green-700"
            >
              {selected ? "Selected" : "Use this Address"}
            </button>
          </AddressCard>
        );
      })}
      {showForm ? (
        <AddressForm onSaved={selectNewAddress} onCancel={() => setShowForm(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white"
        >
          {addresses.length ? "+ Add New Address" : "+ Add Your First Address"}
        </button>
      )}
    </section>
  );
}
