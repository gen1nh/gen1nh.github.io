import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ContactFooter } from '../components/ContactFooter';
import { IPhoneProStage } from '../components/IPhoneProStage';
import { StripeBentoCard } from '../components/motion/StripeBentoCard';
import { MotionReveal } from '../components/motion/MotionReveal';
import { initSharedChrome } from '../lib/sharedChrome';

const PROCESS_STEPS = [
  {
    num: '01',
    label: 'A tarefa',
    title: 'Primeiro, eu entendo o problema.',
    desc: 'Antes de abrir o Figma, eu mergulho na demanda real — como melhorar o planejamento mensal de quem trabalha em campo sem depender de planilhas manuais.',
    tag: 'DISCOVERY · CONTEXTO',
  },
  {
    num: '02',
    label: 'Quem usa',
    title: 'O ambiente muda a tela.',
    desc: 'Penso em quem está no sol forte, com uma mão ocupada ou sem sinal de internet. O cenário real define a hierarquia, o contraste e o tamanho de cada ação.',
    tag: 'CENÁRIOS · CAMPO',
  },
  {
    num: '03',
    label: 'O desenho',
    title: 'Estrutura antes da cor.',
    desc: 'Começo no wireframe estrutural pensando no mês inteiro e nas jornadas críticas. Sem enfeite visual enquanto o caminho ainda não fechou.',
    tag: 'WIREFRAME · FLUXO',
  },
  {
    num: '04',
    label: 'O protótipo',
    title: 'Coloco para funcionar de verdade.',
    desc: 'No Gestor, o protótipo é a tela real com componentes próprios. Uso IA (Claude, Gemini e GPT) como alternativa para testar onde o fluxo pode travar — mas quem decide sou eu.',
    tag: 'FIGMA · PROTÓTIPO · IA COMO ALTERNATIVA',
  },
  {
    num: '05',
    label: 'A conversa',
    title: 'Onde a pessoa trava?',
    desc: 'Reviso com quem usa e com o time (como a Monica e o Augusto na Maratá). Cada comentário vira ajuste direto na prioridade e na clareza da tela.',
    tag: 'REVISÃO · TESTE REAL',
  },
  {
    num: '06',
    label: 'A entrega',
    title: 'Não apenas uma tela bonita.',
    desc: 'Entrego uma interface usável, dinâmica e intuitiva, com design system consistente e handoff claro para o time de desenvolvimento.',
    tag: 'DESIGN SYSTEM · HANDOFF',
  },
];

const STACK = ['UI/UX Design', 'Figma', 'Design System', 'Prototipação Navegável', 'React', 'TypeScript', 'Sistemas Internos', 'Apps Agro'];

