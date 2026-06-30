import BrandingPanel from './BrandingPanel'

export const AuthLayout = ({ children }) => {
  return (
    <div className="auth-page">
      <div className="auth-shell">
        <BrandingPanel />

        <section className="auth-content-panel">{children}</section>
      </div>
    </div>
  )
}
