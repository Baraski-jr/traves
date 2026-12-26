import Field from './Field.jsx';

// used to make a booking and to edit one
export default function TravellerFields({ value, onChange, errors = {} }) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });

  return (
    <>
      <div className="two" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Field label="Adults" type="number" min="1" max="20" required value={value.adults} onChange={set('adults')} error={errors.adults} />
        <Field label="Children" type="number" min="0" max="19" required value={value.children} onChange={set('children')} error={errors.children} />
      </div>
      <Field
        label="Phone number"
        type="tel"
        placeholder="+220"
        pattern="\+?[0-9 ]{7,20}"
        title="7 to 20 digits, may start with +"
        required
        value={value.phone}
        onChange={set('phone')}
        error={errors.phone}
      />
    </>
  );
}
