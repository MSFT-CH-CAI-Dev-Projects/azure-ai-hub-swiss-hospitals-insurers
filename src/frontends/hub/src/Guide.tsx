import { useRef } from "react";
import type { Demo, DemoProps } from "./catalog";
import { Icon } from "./components";
import { messages } from "./messages";

type Node = { label: string; text: string; icon?: string };
export type Guide = { need: string; process: Node[]; architecture: Node[]; recorded: string[]; boundary: string };
type Props = DemoProps & { demo: Demo };

function Flow({ nodes, label }: { nodes: Node[]; label: string }) {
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
  return (
    <div className="mode-intro">
      <p>{guide.need}</p>
      <Flow nodes={guide.process} label={messages[language].guide.flow} />
    </div>
  );
}

export function Architecture({ demo, language, perspective, replay }: Props & { replay: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const t = messages[language];
  const guide = demo.guide[language];
  return (
    <>
      <button type="button" className="architecture" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <Icon name="stack" />{t.guide.architecture}
      </button>
      <dialog className="architecture-panel" ref={dialog} aria-label={t.guide.architecture}>
        <div className="panel-heading">
          <div>
            <h2>{t.guide.architecture}</h2>
            <button type="button" onClick={() => dialog.current?.close()}>{t.guide.close}</button>
          </div>
          <p>{t[perspective]} · {t.synthetic}</p>
          {replay && <p className="run-label">{t.run.label}</p>}
        </div>
        {replay && <p>{t.guide.replay}</p>}
        <Flow nodes={replay ? guide.architecture.map((node, i) => ({ ...node, text: guide.recorded[i]! }))
          : guide.architecture} label={t.guide.architecture} />
        <p>{guide.boundary}</p>
      </dialog>
    </>
  );
}

export function Stage({ title, action }: { title: string; action: string }) {
  return <div className="stage"><strong>{title}</strong><p>{action}</p></div>;
}
