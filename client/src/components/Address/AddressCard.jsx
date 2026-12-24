export default function AddressCard({ address, children }) {
  const { fullName, mobile, houseNo, area, landmark, city, state, pincode, addressType } = address;
  return (
    <div className="rounded-2xl border border-slate-300 bg-white p-5">
      <h3 className="text-lg font-bold">{fullName}</h3>
      <p>{mobile}</p>
      <p className="mt-2">{[houseNo, area, landmark].filter(Boolean).join(", ")}</p>
      <p>
        {city}, {state} {pincode}
      </p>
      <span className="mt-3 inline-block rounded-full bg-blue-100 px-4 py-1 text-sm text-blue-700">
        {addressType}
      </span>
      {children}
    </div>
  );
}
