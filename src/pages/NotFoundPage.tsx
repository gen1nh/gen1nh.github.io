import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Página não encontrada, Geninho';
    delete document.body.dataset.jump;
  }, []);

  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: '6rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: '46rem' }}>
        <h1
          style={{
            fontSize: 'clamp(3rem,9vw,6.5rem)',
            lineHeight: 0.98,
            letterSpacing: '-0.055em',
            fontWeight: 800,
            textWrap: 'balance',
          }}
        >
          Esta página não existe.
        </h1>
        <p
          style={{
            marginTop: '2rem',
            fontSize: 'clamp(1.2rem,2.4vw,1.55rem)',
            lineHeight: 1.5,
            color: 'var(--muted)',
          }}
        >
          O caminho pode ter mudado. Os projetos e os cases continuam no mesmo lugar.
        </p>
        <p className="btn-row" style={{ justifyContent: 'center', marginTop: '3rem' }}>
          <Link className="btn" to="/">
            Voltar ao início
          </Link>
          <Link className="btn btn-ghost" to="/#projetos">
            Ver projetos
          </Link>
          <Link className="btn btn-ghost" to="/cases/">
            Ler os cases
          </Link>
        </p>
      </div>
    </main>
  );
}
