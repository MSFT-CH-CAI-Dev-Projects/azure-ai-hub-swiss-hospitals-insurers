import { useEffect, useRef, useState } from "react";
import { messages, type Language } from "../messages";
import { Origin } from "../Origin";
import { pdfUrl, type Attachment, type Case, type Finding, type Page } from "./api";
import { copy } from "./copy";

function Pdf({ source, group, attachment, language, close }: {
  source: Page; group: Case; attachment?: Attachment; language: Language; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [fileUrl, setFileUrl] = useState<string>();
  const file = source.document === "study.pdf" ? attachment?.file : undefined;
  const t = copy[language];
  const title = `${t.files[source.document]} · ${t.page} ${source.page}`;
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const url = file && URL.createObjectURL(new Blob([file], { type: "application/pdf" }));
    setFileUrl(url);
    return () => {
      element.close();
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);
  const pdf = file ? fileUrl : pdfUrl(group.caseId, source.document);
  const href = pdf && `${pdf}#page=${source.page}`;
  return (
    <dialog className="document-dialog" ref={dialog} aria-label={title} onCancel={close}>
      <div>
        <strong>{title}</strong>
        <span>{messages[language].synthetic}</span>
        <a href={href} target="_blank" rel="noreferrer">{t.pdf}</a>
        <button type="button" onClick={close}>{t.close}</button>
      </div>
      {href && <iframe title={title} src={href} />}
    </dialog>
  );
}

export function Evidence({ row, group, language, attachment }: {
  row?: Finding; group: Case; language: Language; attachment?: Attachment;
}) {
  const [source, open] = useState<Page>();
  const t = copy[language];
  const study = row?.item === "publication" ? attachment?.study : null;
  const evidence = [...(row?.evidence ?? [])];
  if (row?.amendment) evidence.unshift({ ...row.amendment, field: "correction", value: row.amendment.quote });
  const label = (page: Page) => `${t.files[page.document]} · ${t.page} ${page.page}`;
  const pages = row?.checkedPages ?? group.documents.flatMap((doc) =>
    Array.from({ length: doc.pageCount }, (_, i) => ({ document: doc.key, page: i + 1 })));
  const quotes = evidence.filter((fact, i) => evidence.findIndex((other) =>
    other.document === fact.document && other.page === fact.page && other.quote === fact.quote) === i);
  if (study) quotes.push({ ...study, document: "study.pdf", field: "title", value: study.title });
  return (
    <div className="evidence">
      {quotes.map((fact) => (
        <blockquote key={`${label(fact)}:${fact.quote}`}>
          <button type="button" onClick={() => open(fact)}>{label(fact)}</button>
          <Origin kind="source" language={language} />
          <p lang={group.documents.find((doc) => doc.key === fact.document)?.language ?? "fr"}>«{fact.quote}»</p>
        </blockquote>
      ))}
      <p>{row ? t.checked : t.package}</p>
      <div className="sources">
        {pages.map((page) => (
          <button key={label(page)} type="button" onClick={() => open(page)}>{label(page)}</button>
        ))}
        {attachment && (!row || row.item === "publication") && (
          <button type="button" onClick={() => open({ document: "study.pdf", page: attachment.study?.page ?? 1 })}>
            {attachment.file ? t.uploaded : t.prepared}
          </button>
        )}
      </div>
      {source && <Pdf {...{ source, group, language, attachment }} close={() => open(undefined)} />}
    </div>
  );
}
