import './QuoteSummary.css'

export default function QuoteSummary({ data }) {
  const d = data
  const driver = d.primary_driver ?? {}
  const vehicles = d.vehicles ?? []
  const insurance = d.current_insurance ?? {}
  const coverage = d.coverage_preferences ?? {}
  const additionalDrivers = d.additional_drivers ?? []

  return (
    <div className="summary">
      <div className="summary-header">
        <img src="/shield.svg" alt="" className="summary-icon" />
        <div>
          <div className="summary-title">Quote Summary</div>
          <div className="summary-subtitle">All set! Here's what we collected.</div>
        </div>
      </div>

      <Section title="Primary Driver">
        <Row label="Name" value={driver.name} />
        <Row label="Age" value={driver.age} />
        <Row label="Gender" value={capitalize(driver.gender)} />
        <Row label="Marital Status" value={capitalize(driver.marital_status)} />
        <Row label="ZIP Code" value={driver.zip_code} />
        <Row label="Years Licensed" value={driver.years_licensed} />
        <Row label="DUI on Record" value={driver.dui ? 'Yes' : 'No'} />
        {driver.accidents?.length > 0 && (
          <Row label="Accidents" value={`${driver.accidents.length} reported`} />
        )}
        {driver.violations?.length > 0 && (
          <Row label="Violations" value={`${driver.violations.length} reported`} />
        )}
      </Section>

      {additionalDrivers.length > 0 && (
        <Section title="Additional Drivers">
          {additionalDrivers.map((ad, i) => (
            <Row
              key={i}
              label={ad.name || `Driver ${i + 2}`}
              value={`Age ${ad.age}${ad.license_status ? ` · ${ad.license_status}` : ''}`}
            />
          ))}
        </Section>
      )}

      <Section title={`Vehicle${vehicles.length > 1 ? 's' : ''}`}>
        {vehicles.map((v, i) => (
          <div key={i} className={i > 0 ? 'vehicle-separator' : ''}>
            {vehicles.length > 1 && <div className="vehicle-label">Vehicle {i + 1}</div>}
            <Row label="Year / Make / Model" value={[v.year, v.make, v.model].filter(Boolean).join(' ')} />
            <Row label="Primary Use" value={capitalize(v.use)} />
            <Row label="Annual Miles" value={v.annual_miles ? v.annual_miles.toLocaleString() : undefined} />
            <Row label="Ownership" value={capitalize(v.ownership)} />
            {v.lienholder && <Row label="Lienholder" value={v.lienholder} />}
          </div>
        ))}
      </Section>

      <Section title="Insurance History">
        <Row label="Currently Insured" value={insurance.currently_insured ? 'Yes' : 'No'} />
        {insurance.currently_insured && (
          <>
            <Row label="Carrier" value={insurance.carrier} />
            <Row label="Years Continuous" value={insurance.years_continuous} />
          </>
        )}
        {!insurance.currently_insured && insurance.lapse_months > 0 && (
          <Row label="Lapse" value={`${insurance.lapse_months} month(s)`} />
        )}
      </Section>

      <Section title="Coverage Preferences">
        <Row label="Coverage Level" value={capitalize(coverage.coverage_level)} />
        {coverage.deductible > 0 && (
          <Row label="Deductible" value={`$${coverage.deductible.toLocaleString()}`} />
        )}
        <Row label="Roadside Assistance" value={coverage.roadside_assistance ? 'Yes' : 'No'} />
        <Row label="Rental Reimbursement" value={coverage.rental_reimbursement ? 'Yes' : 'No'} />
      </Section>

      <div className="summary-footer">
        An agent will reach out shortly with your personalized quote.
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="summary-section">
      <div className="section-title">{title}</div>
      <div className="section-body">{children}</div>
    </div>
  )
}

function Row({ label, value }) {
  if (value === undefined || value === null || value === '') return null
  return (
    <div className="summary-row">
      <span className="row-label">{label}</span>
      <span className="row-value">{String(value)}</span>
    </div>
  )
}

function capitalize(str) {
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, ' ')
}
