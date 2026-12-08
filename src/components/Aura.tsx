// Soft blurred color fields that drift on their own and lean toward the pointer.
export function Aura({ intense = false }: { intense?: boolean }) {
  return (
    <div className={`aura${intense ? ' aura--intense' : ''}`} aria-hidden="true">
      <span className="aura__blob aura__blob--1" />
      <span className="aura__blob aura__blob--2" />
      <span className="aura__blob aura__blob--3" />
    </div>
  );
}

export function Grain() {
  return <div className="grain" aria-hidden="true" />;
}
