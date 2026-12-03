interface AdminSettingsSectionProps {
  settings: Record<string, string>
  busy: boolean
  onSave: (values: Record<string, string>) => Promise<void>
}

export function AdminSettingsSection({ settings, busy, onSave }: AdminSettingsSectionProps) {
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">CONFIGURATION</p>
          <h1 style={{ marginTop: 8 }}>Site settings</h1>
          <p className="dashboard-subtitle">
            Key-value metadata persisted in the Cloudflare D1 site_settings table.
          </p>
        </div>
      </div>

      <div className="form-card-panel">
        <form
          className="contact-form"
          onSubmit={(event) => {
            event.preventDefault()
            const formData = new FormData(event.currentTarget)
            void onSave({
              availability_note: String(formData.get('availability_note') || ''),
              contact_headline: String(formData.get('contact_headline') || ''),
            })
          }}
        >
          <div className="form-field full">
            <label htmlFor="setting-availability">Availability note</label>
            <input
              id="setting-availability"
              name="availability_note"
              defaultValue={settings.availability_note || ''}
              placeholder="e.g. Open to 2027 graduate & internship software engineering roles in Cape Town"
            />
          </div>
          <div className="form-field full">
            <label htmlFor="setting-headline">Contact headline note</label>
            <input
              id="setting-headline"
              name="contact_headline"
              defaultValue={settings.contact_headline || ''}
              placeholder="Optional headline stored in D1 site_settings"
            />
          </div>
          <div className="full">
            <button type="submit" className="button primary" disabled={busy}>
              {busy ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
