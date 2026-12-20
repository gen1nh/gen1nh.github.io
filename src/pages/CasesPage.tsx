import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ContactFooter } from '../components/ContactFooter';
import { ShotDialog, type ActiveShot } from '../components/ShotDialog';
import { FadingStars } from '../components/motion/FadingStars';
import { MotionReveal } from '../components/motion/MotionReveal';
import { initSharedChrome } from '../lib/sharedChrome';

const GESTOR_SHOTS = [
  {
    title: 'Planejamentos',
    caption: 'O mês aberto, com andamento, previsão e serviços.',
    src: '/images/gestor-planejamentos.webp',
    width: 375,
    height: 1797,
    ariaLabel: 'Ampliar a tela de Planejamentos',
    alt: 'Tela real de Planejamentos do Gestor, desenhada por Geninho no Figma. Mostra novembro de 2026, planejamento em andamento, 70 de 120 horas realizadas, previsão de 140 horas com aviso acima do plano e a lista de serviços disponíveis, aguardando e concluídos.',
  },
  {
    title: 'Sugestões de serviços',
    caption: 'O que agendar primeiro, com tratamento de pasto na frente.',
    src: '/images/gestor-sugestoes.webp',
    width: 375,
    height: 1031,
    ariaLabel: 'Ampliar a tela de Sugestões de serviços',
    alt: 'Tela real de Sugestões de serviços do Gestor, desenhada por Geninho no Figma. Mostra tratamento de pasto com três pastos para agendar e serviços sazonais de manutenção de estrada e de cocho, cada um com botão Agendar.',
  },
  {
    title: 'Mês finalizado',
    caption: 'Planejado contra realizado, serviço por serviço.',
    src: '/images/gestor-finalizado.webp',
    width: 375,
    height: 1355,
    ariaLabel: 'Ampliar a tela de Mês finalizado',
    alt: 'Tela real de planejamento finalizado do Gestor, desenhada por Geninho no Figma. Mostra outubro de 2026 finalizado, 108 de 120 horas realizadas e os serviços concluídos de aplicação de gesso, adubação e plantio.',
  },
];

