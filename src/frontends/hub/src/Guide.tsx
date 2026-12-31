import { useRef, useState } from "react";
import type { Demo, DemoProps } from "./catalog";
import { Icon } from "./components";
import { messages, type Language } from "./messages";
import container from "./architecture/02989-icon-service-Container-Apps-Environments.svg";
import "./guide.css";

type Node = { label: string; text: string; icon?: string; today?: string };
export type Guide = {
  need: string; process: Node[]; architecture: Node[]; recorded: string[]; boundary: string;
  headline?: string; technical?: string;
  connections?: (Node & { sent: string; received: string })[];
};
type Props = DemoProps & { demo: Demo };

export function Flow({ nodes, label }: { nodes: Node[]; label: string }) {
  return (
    <ol className="flow" aria-label={label}>
      {nodes.map(({ label, text, icon }, i) => (
        <li key={label}>
          <div>
            {icon && <img src={icon} alt="" />}
            <strong>{label}</strong>
            {i < nodes.length - 1 && <Icon name="arrow" />}
          </div>
          {text}
        </li>
      ))}
    </ol>
  );
}

export function Introduction({ demo, language }: Props) {
  const guide = demo.guide[language];
  const t = messages[language].guide;
  return (
    <div className="mode-intro">
      {guide.headline && <h2>{guide.headline}</h2>}
      <p>{guide.need}</p>
      {guide.process.every(node => node.today) ? (
        <div className="comparison">
          <h3>{t.flow}</h3>
          <ol aria-label={t.flow}>
            {guide.process.map((node, index) => (
              <li key={node.label}>
                <strong>{index + 1} · {node.label}</strong>
                <p><span>{t.today}</span>{node.today}</p>
                <p><span>{t.proposed}</span>{node.text}</p>
              </li>
            ))}
          </ol>
        </div>
      ) : <Flow nodes={guide.process} label={t.flow} />}
    </div>
  );
}

function Exchange({ sent, received, from, to, language }: {
  sent: string; received?: string; from: string; to: string; language: Language;
}) {
  const via = messages[language].guide.to;
  const description = `${from} ${via} ${to}: ${sent}` + (received ? `. ${to} ${via} ${from}: ${received}` : "");
  return <div className="exchange" role="img" aria-label={description}>
    <span>{sent}</span><i aria-hidden="true" />
    {received && <><i className="return" aria-hidden="true" /><span>{received}</span></>}
  </div>;
}

function Components({ guide, language, replay }: { guide: Guide; language: Language; replay: boolean }) {
  const t = messages[language].guide;
  const hub = "Azure Container Apps";
  return (
    <figure className="components" data-replay={replay} aria-label={t.services}>
      <div className="terminals">
        <div className="endpoint">
          <div className="node"><strong>Microsoft Entra ID</strong><p>{t.access}</p></div>
          <Exchange from="Microsoft Entra ID" to={hub} language={language} sent={t.role} />
        </div>
        <div className="endpoint">
          <div className="node"><strong>{t.browser}</strong><p>{t.local}</p></div>
          <Exchange from={t.browser} to={hub} language={language}
            sent={replay ? t.selection : t.client} received={replay ? t.package : t.response} />
        </div>
      </div>
      <div className="node central">
        <img src={container} alt="" /><strong>{hub}</strong>
        <p>React · FastAPI</p>
        <p>{replay ? t.replay : guide.technical}</p>
      </div>
      {!replay && <div className="terminals">
        {guide.connections!.map(node => <div className="endpoint service" key={node.label}>
          <Exchange from={hub} to={node.label} language={language} sent={node.sent} received={node.received} />
          <div className="node">
            {node.icon && <img src={node.icon} alt="" />}
            <strong>{node.label}</strong><p>{node.text}</p>
          </div>
        </div>)}
      </div>}
    </figure>
  );
}

export function Architecture({ demo, language, perspective, replay }: Props & { replay: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [large, enlarge] = useState(false);
  const t = messages[language];
  const guide = demo.guide[language];
  return (
    <>
      <button type="button" className="architecture" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <Icon name="stack" />{t.guide.architecture}
      </button>
      <dialog className="architecture-panel" ref={dialog} aria-label={t.guide.architecture}
        data-large={large} onClose={() => enlarge(false)}>
        <div className="panel-heading">
          <div>
            <h2>{t.guide.solution} · {t.guide.architecture}</h2>
            {guide.connections && <button type="button" onClick={() => enlarge(!large)}>
              {large ? t.guide.shrink : t.guide.enlarge}
            </button>}
            <button type="button" onClick={() => dialog.current?.close()}>{t.guide.close}</button>
          </div>
          <p>{t[perspective]} · {t.synthetic}</p>
          {replay && <p className="run-label">{t.run.label}</p>}
        </div>
        {replay && !guide.connections && <p>{t.guide.replay}</p>}
        {guide.connections && <Components guide={guide} language={language} replay={replay} />}
        {replay && <h3>{t.guide.recorded}</h3>}
        <Flow nodes={replay ? guide.architecture.map((node, i) => ({ ...node, text: guide.recorded[i]! }))
          : guide.architecture} label={t.guide.flow} />
        <p>{guide.boundary}</p>
      </dialog>
    </>
  );
}

export function Stage({ title, action }: { title: string; action: string }) {
  return <div className="stage"><strong>{title}</strong><p>{action}</p></div>;
}
