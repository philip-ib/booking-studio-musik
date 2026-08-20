/**
 * FormField — wrapper label + kontrol form dengan gaya konsisten.
 * Props:
 *   label    {string}
 *   id       {string}   dihubungkan ke htmlFor; kontrol di children harus memakai id yang sama
 *   children {ReactNode} kontrol input/select (boleh berisi hint tambahan)
 */
export default function FormField({ label, id, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-600 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}
