import { pdfsFor } from '../data/projectPdfs';

// One download button per PDF of a project; renders nothing when it has none.
export default function PdfDownloads({ project, label = 'Download PDF' }) {
  const pdfs = pdfsFor(project);
  if (!pdfs.length) return null;
  return (
    <span className="work-pdfs" onClick={e => e.stopPropagation()}>
      {pdfs.map(({ label: name, file }) => (
        <a key={file} className="work-pdf" href={`${import.meta.env.BASE_URL}pdfs/${file}`} download>
          {pdfs.length > 1 ? `${label}: ${name}` : label}
        </a>
      ))}
    </span>
  );
}
