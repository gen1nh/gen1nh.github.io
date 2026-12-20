import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ContactFooter } from '../components/ContactFooter';
import { FlowBeams } from '../components/motion/FlowBeams';
import { FadingStars } from '../components/motion/FadingStars';
import { StripeBentoCard } from '../components/motion/StripeBentoCard';
import { MotionReveal } from '../components/motion/MotionReveal';
import { initSharedChrome } from '../lib/sharedChrome';
import { initHomeMotion } from '../lib/homeMotion';
import { initGestor3D } from '../lib/gestor3d';

export function HomePage() {
  useEffect(() => {
    document.title = 'Genisson Souza Santana, UI/UX Designer em Lagarto';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        'Portfólio de Genisson Souza Santana, UI/UX Designer em Lagarto, Sergipe. Desenho desde 2021 e trabalho no Grupo José Augusto Vieira, a Maratá, com sistemas internos e apps para o agro.'
      );
    }

    const cleanupShared = initSharedChrome('home');
    const cleanupMotion = initHomeMotion();
    const cleanup3D = initGestor3D();

    return () => {
      cleanup3D();
      cleanupMotion();
      cleanupShared();
    };
  }, []);

  return (
    <>
      <a className="skip" href="#projetos">
        Pular para os projetos
      </a>

      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Geninho, início">
          Geninho
        </a>
        <nav aria-label="Principal">
          <a href="#projetos">Projetos</a>
          <Link to="/cases/">Cases</Link>
          <a href="#sobre">Sobre</a>
          <a href="#contato">Contato</a>
        </nav>
      </header>

      <a className="jump" id="jumpBtn" href="#projetos" aria-label="Descer para os projetos">
        <span id="jumpLabel">Projetos</span>
        <span className="jump-arrow" aria-hidden="true" />
      </a>

      <main>
        <section className="film" id="inicio" aria-label="Meu processo de trabalho">
          <div className="stage" id="stage">
            <div className="mist mist-a" aria-hidden="true" />
            <div className="mist mist-b" aria-hidden="true" />
            <div className="mist mist-c" aria-hidden="true" />
            <canvas id="gl3d" aria-hidden="true" />

            <article className="scene scene-open is-active" data-scene="">
              <div className="ac-aurora" aria-hidden="true" />
              <FlowBeams />
              <div className="ac-halo" aria-hidden="true" />
              <div className="open-copy">
                <h1>Geninho</h1>
                <p className="role">UI/UX Designer</p>
                <p className="lede">Eu desenho o fluxo antes da tela.</p>
                <p className="open-context">
                  Designer gráfico e UI/UX no <strong>Grupo José Augusto Vieira, a Maratá</strong>, desde outubro de
                  2024. Trabalho com <strong>sistemas internos</strong> e <strong>apps para o agro</strong>. Desenho
                  desde 2021.
                </p>
                <a className="btn open-cta" id="openCta" href="#projetos">
                  Ver projetos
                </a>
              </div>
              <div className="open-orbit" aria-hidden="true">
                <span className="orbit-chip oc1">Figma</span>
                <span className="orbit-chip oc2">Protótipo navegável</span>
                <span className="orbit-chip oc3">Design system</span>
                <span className="fig-cursor">
                  <i />
                  Geninho
                </span>
              </div>
              <button
                className="scroll-cue"
                type="button"
                data-goto-scene="1"
                aria-label="Rolar para ver o processo"
              >
                <span className="cue-text">Role pra ver o processo</span>
                <span className="cue-arrow" aria-hidden="true" />
              </button>
            </article>

            <article className="scene" data-scene="">
              <div className="copy">
                <h2>Uma tarefa chega.</h2>
                <p>
                  Primeiro, eu entendo <strong>o problema</strong>.
                </p>
              </div>
              <div className="visual" aria-hidden="true">
                <div className="task-phone">
                  <img
                    src="/images/gestor-sugestoes.webp"
                    width={375}
                    height={1031}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <div className="phone-notch" />
                </div>
                <div className="task-card glass">
                  <p>Melhorar o fluxo de quem está em campo.</p>
                </div>
              </div>
            </article>

            <article className="scene" data-scene="">
              <div className="copy">
                <h2>Penso como quem vai usar.</h2>
                <p>
                  O <strong>ambiente</strong> muda a tela.
                </p>
              </div>
              <div className="visual" aria-hidden="true">
                <div className="person-card glass">
                  <div className="avatar">
                    <span />
                  </div>
                  <div className="person-lines">
                    <i />
                    <i />
                  </div>
                </div>
                <p className="note n1">E se estiver no campo?</p>
                <p className="note n2">E se a internet cair?</p>
                <p className="note n3">O que ele faz hoje?</p>
              </div>
            </article>

            <article className="scene" data-scene="">
              <div className="copy">
                <h2>Depois, desenho.</h2>
                <p>
                  <strong>Estrutura</strong> antes da cor.
                </p>
              </div>
              <div className="visual lateral-visual" aria-hidden="true">
                <div className="wire-phone">
                  <span className="handle h1" />
                  <span className="handle h2" />
                  <span className="handle h3" />
                  <span className="handle h4" />
                  <span className="wire-notch" />
                  <div className="wire-head draw">
                    <i className="wire-back" />
                    <i className="wire-head-title" />
                    <i className="wire-chip" />
                  </div>
                  <div className="wire-months draw">
                    <i />
                    <i className="is-on" />
                    <i />
                    <i />
                  </div>
                  <div className="wire-summary draw">
                    <i className="wire-sum-title" />
                    <i className="wire-sum-bar">
                      <b />
                    </i>
                    <i className="wire-sum-line" />
                  </div>
                  <div className="wire-search draw" />
                  <div className="wire-rows">
                    <i className="draw" />
                    <i className="draw" />
                    <i className="draw" />
                  </div>
                  <span className="wire-fab draw" />
                  <div className="wire-bottom draw">
                    <i className="is-on" />
                    <i />
                  </div>
                </div>
              </div>
            </article>

            <article className="scene scene-proto" data-scene="">
              <div className="copy">
                <h2>Coloco para funcionar.</h2>
                <p>
                  No <strong>Gestor</strong>, o protótipo é a tela de verdade. É <strong>mexendo</strong> que eu
                  enxergo. A IA, quando entra, entra como <strong>alternativa</strong>. Quem decide{' '}
                  <strong>sou eu</strong>.
                </p>
                <div className="ai-alt">
                  <p>
                    Outro caminho que eu uso: peço pra IA imaginar o fluxo e apontar onde pode travar. Comparo com o
                    que desenhei e decido.
                  </p>
                  <p className="ai-names">Claude, Gemini e GPT</p>
                </div>
              </div>
              <div className="visual lateral-visual" aria-hidden="true">
                <div className="proto-phones">
                  <div className="proto-phone main-phone">
                    <img
                      src="/images/gestor-planejamentos.webp"
                      width={375}
                      height={1797}
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  </div>
                  <div className="proto-phone side-phone">
                    <img
                      src="/images/gestor-sugestoes.webp"
                      width={375}
                      height={1031}
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </article>

            <article className="scene" data-scene="">
              <div className="copy">
                <h2>Converso e ajusto.</h2>
                <p>
                  Onde a pessoa <strong>trava</strong>?
                </p>
              </div>
              <div className="visual" aria-hidden="true">
                <div className="talk-stage">
                  <div className="talk-screen">
                    <img
                      src="/images/gestor-finalizado.webp"
                      width={375}
                      height={1355}
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  </div>
                  <div className="fig-comment fc1">
                    <span className="fig-avatar" aria-hidden="true">
                      M
                    </span>
                    <p>
                      Aqui ficou claro.<span className="fig-live-dot" aria-hidden="true" />
                    </p>
                  </div>
                  <div className="fig-comment fc2">
                    <span className="fig-avatar alt" aria-hidden="true">
                      G
                    </span>
                    <p>
                      Consigo fazer sozinho.<span className="fig-live-dot" aria-hidden="true" />
                    </p>
                  </div>
                </div>
              </div>
            </article>

            <article className="scene scene-end" data-scene="">
              <FadingStars density={46} />
              <div className="end-copy">
                <h2>Não apenas uma tela bonita.</h2>
                <p>
                  Uma tela <strong>usável, dinâmica e intuitiva</strong>.
                </p>
              </div>
            </article>

            <nav className="timeline" aria-label="Etapas do processo">
              <span className="tl-mobile-status" aria-hidden="true">
                <span className="tl-mobile-num" id="tlMobileNum">01</span>
                <span className="tl-mobile-sep">/06</span>
                <span className="tl-mobile-name" id="tlMobileName">A tarefa</span>
              </span>
              <div className="tl-rail">
                <span className="tl-track" aria-hidden="true">
                  <span className="tl-fill" id="tlFill" />
                </span>
                <button type="button" className="tl-step" data-goto-scene="1" aria-label="Ir para a etapa 1, A tarefa">
                  <span className="tl-dot" aria-hidden="true" />
                  <span className="tl-label"><span className="tl-num">01</span> A tarefa</span>
                </button>
                <button type="button" className="tl-step" data-goto-scene="2" aria-label="Ir para a etapa 2, Quem usa">
                  <span className="tl-dot" aria-hidden="true" />
                  <span className="tl-label"><span className="tl-num">02</span> Quem usa</span>
                </button>
                <button type="button" className="tl-step" data-goto-scene="3" aria-label="Ir para a etapa 3, O desenho">
                  <span className="tl-dot" aria-hidden="true" />
                  <span className="tl-label"><span className="tl-num">03</span> O desenho</span>
                </button>
                <button type="button" className="tl-step" data-goto-scene="4" aria-label="Ir para a etapa 4, O protótipo">
                  <span className="tl-dot" aria-hidden="true" />
                  <span className="tl-label"><span className="tl-num">04</span> O protótipo</span>
                </button>
                <button type="button" className="tl-step" data-goto-scene="5" aria-label="Ir para a etapa 5, A conversa">
                  <span className="tl-dot" aria-hidden="true" />
                  <span className="tl-label"><span className="tl-num">05</span> A conversa</span>
                </button>
                <button type="button" className="tl-step" data-goto-scene="6" aria-label="Ir para a etapa 6, A entrega">
                  <span className="tl-dot" aria-hidden="true" />
                  <span className="tl-label"><span className="tl-num">06</span> A entrega</span>
                </button>
              </div>
            </nav>

            <div className="sr-only">
              <h2>Detalhes do meu processo</h2>
              <ol>
                <li>
                  Uma tarefa chega, por exemplo melhorar o fluxo de quem está em campo. Primeiro eu entendo o problema.
                </li>
                <li>
                  Penso como quem vai usar e imagino os cenários: e se estiver no campo, e se a internet cair, o que
                  ele faz hoje.
                </li>
                <li>Depois eu desenho o wireframe. Estrutura antes da cor.</li>
                <li>
                  Coloco para funcionar num protótipo navegável, do Gestor, o mesmo projeto da tarefa. É mexendo que eu
                  enxergo. Outro caminho que eu uso é pedir pra IA imaginar o fluxo e apontar onde pode travar, com
                  Claude, Gemini ou GPT. Comparo com o que desenhei e decido. A IA é uma alternativa dentro do processo,
                  não quem desenha por mim.
                </li>
                <li>Converso com quem usa e com a equipe, ajusto onde a pessoa trava.</li>
                <li>Entrego não apenas uma tela bonita, mas uma tela usável, dinâmica e intuitiva.</li>
              </ol>
            </div>
          </div>
        </section>

        <section className="projects" id="projetos" tabIndex={-1} aria-labelledby="titulo-projetos">
          <div className="wrap">
            <h2 className="section-title" id="titulo-projetos" data-reveal="">
              Projetos no trabalho.
            </h2>
            <p className="section-lede" data-reveal="">
              Começo pelo Gestor, o case que mostra meu trabalho com tela real. Depois vêm os outros produtos que
              desenhei na Maratá.
            </p>

            <div className="project-grid work-grid">
              <StripeBentoCard index={0}>
                <div className="project-art art-gestor" aria-hidden="true">
                  <div className="cover-phone cover-main">
                    <img
                      src="/images/gestor-capa.webp"
                      width={280}
                      height={642}
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  </div>
                  <div className="cover-phone cover-side">
                    <img
                      src="/images/gestor-sugestoes.webp"
                      width={375}
                      height={1031}
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  </div>
                </div>
                <h3>
                  <Link className="card-link" to="/cases/#gestor">
                    Gestor
                  </Link>
                </h3>
                <p>
                  App de campo para acompanhar os serviços e planejar o mês sem depender da planilha feita na mão. O
                  case mostra as <strong>telas reais</strong> do meu Figma.
                </p>
              </StripeBentoCard>

              <StripeBentoCard index={1}>
                <div className="project-art art-fundacao" aria-hidden="true">
                  <div className="cover-browser">
                    <div className="browser-bar">
                      <i />
                      <i />
                      <i />
                      <span>fundacaojav.com.br</span>
                    </div>
                    <div className="fundacao-screen">
                      <span className="fundacao-name">Fundação José Augusto Vieira</span>
                      <strong>
                        Transformando o aprender em uma <em>experiência significativa</em>
                      </strong>
                      <span className="fundacao-numbers">
                        <span>
                          <b>+26 mil</b>crianças e adolescentes
                        </span>
                        <span>
                          <b>+33 anos</b>de história
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
                <h3>
                  <a
                    className="card-link card-link-external"
                    href="https://www.fundacaojav.com.br/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Fundação JAV<span className="sr-only"> (abre em outra aba)</span>
                  </a>
                </h3>
                <p>
                  O site institucional da Fundação José Augusto Vieira, com <strong>design meu</strong>. Está no ar.
                </p>
              </StripeBentoCard>

              <StripeBentoCard index={2}>
                <div className="project-art art-agro" aria-hidden="true">
                  <div className="cover-phone">
                    <img
                      src="/images/eagro.webp"
                      width={499}
                      height={1080}
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  </div>
                </div>
                <h3>
                  <a
                    className="card-link card-link-external"
                    href="https://play.google.com/store/apps/details?id=com.marataapps.eagro"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    e-agro<span className="sr-only"> (abre em outra aba)</span>
                  </a>
                </h3>
                <p>
                  Sistema para a rotina de quem trabalha no agro. Eu desenhei o <strong>fluxo e as telas</strong> do
                  app, que está publicado na Google Play.
                </p>
              </StripeBentoCard>

              <StripeBentoCard index={3}>
                <div className="project-art art-talentos" aria-hidden="true">
                  <div className="cover-phone cover-ui cover-ui-talentos">
                    <span className="ui-kicker">Uso interno</span>
                    <strong className="ui-title">Talentos Maratá</strong>
                    <div className="ui-list">
                      <div className="ui-row">
                        <span className="ui-badge is-green">Triagem</span>
                        <b>Analista de Dados</b>
                        <small>14 perfis ativos</small>
                      </div>
                      <div className="ui-row">
                        <span className="ui-badge">Entrevista</span>
                        <b>Eng. de Produção</b>
                        <small>6 finalistas</small>
                      </div>
                      <div className="ui-row">
                        <span className="ui-badge">Banco</span>
                        <b>Operação Agro</b>
                        <small>Atualizado hoje</small>
                      </div>
                    </div>
                  </div>
                </div>
                <h3>Talentos Maratá</h3>
                <p>
                  Banco de talentos usado no recrutamento da empresa. É <strong>uso interno</strong>, então não tem
                  página pública para abrir.
                </p>
              </StripeBentoCard>

              <StripeBentoCard index={4}>
                <div className="project-art art-intranet" aria-hidden="true">
                  <div className="cover-phone cover-ui cover-ui-intranet">
                    <span className="ui-kicker">Uso interno</span>
                    <strong className="ui-title">Intranet JAV</strong>
                    <div className="ui-tiles">
                      <span><b>Avisos</b><small>3 novos</small></span>
                      <span><b>Ramais</b><small>Unidades</small></span>
                      <span><b>RH</b><small>Solicitações</small></span>
                      <span><b>Agenda</b><small>Semana</small></span>
                    </div>
                    <div className="ui-banner">
                      <b>Comunicado interno</b>
                      <small>Portal diário da equipe</small>
                    </div>
                  </div>
                </div>
                <h3>Intranet JAV</h3>
                <p>
                  Portal interno que a equipe usa no dia a dia. Também é <strong>uso interno</strong>, sem link público.
                </p>
              </StripeBentoCard>
            </div>

            <h2 className="section-title own-title" data-reveal="">
              Projetos próprios.
            </h2>
            <p className="section-lede" data-reveal="">
              O que eu crio porque tenho necessidade.
            </p>

            <div className="project-grid">
              <StripeBentoCard index={0}>
                <div className="project-art art-pincel" aria-hidden="true">
                  <div className="cover-browser">
                    <div className="browser-bar">
                      <i />
                      <i />
                      <i />
                      <span>pincel-guia.vercel.app</span>
                    </div>
                    <img
                      src="/images/pincel-guia.webp"
                      width={1200}
                      height={650}
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  </div>
                </div>
                <h3>
                  <Link className="card-link" to="/cases/#pincel-guia">
                    Pincel Guia
                  </Link>
                </h3>
                <p>
                  Estúdio gratuito para pintura de miniaturas, com cursos, mistura de tintas e estudo de cor. Está no ar
                  e o case mostra a <strong>tela real</strong>.
                </p>
              </StripeBentoCard>

              <StripeBentoCard index={1}>
                <div className="project-art art-kotonoha" aria-hidden="true">
                  <div className="cover-phone cover-ui cover-ui-kotonoha">
                    <span className="ui-kicker">Revisão SRS</span>
                    <span className="cover-kanji" lang="ja">
                      言
                    </span>
                    <strong className="ui-title">Kotonoha</strong>
                    <span className="ui-sub">ことば · palavra</span>
                    <div className="ui-progress">
                      <span style={{ width: '70%' }} />
                    </div>
                    <small className="ui-meta">14 de 20 revisões hoje</small>
                  </div>
                </div>
                <h3>
                  <a
                    className="card-link card-link-external"
                    href="https://github.com/gen1nh/kotonoha"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Kotonoha<span className="sr-only"> (abre em outra aba)</span>
                  </a>
                </h3>
                <p>
                  App pessoal para aprender japonês, com microlições e revisão espaçada. Está{' '}
                  <strong>em construção</strong> e o código está aberto no GitHub.
                </p>
              </StripeBentoCard>

              <StripeBentoCard index={2}>
                <div className="project-art art-weight" aria-hidden="true">
                  <div className="cover-phone cover-ui cover-ui-weight">
                    <span className="ui-kicker">Meta de peso</span>
                    <strong className="ui-metric">66,4 kg</strong>
                    <span className="ui-sub">63 → 70 kg</span>
                    <div className="ui-progress is-blue">
                      <span style={{ width: '52%' }} />
                    </div>
                    <div className="ui-meals">
                      <span className="is-done">Café da manhã</span>
                      <span className="is-done">Almoço</span>
                      <span>Jantar</span>
                    </div>
                  </div>
                </div>
                <h3>WeightGoal</h3>
                <p>
                  App que fiz para acompanhar minha meta de peso e organizar as refeições. É de{' '}
                  <strong>uso pessoal</strong> e continua em evolução.
                </p>
              </StripeBentoCard>

              <StripeBentoCard index={3}>
                <div className="project-art art-nodecam" aria-hidden="true">
                  <div className="cover-phone">
                    <img
                      src="/images/nodecam.webp"
                      width={560}
                      height={1172}
                      loading="lazy"
                      decoding="async"
                      alt=""
                    />
                  </div>
                </div>
                <h3>NodeCam</h3>
                <p>
                  Monitoramento e timelapse para minha impressora 3D de resina, <strong>sem deixar o PC ligado</strong>.
                  Projeto pessoal, feito para o meu uso.
                </p>
              </StripeBentoCard>
            </div>
          </div>
        </section>

        <section className="about" id="sobre" tabIndex={-1} aria-labelledby="titulo-sobre">
          <MotionReveal className="wrap about-grid">
            <h2 className="section-title" id="titulo-sobre">
              Eu gosto de criar enquanto vou mexendo.
            </h2>
            <div className="about-copy">
              <p>
                Sou designer gráfico e UI/UX no Grupo José Augusto Vieira, a Maratá, desde outubro de 2024. Desenho
                desde 2021.
              </p>
              <p>
                Trabalho com sistemas internos, dashboards e apps para o agro, pensando em quem usa em campo e em quem
                confere tudo no escritório. Quando tenho uma necessidade, eu crio a tela, o código, o site ou o app.
              </p>
              <p className="skills">
                No trabalho, desenho no Figma com componentes próprios e protótipo navegável, como no Gestor. Nos
                projetos próprios, uso JavaScript e React para colocar a tela de pé.
              </p>
            </div>
          </MotionReveal>
        </section>

        <ContactFooter />
      </main>
    </>
  );
}
