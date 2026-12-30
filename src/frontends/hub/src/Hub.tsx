import { useEffect, useRef, useState } from "react";
import hero from "../../../../docs/assets/readme-hero.jpg";
import { loadCatalog, type CatalogState, type Demo, type Perspective, type Registration } from "./catalog";
import { Icon, LanguageSwitch, PerspectiveControl } from "./components";
import { messages, type Language } from "./messages";
import { RunModes, type Mode } from "./RunModes";
import "./styles.css";

function useCatalog(registry: readonly Registration[]) {
  const [state, setState] = useState<CatalogState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    loadCatalog(registry, signal).then(
      (result) => { if (!signal.aborted) setState(result); },
      () => { if (!signal.aborted) setState({ status: "error" }); },
    );
    return () => controller.abort();
  }, [registry, attempt]);
  function refresh() {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }
  return { state, refresh };
}

function Catalog({ demos, language, open }: {
  demos: Demo[]; language: Language; open: (path: string) => void;
}) {
  const t = messages[language];
  return (
    <ul className="catalog-list">
      {demos.map(({ id, copy, perspectives, services }) => (
        <li key={id}>
          <button type="button" className="entry" onClick={() => open(`/demos/${id}`)}>
            <span className="entry-copy">
              <span className="entry-title">{copy[language].title}</span>
              <span>{copy[language].summary}</span>
            </span>
            <span className="entry-roles">
              {perspectives.map((role) => (
                <span key={role}><Icon name={role} />{t.short[role]}</span>
              ))}
            </span>
            <Icon name="arrow" />
          </button>
          {services.length > 0 && (
            <div className="entry-services">
              <span>{services.slice(0, 3).join(" · ")}</span>
              {services.length > 3 && (
                <details>
                  <summary>+{services.length - 3} {t.moreServices}</summary>
                  <p>{services.slice(3).join(" · ")}</p>
                </details>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Landing({ state, language, refresh, open }: {
  state: CatalogState; language: Language; refresh: () => void; open: (path: string) => void;
}) {
  const t = messages[language];
  return (
    <>
      <div className="hero">
        <div>
          <p className="eyebrow">{t.section}</p>
          <h1>{t.heading} <span>{t.continuation}</span></h1>
          <p className="intro">{t.intro}</p>
        </div>
        <img src={hero} width="1280" height="533" alt="" />
      </div>
      <section className="catalog" aria-labelledby="catalog-title">
        <h2 id="catalog-title">{t.catalog}</h2>
        {state.status === "ready" && state.demos.length > 0 ? (
          <Catalog demos={state.demos} language={language} open={open} />
        ) : (
          <div className="notice" role={state.status === "error" ? "alert" : "status"}>
            <span className="illustration"><Icon name={state.status === "ready" ? "stack" : "info"} /></span>
            <div>
              <p>{state.status === "ready" ? t.empty : t[state.status]}</p>
              {state.status === "ready" && <p>{t.emptyHint}</p>}
            </div>
            {(state.status === "ready" || state.status === "error") && (
              <button type="button" className="action" onClick={refresh}>
                <Icon name="refresh" />{state.status === "ready" ? t.refresh : t.retry}
              </button>
            )}
          </div>
        )}
      </section>
    </>
  );
}

export function Hub({ registry }: { registry: readonly Registration[] }) {
  const [language, setLanguage] = useState<Language>("de");
  const [selected, setSelected] = useState<Perspective>("hospital");
  const [mode, setMode] = useState<Mode>("choose");
  const [path, setPath] = useState(window.location.pathname);
  const previousPath = useRef(path);
  const main = useRef<HTMLElement>(null);
  const { state, refresh } = useCatalog(registry);
  const t = messages[language];
  const demo = state.status === "ready"
    ? state.demos.find(({ id }) => path === `/demos/${id}`)
    : undefined;
  const perspective = demo?.perspectives.includes(selected) ? selected : demo?.perspectives[0];
  const home = path === "/" || path === "/index.html";
  const title = demo?.copy[language].title;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${title ?? t.section} · ${t.brand}`;
  }, [language, title, t]);

  useEffect(() => {
    const onBack = () => {
      setMode("choose");
      setPath(window.location.pathname);
    };
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  useEffect(() => {
    if (previousPath.current === path) return;
    previousPath.current = path;
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [path]);

  function navigate(next: string) {
    window.history.pushState(null, "", next);
    setMode("choose");
    setSelected("hospital");
    setPath(next);
  }

  return (
    <>
      <header className="masthead" data-perspective={perspective}>
        <div className="frame toolbar">
          <div className="brand"><span className="cross" aria-hidden="true" />{t.brand}</div>
          <span className="synthetic"><Icon name="info" />{t.synthetic}</span>
          {demo && mode === "completed" && <span className="run-label">{t.run.label}</span>}
          {demo && perspective && (
            <PerspectiveControl language={language} perspective={perspective}
              options={demo.perspectives} onChange={setSelected} />
          )}
          <LanguageSwitch language={language} onChange={setLanguage} />
        </div>
      </header>
      <main ref={main} className="frame" tabIndex={-1}>
        {home ? (
          <Landing state={state} language={language} refresh={refresh} open={navigate} />
        ) : (
          <div className="workspace">
            <button className="back" type="button" onClick={() => navigate("/")}>
              <Icon name="arrow" />{t.home}
            </button>
            {demo && perspective ? (
              <>
                <h1>{title}</h1>
                {demo.unreviewedDocuments && <p className="disclosure">{t.unreviewed}</p>}
                <RunModes key={demo.id} demo={demo} language={language} perspective={perspective}
                  mode={mode} choose={setMode} />
              </>
            ) : (
              <div role="status">
                <h1>{state.status === "ready" ? t.unavailable : t[state.status]}</h1>
                {state.status === "error" && <button className="action" type="button" onClick={refresh}>{t.retry}</button>}
              </div>
            )}
          </div>
        )}
      </main>
      <footer className="frame">{t.disclaimer}</footer>
    </>
  );
}
