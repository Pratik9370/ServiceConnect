export const FormField = ({ label, name, className = "", ...props }) => (
  <label className={`block text-sm font-medium text-slate-700 ${className}`} htmlFor={name}>
    {label}
    <input id={name} name={name} className="form-input" {...props} />
  </label>
);
