import { questions } from "../data/content";

export default function FAQ() {
  return (
    <section className="section faq-section" aria-labelledby="faq-heading">
      <div>
        <p className="eyebrow">PERTANYAAN UMUM</p>
        <h2 id="faq-heading">Sebelum Anda<br /><em>melanjutkan.</em></h2>
      </div>
      <div className="faq-list">
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}<span aria-hidden="true">+</span></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}