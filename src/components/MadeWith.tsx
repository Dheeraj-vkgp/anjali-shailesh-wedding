import logo from '../assets/img/myweddinginvitation-logo.png'

/** Small credit at the very bottom of the invitation. */
export default function MadeWith() {
  return (
    <footer className="madewith">
      <a href="https://myweddinginvitation.in" target="_blank" rel="noopener" aria-label="Made with myweddinginvitation.in">
        <span className="madewith__label">Made with</span>
        <img className="madewith__logo" src={logo} alt="myweddinginvitation" width={300} height={26} loading="lazy" />
        <span className="madewith__domain">myweddinginvitation.in</span>
      </a>
    </footer>
  )
}