export function HomePage() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    document.title = 'Genisson Souza Santana — UI/UX Designer';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        'Portfólio de Genisson Souza Santana, UI/UX Designer em Lagarto, Sergipe. Desenho desde 2021 e trabalho no Grupo José Augusto Vieira, a Maratá, com sistemas internos e apps para o agro.'
      );
    }

    const cleanupShared = initSharedChrome('home');
    return () => cleanupShared();
  }, []);

  return (
    <>
      <a className="skip" href="#projetos">
        Pular para os projetos
      </a>

      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Geninho, início">
          <span className="brand-dot" aria-hidden="true" />
          Geninho
        </a>
        <nav aria-label="Principal">
          <a href="#processo">Processo</a>
          <a href="#projetos">Projetos</a>
          <Link to="/cases/">Cases</Link>
          <a href="#sobre">Sobre</a>
          <a href="#contato">Contato</a>
        </nav>
      </header>

      <main>
        {/* ================================================================
            HERO — Clear, arquitetônico, imediato (sem 800vh de scroll preso)
           ================================================================ */}
        <section className="hero dot-grid" id="inicio" aria-label="Apresentação">
          <div className="wrap hero-inner">
            <motion.div
              className="hero-kicker mono"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="kicker-dot" aria-hidden="true" />
              UI/UX DESIGNER · GRUPO JOSÉ AUGUSTO VIEIRA (MARATÁ) · DESDE 2021
            </motion.div>

            <motion.h1
              className="hero-title"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              Eu desenho o <span className="text-accent">fluxo</span> antes da tela.
            </motion.h1>

            <motion.p
              className="hero-lede"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              Sou <strong>Genisson Santana (Geninho)</strong>. Desenho sistemas internos, dashboards e apps para o agro
              pensando em quem usa em campo — e transformo ideias próprias em produto no ar.
            </motion.p>

            <motion.div
              className="hero-actions btn-row"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <a className="btn" href="#projetos">
                Explorar projetos
              </a>
              <Link className="btn btn-ghost" to="/cases/">
                Ler os cases
              </Link>
            </motion.div>

            <motion.dl
              className="hero-metrics"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <dt className="mono">EXPERIÊNCIA</dt>
                <dd>Desenhando desde 2021</dd>
              </div>
              <div>
                <dt className="mono">ATUAÇÃO ATUAL</dt>
                <dd>UI/UX na Maratá (Out/2024)</dd>
              </div>
              <div>
                <dt className="mono">FOCO</dt>
                <dd>Sistemas internos &amp; Apps Agro</dd>
              </div>
              <div>
                <dt className="mono">BASE</dt>
                <dd>Lagarto, Sergipe · BR</dd>
              </div>
            </motion.dl>
          </div>
        </section>

        {/* ================================================================
            PROCESSO — Compacto e interativo (estilo Arcord Studio) + iPhone Pro 3D único
           ================================================================ */}
        <section className="process-section" id="processo" tabIndex={-1} aria-labelledby="titulo-processo">
          <div className="wrap">
            <MotionReveal className="section-head">
              <span className="eyebrow mono">01 / COMO EU TRABALHO</span>
              <h2 className="section-title" id="titulo-processo">
                Do problema real à tela pronta.
              </h2>
              <p className="section-lede">
                Clique ou passe o mouse nas etapas para ver o mesmo <strong>iPhone Pro 3D</strong> acompanhar a evolução
                do módulo Gestor — do wireframe ao protótipo real.
              </p>
            </MotionReveal>

            <div className="arcord-grid">
              <div className="arcord-steps" role="tablist" aria-label="Etapas do processo de design">
                {PROCESS_STEPS.map((step, index) => {
                  const isActive = index === activeStep;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`arcord-step ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActiveStep(index)}
                      onMouseEnter={() => setActiveStep(index)}
                    >
                      {isActive && (
                        <motion.span
                          className="arcord-active-bar"
                          layoutId="arcordActiveBar"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        />
                      )}
                      <div className="arcord-step-top">
                        <span className="arcord-num mono">{step.num}</span>
                        <span className="arcord-label">{step.label}</span>
                        <span className="arcord-tag mono">{step.tag}</span>
                      </div>
                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.div
                            className="arcord-step-body"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <h3>{step.title}</h3>
                            <p>{step.desc}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                  );
                })}
              </div>

              <div className="arcord-stage dot-grid">
                <div className="arcord-stage-meta mono">
                  <span>GESTOR · MÓDULO DE PLANEJAMENTO</span>
                  <span>
                    {PROCESS_STEPS[activeStep].num} / 06
                  </span>
                </div>
                <IPhoneProStage activeStep={activeStep} />
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            PROJETOS — Bloco escuro modular (estilo Sybiosme) com mockups Titânio padronizados
           ================================================================ */}
        <section className="projects-dark on-night" id="projetos" tabIndex={-1} aria-labelledby="titulo-projetos">
          <div className="wrap">
            <MotionReveal className="section-head">
              <span className="eyebrow mono">02 / TRABALHOS SELECIONADOS</span>
              <h2 className="section-title" id="titulo-projetos">
                Projetos no trabalho.
              </h2>
              <p className="section-lede">
                Começo pelo Gestor, o case com telas reais do meu Figma. Depois vêm os outros produtos que desenhei na
                Maratá.
              </p>
            </MotionReveal>

            <div className="syb-grid syb-work-grid">
              <StripeBentoCard index={0} className="syb-card syb-featured">
                <div className="syb-meta mono">
                  <span>01 · APP DE CAMPO</span>
                  <span className="syb-pill is-accent">CASE COMPLETO</span>
                </div>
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
                <div className="syb-body">
                  <h3>
                    <Link className="card-link" to="/cases/#gestor">
                      Gestor
                    </Link>
                  </h3>
                  <p>
                    App de campo para acompanhar serviços e planejar o mês sem depender da planilha manual. O case
                    mostra as <strong>telas reais</strong> do meu Figma.
                  </p>
                </div>
              </StripeBentoCard>

              <StripeBentoCard index={1} className="syb-card">
                <div className="syb-meta mono">
                  <span>02 · WEB INSTITUCIONAL</span>
                  <span className="syb-pill">NO AR</span>
                </div>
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
                <div className="syb-body">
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
                    Site institucional da Fundação José Augusto Vieira, com <strong>design meu</strong>. Publicado no
                    ar.
                  </p>
                </div>
              </StripeBentoCard>

              <StripeBentoCard index={2} className="syb-card">
                <div className="syb-meta mono">
                  <span>03 · APP AGRO</span>
                  <span className="syb-pill">GOOGLE PLAY</span>
                </div>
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
                <div className="syb-body">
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
                    Sistema para a rotina de quem trabalha no agro. Desenhei o <strong>fluxo e as telas</strong> do app
                    publicado na Google Play.
                  </p>
                </div>
              </StripeBentoCard>

              <StripeBentoCard index={3} className="syb-card">
                <div className="syb-meta mono">
                  <span>04 · RECRUTAMENTO</span>
                  <span className="syb-pill">USO INTERNO</span>
                </div>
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
                <div className="syb-body">
                  <h3>Talentos Maratá</h3>
                  <p>
                    Banco de talentos usado no recrutamento da empresa. Por ser <strong>uso interno</strong>, não possui
                    link público.
                  </p>
                </div>
              </StripeBentoCard>

              <StripeBentoCard index={4} className="syb-card">
                <div className="syb-meta mono">
                  <span>05 · PORTAL CORPORATIVO</span>
                  <span className="syb-pill">USO INTERNO</span>
                </div>
                <div className="project-art art-intranet" aria-hidden="true">
                  <div className="cover-phone cover-ui cover-ui-intranet">
                    <span className="ui-kicker">Uso interno</span>
                    <strong className="ui-title">Intranet JAV</strong>
                    <div className="ui-tiles">
                      <span>
                        <b>Avisos</b>
                        <small>3 novos</small>
                      </span>
                      <span>
                        <b>Ramais</b>
                        <small>Unidades</small>
                      </span>
                      <span>
                        <b>RH</b>
                        <small>Solicitações</small>
                      </span>
                      <span>
                        <b>Agenda</b>
                        <small>Semana</small>
                      </span>
                    </div>
                    <div className="ui-banner">
                      <b>Comunicado interno</b>
                      <small>Portal diário da equipe</small>
                    </div>
                  </div>
                </div>
                <div className="syb-body">
                  <h3>Intranet JAV</h3>
                  <p>
                    Portal interno que a equipe usa no dia a dia. Também é <strong>uso interno</strong>, sem página
                    pública.
                  </p>
                </div>
              </StripeBentoCard>
            </div>

            {/* Projetos próprios */}
            <MotionReveal className="section-head own-head">
              <span className="eyebrow mono">03 / LABORATÓRIO PRÓPRIO</span>
              <h2 className="section-title">Projetos próprios.</h2>
              <p className="section-lede">
                O que eu desenho e construo em código quando sinto falta de uma ferramenta boa.
              </p>
            </MotionReveal>

            <div className="syb-grid">
              <StripeBentoCard index={0} className="syb-card">
                <div className="syb-meta mono">
                  <span>01 · WEB APP · REACT</span>
                  <span className="syb-pill is-accent">CASE COMPLETO</span>
                </div>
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
                <div className="syb-body">
                  <h3>
                    <Link className="card-link" to="/cases/#pincel-guia">
                      Pincel Guia
                    </Link>
                  </h3>
                  <p>
                    Estúdio gratuito para pintura de miniaturas com cursos, mistura de tintas e estudo de cor. Está no
                    ar com <strong>código aberto</strong>.
                  </p>
                </div>
              </StripeBentoCard>

              <StripeBentoCard index={1} className="syb-card">
                <div className="syb-meta mono">
                  <span>02 · APP DE ESTUDOS</span>
                  <span className="syb-pill">EM CONSTRUÇÃO</span>
                </div>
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
                <div className="syb-body">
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
                    App pessoal para aprender japonês com microlições e revisão espaçada. Código aberto no GitHub.
                  </p>
                </div>
              </StripeBentoCard>

              <StripeBentoCard index={2} className="syb-card">
                <div className="syb-meta mono">
                  <span>03 · ROTINA &amp; SAÚDE</span>
                  <span className="syb-pill">USO PESSOAL</span>
                </div>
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
                <div className="syb-body">
                  <h3>WeightGoal</h3>
                  <p>
                    App criado para acompanhar minha meta de peso e organizar refeições diárias. Uso pessoal em
                    evolução.
                  </p>
                </div>
              </StripeBentoCard>

              <StripeBentoCard index={3} className="syb-card">
                <div className="syb-meta mono">
                  <span>04 · HARDWARE &amp; 3D</span>
                  <span className="syb-pill">USO PESSOAL</span>
                </div>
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
                <div className="syb-body">
                  <h3>NodeCam</h3>
                  <p>
                    Monitoramento e timelapse para minha impressora 3D de resina,{' '}
                    <strong>sem deixar o PC ligado</strong>.
                  </p>
                </div>
              </StripeBentoCard>
            </div>
          </div>
        </section>

        {/* ================================================================
            SOBRE — Conciso, claro, sem repetir a abertura
           ================================================================ */}
        <section className="about dot-grid" id="sobre" tabIndex={-1} aria-labelledby="titulo-sobre">
          <MotionReveal className="wrap about-grid">
            <div>
              <span className="eyebrow mono">04 / SOBRE MIM</span>
              <h2 className="section-title" id="titulo-sobre">
                Eu gosto de criar enquanto vou mexendo.
              </h2>
            </div>
            <div className="about-copy">
              <p>
                No dia a dia de produto, desenho no Figma com componentes próprios e protótipos navegáveis para validar
                fluxos complexos antes da linha de código.
              </p>
              <p>
                Quando o projeto é próprio, gosto de atravessar a ponte inteira: desenho a interface, escrevo o código
                em JavaScript/React, publico e continuo refinando com uso real.
              </p>
              <ul className="stack-list mono" aria-label="Competências e ferramentas">
                {STACK.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </MotionReveal>
        </section>

        <ContactFooter />
      </main>
    </>
  );
}