export function CasesPage() {
  const [activeShot, setActiveShot] = useState<ActiveShot | null>(null);

  useEffect(() => {
    document.title = 'Cases, Genisson Souza Santana, UI/UX Designer';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        'Dois cases curtos de Genisson Souza Santana: o Gestor, app de campo do Grupo José Augusto Vieira, e o Pincel Guia, estúdio gratuito de pintura de miniaturas.'
      );
    }

    const cleanupShared = initSharedChrome('cases');
    return () => {
      cleanupShared();
    };
  }, []);

  return (
    <>
      <a className="skip" href="#conteudo">
        Pular para os cases
      </a>

      <header className="topbar">
        <Link className="brand" to="/" aria-label="Geninho, início">
          Geninho
        </Link>
        <nav aria-label="Principal">
          <Link to="/#projetos">Projetos</Link>
          <Link to="/cases/" aria-current="page">
            Cases
          </Link>
          <Link to="/#sobre">Sobre</Link>
          <a href="#contato">Contato</a>
        </nav>
      </header>

      <div className="page-mist" aria-hidden="true">
        <div className="mist mist-blue mist-drift" />
        <div className="mist mist-green mist-drift" />
        <div className="mist mist-violet mist-drift" />
      </div>

      <Link className="jump back" id="jumpBtn" to="/#projetos" aria-label="Voltar aos projetos">
        <span className="jump-arrow" aria-hidden="true" />
        <span id="jumpLabel">Voltar aos projetos</span>
      </Link>

      <main id="conteudo" tabIndex={-1}>
        <section className="intro" aria-labelledby="titulo-intro">
          <MotionReveal className="wrap">
            <h1 id="titulo-intro">Dois cases, sem enfeite.</h1>
            <p className="lede">
              Um eu desenho no trabalho, para quem está em campo. O outro eu criei por conta própria, para quem pinta
              miniatura. Nos dois, eu comecei pelo fluxo.
            </p>
            <p className="intro-links btn-row">
              <a className="btn" href="#gestor">
                Ler o Gestor
              </a>
              <a className="btn btn-ghost" href="#pincel-guia">
                Ler o Pincel Guia
              </a>
            </p>
          </MotionReveal>
        </section>

        <section className="case case-gestor" id="gestor" aria-labelledby="titulo-gestor" tabIndex={-1}>
          <div className="wrap">
            <header className="case-head" data-reveal="">
              <h2 id="titulo-gestor">
                Gestor<span className="accent-dot">.</span>
              </h2>
              <p className="lede">
                O planejamento que era feito <strong>na mão, na planilha</strong>, virou um{' '}
                <strong>módulo completo</strong> no app.
              </p>
            </header>

            <dl className="case-summary" data-reveal="">
              <div>
                <dt>Meu papel</dt>
                <dd>
                  Eu desenhei o módulo, da estrutura em wireframes ao fluxo completo no Figma, com componentes próprios
                  e protótipo navegável.
                </dd>
              </div>
              <div>
                <dt>Contexto</dt>
                <dd>
                  Grupo José Augusto Vieira, a Maratá. Planejamento mensal dos serviços de quem trabalha em campo e de
                  quem confere o mês.
                </dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>
                  Este case mostra as telas reais do meu Figma. Eu não medi resultado em produção, então não afirmo
                  número nem efeito que eu não tenha conferido.
                </dd>
              </div>
            </dl>

            <div className="process" data-reveal="">
              <h3>O caminho</h3>
              <ol className="process-path">
                <li>
                  <strong>Planilha na mão</strong>
                  <span>Montar, atualizar e conferir o planejamento dava trabalho e às vezes faltava precisão.</span>
                </li>
                <li>
                  <strong>Estrutura primeiro</strong>
                  <span>Comecei pelos wireframes, pensando no mês inteiro antes de desenhar cada tela.</span>
                </li>
                <li>
                  <strong>Fluxo no Figma</strong>
                  <span>Desenhei o módulo completo com componentes próprios e protótipo navegável.</span>
                </li>
                <li>
                  <strong>Revisão e ajuste</strong>
                  <span>
                    Monica e Augusto revisaram comigo. A ordem das sugestões mudou no caminho, como conto abaixo.
                  </span>
                </li>
              </ol>
            </div>

            <figure className="gestor-visual">
              <div className="gestor-screens">
                {GESTOR_SHOTS.map((shot) => (
                  <figure className="gestor-shot" data-reveal="" key={shot.title}>
                    <div className="shot-frame">
                      <button
                        className="shot-open"
                        type="button"
                        aria-label={shot.ariaLabel}
                        onClick={() => setActiveShot({ title: shot.title, src: shot.src, alt: shot.alt })}
                      >
                        <img
                          src={shot.src}
                          width={shot.width}
                          height={shot.height}
                          loading="lazy"
                          alt={shot.alt}
                        />
                      </button>
                    </div>
                    <figcaption>
                      <strong>{shot.title}</strong>
                      {shot.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>

              <ol className="flow" aria-label="Módulos reais do Gestor" data-reveal="">
                <li>
                  <strong>Planejamento mensal</strong>
                  <span>O mês, as horas previstas e o andamento num resumo só.</span>
                </li>
                <li>
                  <strong>Cadastro de planejamento</strong>
                  <span>Serviços adicionados e diferença de horas justificada.</span>
                </li>
                <li>
                  <strong>Agendamentos</strong>
                  <span>Agendar pelo próprio app e ver os outros serviços para agendar.</span>
                </li>
                <li>
                  <strong>Sugestões de serviços</strong>
                  <span>Tratamento de pasto e serviços sazonais na ordem de prioridade.</span>
                </li>
                <li>
                  <strong>Planejamentos finalizados</strong>
                  <span>Planejado contra realizado, serviço por serviço.</span>
                </li>
                <li>
                  <strong>Avisos sazonais</strong>
                  <span>O que vence no mês e o que já foi agendado.</span>
                </li>
              </ol>

              <figcaption>
                Telas reais do meu Figma, sem redesenho. Clique ou toque numa tela para ampliar e ler o detalhe. Os
                módulos são reais. Nome da fazenda, pastos, áreas e códigos exibidos são fictícios.
              </figcaption>
            </figure>

            <div className="blocks">
              <article className="block block-wide" data-reveal="">
                <h3>O problema</h3>
                <p>
                  Antes, o encarregado e o administrativo precisavam criar esse planejamento na mão, na planilha. Dava
                  trabalho montar, atualizar e conferir, e às vezes a conta não tinha tanta precisão. Na hora de
                  decidir, faltava uma visão clara do mês: quanto já foi feito, quanto ainda falta e onde as horas
                  estavam indo.
                </p>
                <p>
                  Com o módulo, esse resumo fica prático e visível no próprio app. Dá para ver a eficiência do
                  planejamento, o que está gastando mais horas, o que gasta menos e como se planejar melhor no mês
                  seguinte. Pelo mesmo app, a pessoa agenda um serviço e já vê os outros que ainda precisam ser
                  agendados. Não é uma tela solta. É o módulo completo, do planejamento ao fechamento do mês.
                </p>
              </article>

              <article className="block" data-reveal="">
                <h3>Meu papel</h3>
                <p>
                  Eu desenhei o módulo no Grupo José Augusto Vieira, a Maratá. Comecei pela estrutura, em wireframes, e
                  depois desenhei o fluxo completo no Figma, com componentes próprios e protótipo navegável. Monica e
                  Augusto revisaram o desenho comigo, e os comentários deles mudaram o fluxo no caminho.
                </p>
                <p>
                  Um exemplo concreto: na revisão, a Monica pediu as sugestões em ordem de prioridade, com tratamento de
                  pasto primeiro, depois os serviços sazonais e só então o restante. É essa ordem que aparece na tela de
                  Sugestões de serviços aqui em cima.
                </p>
              </article>

              <article className="block" data-reveal="">
                <h3>A decisão difícil</h3>
                <p>
                  Mostrar a previsão mesmo quando ela passa do plano. Esconder o número deixava a tela mais confortável,
                  mas não ajudava ninguém a corrigir a rota. Eu deixei planejado, realizado e previsão lado a lado, com
                  o aviso na tela. Quem planeja precisa enxergar o problema enquanto ainda dá tempo de agir.
                </p>
              </article>

              <article className="block block-wide" data-reveal="">
                <h3>Como o módulo trabalha</h3>
                <p>
                  O planejamento mensal abre o mês com as horas previstas e o andamento. No cadastro, a pessoa adiciona
                  os serviços e justifica a diferença quando a conta não fecha. Nos agendamentos e nas sugestões, o app
                  mostra o que agendar primeiro, com tratamento de pasto na frente e os serviços sazonais no período
                  certo. Quando o mês fecha, o planejamento finalizado compara planejado e realizado serviço por
                  serviço. Os avisos sazonais lembram o que está vencendo e o que já foi agendado.
                </p>
              </article>

              <article className="block block-wide block-learning" data-reveal="">
                <h3>O que ficou</h3>
                <p>
                  Eu não medi resultado em produção, e não vou inventar número para fechar o case. O que mudou no
                  desenho é o caminho: sair da planilha feita na mão para um resumo que a pessoa lê, agenda e corrige no
                  mesmo lugar. Quando a informação estava espalhada, o problema não era falta de tela. Era falta de
                  caminho.
                </p>
              </article>
            </div>

            <div className="next-case" data-reveal="">
              <p>O outro case eu criei por conta própria.</p>
              <a className="btn" href="#pincel-guia">
                Próximo case, Pincel Guia
              </a>
            </div>
          </div>
        </section>

        <section className="case case-pincel on-night" id="pincel-guia" aria-labelledby="titulo-pincel" tabIndex={-1}>
          <FadingStars density={44} />
          <div className="wrap">
            <header className="case-head" data-reveal="">
              <h2 id="titulo-pincel">
                Pincel Guia<span className="accent-dot pincel-dot">.</span>
              </h2>
              <p className="lede">
                Um estúdio <strong>gratuito</strong> para quem pinta miniatura, com cursos, mistura de tintas e estudo
                de cor.
              </p>
            </header>

            <dl className="case-summary" data-reveal="">
              <div>
                <dt>Meu papel</dt>
                <dd>Eu desenho e construo o Pincel Guia por conta própria. Cuido da tela, do fluxo e do código.</dd>
              </div>
              <div>
                <dt>Contexto</dt>
                <dd>Eu pinto miniatura e queria juntar estudo de cor, mistura de tintas e orçamento num lugar só.</dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>
                  O site está no ar, gratuito, com o código aberto no GitHub. A parte de IA segue como decisão aberta, e
                  eu conto isso sem enfeite abaixo.
                </dd>
              </div>
            </dl>

            <div className="process" data-reveal="">
              <h3>O caminho</h3>
              <ol className="process-path">
                <li>
                  <strong>Minha necessidade</strong>
                  <span>Aprender a pintar era juntar um pedaço de cada lugar.</span>
                </li>
                <li>
                  <strong>Desenho e código</strong>
                  <span>Eu desenho a tela e construo o site, sem separar uma coisa da outra.</span>
                </li>
                <li>
                  <strong>Revisão e correção</strong>
                  <span>Quando algo quebra, eu corrijo e publico de novo.</span>
                </li>
                <li>
                  <strong>Conferência no ar</strong>
                  <span>Depois de publicar, eu confiro se ficou de pé para quem usa.</span>
                </li>
              </ol>
            </div>

            <figure className="pincel-visual" data-reveal="">
              <div className="browser-frame">
                <img
                  src="/images/pincel-guia.webp"
                  width={1200}
                  height={650}
                  loading="lazy"
                  alt="Tela real da home do Pincel Guia, com o título Pinte suas miniaturas, botões para misturar tintas e pintar a primeira miniatura, e o busto de um orc pintado em verde."
                />
              </div>
              <figcaption>
                Tela real do Pincel Guia no ar. Eu pinto miniatura e construí o lugar que eu queria usar para estudar
                cor.
              </figcaption>
            </figure>

            <div className="blocks">
              <article className="block block-wide" data-reveal="">
                <h3>O problema</h3>
                <p>
                  Aprender a pintar miniatura é juntar pedaço de cada lugar. Um curso aqui, uma mistura de tintas ali,
                  uma referência de cor em outro canto. E na hora de comprar tinta, ainda tem o orçamento para fechar.
                  Eu queria juntar isso num lugar só, sem cobrar por isso.
                </p>
              </article>

              <article className="block" data-reveal="">
                <h3>Meu papel</h3>
                <p>
                  Eu desenho e construo o Pincel Guia por conta própria. O site está no ar e o código está aberto no
                  GitHub. Cuido da tela, do fluxo e do código. Quando algo quebra, eu corrijo, publico de novo e confiro
                  se ficou de pé.
                </p>
              </article>

              <article className="block" data-reveal="">
                <h3>A decisão que continua aberta</h3>
                <p>
                  Manter tudo gratuito sem entregar uma versão fraca. O site está no ar assim, mas o Estúdio IA ainda é
                  uma escolha em aberto: eu não quis uma geração qualquer só para dizer que tem IA. Quero qualidade alta
                  sem custo para quem usa, e isso me obriga a escolher o caminho técnico com cuidado, em vez de ligar um
                  serviço pago por imagem. Enquanto essa parte não fecha, ela não vira promessa no case.
                </p>
              </article>

              <article className="block block-wide" data-reveal="">
                <h3>O que dá para fazer</h3>
                <p>
                  Quem entra pode estudar nos cursos, misturar tintas, consultar o catálogo, praticar cel shading, gerar
                  referência no Estúdio IA e montar o orçamento das tintas. Cada parte resolve uma hora da pintura, do
                  estudo da cor até a compra da tinta.
                </p>
                <div className="paint-row" aria-hidden="true">
                  <span className="paint paint-coral" />
                  <span className="paint paint-ochre" />
                  <span className="paint paint-leaf" />
                  <span className="paint paint-blue" />
                  <span className="paint paint-violet" />
                </div>
              </article>

              <article className="block block-wide block-learning" data-reveal="">
                <h3>O que ficou</h3>
                <p>
                  O Pincel Guia está no ar, gratuito, e continua crescendo em revisões. Aprendi a tratar projeto próprio
                  com o mesmo cuidado do trabalho: revisar, corrigir, publicar e conferir no ar. Ferramenta boa é a que
                  eu mesmo abro na hora de pintar.
                </p>
                <p className="case-links btn-row">
                  <a
                    className="btn btn-light"
                    href="https://pincel-guia.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver o Pincel Guia
                    <span className="ext-arrow" aria-hidden="true" />
                    <span className="sr-only"> (abre em outra aba)</span>
                  </a>
                  <a
                    className="btn btn-outline-light"
                    href="https://github.com/gen1nh/pincel-guia"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver o código no GitHub
                    <span className="ext-arrow" aria-hidden="true" />
                    <span className="sr-only"> (abre em outra aba)</span>
                  </a>
                </p>
              </article>
            </div>
          </div>
        </section>

        <ContactFooter />
      </main>

      <ShotDialog shot={activeShot} onClose={() => setActiveShot(null)} />
    </>
  );
}
