/** Dados que os buscadores leem. Vão no HTML do servidor; o `<` escapado impede que um texto feche a tag. */
export const StructuredData = ({ data }: { data: object | object[] }) => (
  <>
    {[data].flat().map((item, index) => (
      <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, "\\u003c") }} />
    ))}
  </>
);
