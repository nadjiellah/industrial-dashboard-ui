'use client'

interface SmaFooterProps {
  tick: number
}

export function SmaFooter({ tick }: SmaFooterProps) {
  return (
    <footer className="industria-footer">
      <div className="footer-left">
        <span>Industria·SMA v2.0</span>
        <div className="footer-sep" />
        <span>3 agents actifs</span>
        <div className="footer-sep" />
        <span>RFPredictor · I4.0</span>
      </div>
      <div className="footer-right">
        <span style={{ color: 'var(--ind-green)' }}>● Système opérationnel</span>
        <div className="footer-sep" />
        <span>Tick {tick}</span>
      </div>
    </footer>
  )
}
