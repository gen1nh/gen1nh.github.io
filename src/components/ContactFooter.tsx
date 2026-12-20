import { FadingStars } from './motion/FadingStars';
import { MotionReveal } from './motion/MotionReveal';

export function ContactFooter() {
  return (
    <>
      <section className="contact on-night" id="contato" tabIndex={-1} aria-labelledby="titulo-contato">
        <FadingStars density={32} />
        <MotionReveal className="wrap">
          <h2 id="titulo-contato">Vamos conversar?</h2>
          <p className="lede">
            Se você tem um produto para desenhar, um fluxo travado ou uma tela que ninguém entende, me chama.
          </p>
          <div className="contact-links">
            <a href="https://www.linkedin.com/in/gen1nh/" target="_blank" rel="noopener noreferrer">
              <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  fill="currentColor"
                  d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5ZM.22 8.09h4.56V23H.22V8.09ZM8.34 8.09h4.37v2.04h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 7v8.24h-4.55v-7.3c0-1.74-.03-3.99-2.43-3.99-2.44 0-2.81 1.9-2.81 3.86V23H8.34V8.09Z"
                />
              </svg>
              LinkedIn
              <span className="ext-arrow" aria-hidden="true" />
              <span className="sr-only"> (abre em outra aba)</span>
            </a>
            <a href="https://github.com/gen1nh" target="_blank" rel="noopener noreferrer">
              <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  fill="currentColor"
                  d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.79 1.08.79 2.18 0 1.57-.01 2.84-.01 3.22 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
                />
              </svg>
              GitHub
              <span className="ext-arrow" aria-hidden="true" />
              <span className="sr-only"> (abre em outra aba)</span>
            </a>
          </div>
        </MotionReveal>
      </section>
      <footer className="site-foot">Genisson Souza Santana. Lagarto, Sergipe.</footer>
    </>
  );
}
