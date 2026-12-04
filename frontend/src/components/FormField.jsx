// Campo de formulário reutilizável: rótulo + input (ou select) + mensagem de erro
function FormField({ id, label, error, as = 'input', children, ...inputProps }) {
  const Control = as

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      >
        {children}
      </Control>
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  )
}

export default FormField
