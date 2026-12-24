import { getAddresses } from "../../api/addressApi";
import { useList } from "../../hooks/useList";
import AddressForm from "../../components/Address/AddressForm";
import AddressCard from "../../components/Address/AddressCard";

export default function Addresses() {
  const { items: addresses, reload, loading } = useList(getAddresses);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 text-3xl font-bold">Saved Addresses</h1>
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-8 shadow-xl">
          <h2 className="mb-6 text-2xl font-bold">Add New Address</h2>
          <AddressForm onSaved={reload} />
        </section>
        <div className="space-y-5">
          {!loading && !addresses.length && <p>No addresses saved yet.</p>}
          {addresses.map((address) => (
            <AddressCard key={address._id} address={address} />
          ))}
        </div>
      </div>
    </main>
  );
}
