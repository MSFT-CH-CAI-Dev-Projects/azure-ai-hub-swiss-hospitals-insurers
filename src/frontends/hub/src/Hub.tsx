import { Activity, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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
      {demos.map(({ id, copy, perspectives, services, guide }) => (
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
              <figure className="service-line" aria-label={t.guide.services}>
                {services.slice(0, 3).map((name, i) => {
                  const icon = guide[language].architecture.find(node => node.label === name)?.icon;
                  return <span key={name}>
                    {i > 0 && <span aria-hidden="true">↔</span>}
                    {icon && <img src={icon} alt="" />}{name}
                  </span>;
                })}
              </figure>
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
  const [roles, setRoles] = useState<Record<string, Perspective>>({});
  const [mode, setMode] = useState<Mode>("choose");
  const [started, setStarted] = useState<string[]>([]);
  const [selection, setSelection] = useState<Record<string, number>>({});
  const [denied, setDenied] = useState(false);
  const onDenied = useCallback(() => {
    setStarted([]);
    setRoles({});
    setDenied(true);
    setMode("choose");
  }, []);
  const [path, setPath] = useState(window.location.pathname);
  const main = useRef<HTMLElement>(null);
  const initial = useRef(true);
  const { state, refresh } = useCatalog(registry);
  const t = messages[language];
  const demo = !denied && state.status === "ready"
    ? state.demos.find(({ id }) => path === `/demos/${id}`)
    : undefined;
  const perspective = demo && (roles[demo.id] ?? demo.perspectives[0]);
  const home = path === "/" || path === "/index.html";
  const title = demo?.copy[language].title;
  const replay = mode === "list" || typeof mode === "object";
  const hasLive = !!demo && started.includes(demo.id);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${title ?? t.section} · ${t.brand}`;
  }, [language, title, t]);

  useEffect(() => {
    const onBack = (event: PopStateEvent) => {
      const next = event.state?.mode ?? "choose";
      if (next === "live" && !started.some(id => window.location.pathname === `/demos/${id}`)) {
        window.history.replaceState(null, "");
        setMode("choose");
      } else {
        setMode(next);
      }
      setPath(window.location.pathname);
    };
    const onRestore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("popstate", onBack);
    window.addEventListener("pageshow", onRestore);
    return () => {
      window.removeEventListener("popstate", onBack);
      window.removeEventListener("pageshow", onRestore);
    };
  }, [started]);

  useLayoutEffect(() => {
    if (initial.current) {
      initial.current = false;
      window.history.replaceState(null, "");
      return;
    }
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [path, mode]);

  function choose(next: Mode) {
    if (next === "live" && demo && !hasLive) setStarted([...started, demo.id]);
    window.history.pushState({ mode: next }, "", path);
    setMode(next);
  }

  function navigate(next: string) {
    window.history.pushState(null, "", next);
    setMode("choose");
    setPath(next);
  }

  return (
    <>
      <header className="masthead" data-perspective={perspective}>
        <div className="frame toolbar">
          <div className="brand"><span className="cross" aria-hidden="true" />{t.brand}</div>
          <span className="synthetic"><Icon name="info" />{t.synthetic}</span>
          {demo && replay && <span className="run-label">{t.run.label}</span>}
          {demo && perspective && (
            <PerspectiveControl language={language} perspective={perspective}
              options={demo.perspectives} onChange={role => setRoles({ ...roles, [demo.id]: role })} />
          )}
          <LanguageSwitch language={language} onChange={setLanguage} />
          <button type="button" className="sign-out" onClick={() => {
            onDenied();
            window.location.replace("/.auth/logout");
          }}>{t.run.signOut}</button>
        </div>
      </header>
      <main ref={main} className="frame" tabIndex={-1}>
        {home && !denied && <Landing state={state} language={language} refresh={refresh} open={navigate} />}
        <div className="workspace" hidden={home && !denied}>
          {denied ? <p role="alert">{t.forbidden}</p> : !home && <>
            <button className="back" type="button" onClick={() => navigate("/")}>
              <Icon name="arrow" />{t.home}
            </button>
            {demo && perspective ? (
              <>
                <h1>{title}</h1>
                {demo.unreviewedDocuments && <p className="disclosure">{t.unreviewed}</p>}
                <RunModes key={demo.id} demo={demo} language={language} perspective={perspective}
                  mode={mode === "live" && !hasLive ? "choose" : mode} choose={choose} started={hasLive}
                  onDenied={onDenied} chooseCase={() => {
                    setSelection({ ...selection, [demo.id]: (selection[demo.id] ?? 0) + 1 });
                    choose("live");
                  }} reset={() => {
                    setStarted(started.filter(id => id !== demo.id));
                    window.history.back();
                  }} />
              </>
            ) : (
              <div role="status">
                <h1>{state.status === "ready" ? t.unavailable : t[state.status]}</h1>
                {state.status === "error" && <button className="action" type="button" onClick={refresh}>{t.retry}</button>}
              </div>
            )}
          </>}
          {state.status === "ready" && state.demos.filter(item => started.includes(item.id)).map(item => (
            <Activity key={item.id} mode={demo === item && mode === "live" ? "visible" : "hidden"}>
              <item.view language={language} perspective={roles[item.id] ?? item.perspectives[0]} onDenied={onDenied}
                selectionRequest={selection[item.id] ?? 0}
                switchTo={role => {
                  if (item.perspectives.includes(role)) setRoles({ ...roles, [item.id]: role });
                }} />
            </Activity>
          ))}
        </div>
      </main>
      <footer className="frame">{t.disclaimer}</footer>
    </>
  );
}
